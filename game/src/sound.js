// Sound, made with the Web Audio API: no sound files, every effect is a short synthesized
// tone or noise burst. The audio context is made on the first input (browsers allow it only
// after one), and every call is a no-op when it could not be made.

const CUES = {
  cast: { type: 'noise', freq: 900, q: 1.2, gain: 0.1, length: 0.35 },
  bite: { type: 'tone', freq: 620, slideTo: 240, gain: 0.14, length: 0.18, shape: 'triangle' },
  hook: { type: 'tone', freq: 320, slideTo: 640, gain: 0.16, length: 0.14, shape: 'square' },
  reel: { type: 'click', freq: 1600, gain: 0.035, length: 0.03 },
  land: { type: 'tone', freq: 520, slideTo: 880, gain: 0.16, length: 0.3, shape: 'triangle' },
  splash: { type: 'noise', freq: 500, q: 0.8, gain: 0.12, length: 0.4 },
  snap: { type: 'noise', freq: 2200, q: 2, gain: 0.18, length: 0.18 },
  coin: { type: 'tone', freq: 980, slideTo: 1320, gain: 0.1, length: 0.16, shape: 'sine' },
  buy: { type: 'tone', freq: 440, slideTo: 660, gain: 0.12, length: 0.20, shape: 'sine' },
};

export function createSound() {
  let context = null;
  let muted = false;
  function ensure() {
    if (context === null) {
      try {
        const Ctor = window.AudioContext || window.webkitAudioContext;
        context = Ctor ? new Ctor() : false;
      } catch {
        context = false;
      }
    }
    if (context && context.state === 'suspended') context.resume().catch(() => {});
    return context || null;
  }

  function play(name) {
    if (muted) return;
    const cue = CUES[name];
    const ctx = cue ? ensure() : null;
    if (!ctx) return;
    const now = ctx.currentTime;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(cue.gain, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + cue.length);
    gain.connect(ctx.destination);
    if (cue.type === 'noise') {
      const length = Math.max(1, Math.floor(ctx.sampleRate * cue.length));
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = cue.freq;
      filter.Q.value = cue.q;
      source.connect(filter).connect(gain);
      source.start(now);
    } else if (cue.type === 'click') {
      const osc = ctx.createOscillator();
      osc.type = 'square';
      osc.frequency.value = cue.freq;
      osc.connect(gain);
      osc.start(now);
      osc.stop(now + cue.length);
    } else {
      const osc = ctx.createOscillator();
      osc.type = cue.shape ?? 'sine';
      osc.frequency.setValueAtTime(cue.freq, now);
      osc.frequency.exponentialRampToValueAtTime(cue.slideTo ?? cue.freq, now + cue.length);
      osc.connect(gain);
      osc.start(now);
      osc.stop(now + cue.length);
    }
  }

  return {
    play,
    setMuted(value) {
      muted = value;
    },
    isMuted() {
      return muted;
    },
  };
}
