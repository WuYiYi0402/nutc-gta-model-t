import { busAudio, announcements } from './busAudio.js';
import arrive from './bus-sfx/arrive.mp3';
import bell from './bus-sfx/bell.mp3';
import doorClose from './bus-sfx/door-close.mp3';
import doorOpen from './bus-sfx/door-open.mp3';
import nextStop from './bus-sfx/next-stop.mp3';
import tapOff from './bus-sfx/tap-off.mp3';
import tapOn from './bus-sfx/tap-on.mp3';
import wheelchair from './bus-sfx/wheelchair-bell.mp3';

// Recorded on-board cues, decoded once from the inlined MP3s when sound is first enabled.
const recordings = { arrive, bell, doorClose, doorOpen, nextStop, tapOff, tapOn, wheelchair };
const levels = { bell: 0.75, wheelchair: 0.6, doorOpen: 0.9, doorClose: 0.9 };
function bytes(url) {
  const raw = atob(url.slice(url.indexOf(',') + 1));
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out.buffer;
}
export function audioEngine() {
  let ctx, engine, master, motor, bus;
  const buffers = {};
  const pa = announcements();
  function init() {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = 0.46;
    master.connect(ctx.destination);
    engine = ctx.createOscillator();
    engine.type = 'sawtooth';
    engine.frequency.value = 36;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 158;
    motor = ctx.createGain();
    motor.gain.value = 0;
    engine.connect(filter).connect(motor).connect(master);
    engine.start();
    for (const [name, url] of Object.entries(recordings))
      ctx.decodeAudioData(bytes(url)).then(
        (b) => (buffers[name] = b),
        () => {}
      );
  }
  // Play a recording. `done` runs when it ends, or at once if it cannot play.
  function clip(name, done) {
    const buffer = buffers[name];
    if (!ctx || ctx.state !== 'running' || !buffer) {
      done?.();
      return null;
    }
    const source = ctx.createBufferSource(),
      amp = ctx.createGain();
    source.buffer = buffer;
    amp.gain.value = (levels[name] ?? 1) / 0.46;
    source.connect(amp).connect(master);
    let over = false;
    source.onended = () => {
      if (!over) done?.();
      over = true;
    };
    source.start();
    return {
      stop() {
        over = true;
        try {
          source.stop();
        } catch {}
      },
    };
  }
  function tone(f, d = 0.14, gain = 0.1, end = f, delay = 0, kind = 'sine') {
    if (!ctx || ctx.state !== 'running') return;
    const t = ctx.currentTime + delay,
      o = ctx.createOscillator(),
      amp = ctx.createGain();
    o.type = kind;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(end, t + d);
    amp.gain.setValueAtTime(0.001, t);
    amp.gain.exponentialRampToValueAtTime(gain, t + 0.01);
    amp.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(amp).connect(master);
    o.start(t);
    o.stop(t + d + 0.01);
  }
  return {
    on(enabled) {
      if (enabled && !ctx) init();
      if (enabled) pa.prime();
      else pa.stop();
      if (ctx) enabled ? ctx.resume() : ctx.suspend();
    },
    bus(q) {
      if (!q) {
        pa.stop();
        bus?.tick(null);
        return;
      }
      if (!ctx || ctx.state !== 'running') return;
      motor.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
      bus ??= busAudio(ctx, master);
      bus.tick(q);
    },
    air(close) {
      if (ctx && ctx.state === 'running') {
        bus ??= busAudio(ctx, master);
        bus.air(close);
      }
    },
    announce: pa.speak,
    clip,
    // A recorded jingle followed by the bilingual text-to-speech line.
    broadcast(name, parts) {
      pa.stop();
      clip(name, () => pa.speak(parts));
    },
    pause(b) {
      if (b) pa.stop();
      if (ctx) b ? ctx.suspend() : ctx.resume();
    },
    tone,
    win() {
      [523, 659, 784, 1047].forEach((n, i) => tone(n, 0.33, 0.18, n, i * 0.1));
    },
    tick(v, car, step = false) {
      if (!ctx || ctx.state !== 'running') return;
      motor.gain.setTargetAtTime(car ? 0.08 : 0, ctx.currentTime, 0.065);
      engine.frequency.setTargetAtTime(34 + ((v * 4.2) % 57), ctx.currentTime, 0.088);
      if (step) tone(140, 0.091, 0.15 + 0.01 * v, 46, 0, 'triangle');
    },
  };
}
