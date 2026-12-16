// Web Audio only. A filtered air tank, road noise, direct-drive traction motor and distinct station cues.
export function busAudio(ctx, master) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let j = 0; j < samples.length; j++) samples[j] = Math.random() * 2 - 1;
  function noise(hz, kind) {
    const source = ctx.createBufferSource(),
      eq = ctx.createBiquadFilter(),
      volume = ctx.createGain();
    source.buffer = buffer;
    source.loop = true;
    eq.type = kind;
    eq.frequency.value = hz;
    volume.gain.value = 0;
    source.connect(eq).connect(volume).connect(master);
    return { source, eq, level: volume.gain };
  }
  const road = noise(560, 'lowpass'),
    fan = noise(477, 'bandpass');
  road.source.start();
  fan.source.start();
  const hum = [1, 2.01, 4.013, 5.98].map((r, i) => {
    const osc = ctx.createOscillator(),
      volume = ctx.createGain();
    volume.gain.value = 0;
    osc.connect(volume).connect(master);
    osc.start();
    return { osc, level: volume.gain, r, gain: [0.035, 0.016, 0.006, 0.003][i] };
  });
  const slew = (param, to, k = 0.08) => param.setTargetAtTime(to, ctx.currentTime, k);
  let stopped = false;
  function tick(q) {
    if (!q) {
      stopped = false;
      slew(road.level, 0);
      slew(fan.level, 0);
      for (const h of hum) slew(h.level, 0);
      return;
    }
    const { bus: v, stage, origin } = q;
    const off = ['wait', 'ready', 'miss'].includes(stage);
    const near = off ? Math.min(1, 9 / Math.max(1, Math.abs(v.x - origin.x))) : 1;
    const braking = v.speed < 0.15 && (v.red || !!v.at);
    if (braking && !stopped && v.acc < -0.21) {
      const { source, eq, level } = noise(1880, 'bandpass');
      const t = ctx.currentTime;
      eq.frequency.exponentialRampToValueAtTime(540, t + 0.39);
      level.linearRampToValueAtTime(0.183 * near, t + 0.042);
      level.exponentialRampToValueAtTime(0.0001, t + 0.415);
      source.start(t);
      source.stop(t + 0.42);
    }
    stopped = braking;
    const speed = Math.min(v.speed / 11, 1),
      power = Math.max(0, v.acc) / 1.6;
    // The pitch sweeps continuously with wheel speed. No idling or gear changes.
    const regen = Math.min(1, Math.max(0, -v.acc / 1.65));
    const pitch = 65 + v.speed * 13.7;
    const gain = near * Math.min(1, v.speed * 1.4) * (0.24 + 0.62 * power + 0.41 * regen);
    for (const h of hum) {
      slew(h.osc.frequency, pitch * h.r, 0.14);
      slew(h.level, h.gain * gain);
    }
    slew(fan.level, 0.023 + near * 0.047);
    slew(road.level, (0.009 + speed * 0.166) * near);
    slew(road.eq.frequency, 370 + speed * 384 + (off || v.doors > 0 ? 621 : 0));
  }
  function air(close) {
    const { source, level } = noise(close ? 1120 : 2020, 'bandpass');
    const t = ctx.currentTime,
      d = close ? 0.48 : 0.72;
    level.setValueAtTime(0.0001, t);
    level.linearRampToValueAtTime(0.26, t + 0.058);
    level.exponentialRampToValueAtTime(0.0002, t + d);
    source.start(t);
    source.stop(t + d + 0.01);
  }
  return { air, tick };
}
// Speak only with a local device voice. The onboard LED and HUD always carry the same information.
export function announcements() {
  const synth = window.speechSynthesis;
  let active;
  function stop() {
    if (active || synth?.speaking || synth?.pending) {
      active = null;
      synth.cancel();
    }
  }
  const pick = (lang) => {
    const options = synth.getVoices().filter((v) => v.localService && v.lang.toLowerCase().startsWith(lang));
    return lang === 'zh'
      ? options.find((v) => /TW|Hant/i.test(v.lang)) || options.find((v) => /CN|Hans/i.test(v.lang))
      : options.find((v) => /US|GB/i.test(v.lang)) || options[0];
  };
  // Text, or a list of [text, 'zh' | 'en'] lines read in order.
  function speak(parts) {
    if (!synth || !window.SpeechSynthesisUtterance) return;
    if (typeof parts === 'string') parts = [[parts, 'zh']];
    stop();
    for (const [text, lang] of parts) {
      const voice = pick(lang);
      if (!voice) continue;
      const msg = new SpeechSynthesisUtterance(text);
      msg.voice = voice;
      msg.lang = voice.lang;
      msg.rate = lang === 'zh' ? 0.98 : 0.95;
      msg.volume = 0.75;
      active = msg;
      msg.onend = msg.onerror = () => {
        if (active === msg) active = null;
      };
      synth.speak(msg);
    }
  }
  return {
    speak,
    stop,
    prime() {
      synth?.getVoices();
    },
  };
}
