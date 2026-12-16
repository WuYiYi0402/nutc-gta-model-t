import { busAudio, announcements } from './busAudio.js';
export function audioEngine() {
  let ctx, engine, master, motor, bus;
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
