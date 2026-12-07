// Romantic acoustic felt-piano, concert harp, celesta, and cathedral string quartet
// arrangement of Pachelbel's Canon in D (16-bar prelude) tailored for a fairytale
// Holy Matrimony journey. Zero external audio dependencies; pure Web Audio API.

interface MelodyNote {
  beat: number;
  freq: number;
  durationBeats: number;
  velocity?: number;
  withCelesta?: boolean;
}

interface CanonBar {
  bassFreq: number;
  strings: number[];
  arpeggio: number[];
  melody: MelodyNote[];
}

const BEAT_SEC = 1.05; // Tender ~57 BPM ceremonial tempo
const BAR_SEC = BEAT_SEC * 4;

// Canonical D Major progression: D -> A -> Bm -> F#m -> G -> D -> G -> A
const CANON_SCORE: CanonBar[] = [
  // --- Phrase 1 (Bars 1-8): Intimate Half-Note Canon Theme ---
  {
    // 1. D major
    bassFreq: 146.83, // D3
    strings: [146.83, 220.0, 293.66, 369.99],
    arpeggio: [146.83, 220.0, 293.66, 369.99, 440.0, 369.99, 293.66, 220.0],
    melody: [{ beat: 0, freq: 739.99, durationBeats: 3.6, velocity: 0.9, withCelesta: true }], // F#5
  },
  {
    // 2. A major
    bassFreq: 110.0, // A2
    strings: [110.0, 220.0, 277.18, 329.63],
    arpeggio: [110.0, 220.0, 277.18, 329.63, 440.0, 329.63, 277.18, 220.0],
    melody: [{ beat: 0, freq: 659.25, durationBeats: 3.6, velocity: 0.85, withCelesta: true }], // E5
  },
  {
    // 3. B minor
    bassFreq: 123.47, // B2
    strings: [123.47, 185.0, 246.94, 293.66],
    arpeggio: [123.47, 185.0, 246.94, 293.66, 369.99, 293.66, 246.94, 185.0],
    melody: [{ beat: 0, freq: 587.33, durationBeats: 3.6, velocity: 0.88, withCelesta: true }], // D5
  },
  {
    // 4. F# minor
    bassFreq: 92.5, // F#2
    strings: [185.0, 220.0, 277.18, 369.99],
    arpeggio: [185.0, 220.0, 277.18, 369.99, 440.0, 369.99, 277.18, 220.0],
    melody: [{ beat: 0, freq: 554.37, durationBeats: 3.6, velocity: 0.82, withCelesta: true }], // C#5
  },
  {
    // 5. G major
    bassFreq: 98.0, // G2
    strings: [196.0, 246.94, 293.66, 392.0],
    arpeggio: [196.0, 246.94, 293.66, 392.0, 493.88, 392.0, 293.66, 246.94],
    melody: [{ beat: 0, freq: 493.88, durationBeats: 3.6, velocity: 0.86, withCelesta: true }], // B4
  },
  {
    // 6. D major
    bassFreq: 146.83, // D3
    strings: [146.83, 220.0, 293.66, 369.99],
    arpeggio: [146.83, 220.0, 293.66, 369.99, 440.0, 369.99, 293.66, 220.0],
    melody: [{ beat: 0, freq: 440.0, durationBeats: 3.6, velocity: 0.82, withCelesta: true }], // A4
  },
  {
    // 7. G major
    bassFreq: 98.0, // G2
    strings: [196.0, 246.94, 293.66, 392.0],
    arpeggio: [196.0, 246.94, 293.66, 392.0, 493.88, 392.0, 293.66, 246.94],
    melody: [{ beat: 0, freq: 493.88, durationBeats: 3.6, velocity: 0.86, withCelesta: true }], // B4
  },
  {
    // 8. A7sus4 -> A
    bassFreq: 110.0, // A2
    strings: [110.0, 220.0, 293.66, 329.63],
    arpeggio: [110.0, 220.0, 293.66, 329.63, 440.0, 329.63, 277.18, 220.0],
    melody: [{ beat: 0, freq: 554.37, durationBeats: 3.6, velocity: 0.88, withCelesta: true }], // C#5
  },

  // --- Phrase 2 (Bars 9-16): Flowing Lyrical Canon Variation ---
  {
    // 9. D major
    bassFreq: 146.83,
    strings: [146.83, 220.0, 293.66, 369.99],
    arpeggio: [146.83, 220.0, 293.66, 369.99, 440.0, 369.99, 293.66, 220.0],
    melody: [
      { beat: 0, freq: 587.33, durationBeats: 1.3, velocity: 0.9, withCelesta: true }, // D5
      { beat: 1, freq: 739.99, durationBeats: 1.3, velocity: 0.85 }, // F#5
      { beat: 2, freq: 880.0, durationBeats: 1.3, velocity: 0.92, withCelesta: true }, // A5
      { beat: 3, freq: 783.99, durationBeats: 1.3, velocity: 0.84 }, // G5
    ],
  },
  {
    // 10. A major
    bassFreq: 110.0,
    strings: [110.0, 220.0, 277.18, 329.63],
    arpeggio: [110.0, 220.0, 277.18, 329.63, 440.0, 329.63, 277.18, 220.0],
    melody: [
      { beat: 0, freq: 739.99, durationBeats: 1.3, velocity: 0.88, withCelesta: true }, // F#5
      { beat: 1, freq: 587.33, durationBeats: 1.3, velocity: 0.82 }, // D5
      { beat: 2, freq: 739.99, durationBeats: 1.3, velocity: 0.86 }, // F#5
      { beat: 3, freq: 659.25, durationBeats: 1.4, velocity: 0.88, withCelesta: true }, // E5
    ],
  },
  {
    // 11. B minor
    bassFreq: 123.47,
    strings: [123.47, 185.0, 246.94, 293.66],
    arpeggio: [123.47, 185.0, 246.94, 293.66, 369.99, 293.66, 246.94, 185.0],
    melody: [
      { beat: 0, freq: 587.33, durationBeats: 1.3, velocity: 0.9, withCelesta: true }, // D5
      { beat: 1, freq: 493.88, durationBeats: 1.3, velocity: 0.82 }, // B4
      { beat: 2, freq: 587.33, durationBeats: 1.3, velocity: 0.86 }, // D5
      { beat: 3, freq: 880.0, durationBeats: 1.4, velocity: 0.92, withCelesta: true }, // A5
    ],
  },
  {
    // 12. F# minor
    bassFreq: 92.5,
    strings: [185.0, 220.0, 277.18, 369.99],
    arpeggio: [185.0, 220.0, 277.18, 369.99, 440.0, 369.99, 277.18, 220.0],
    melody: [
      { beat: 0, freq: 783.99, durationBeats: 1.3, velocity: 0.86 }, // G5
      { beat: 1, freq: 987.77, durationBeats: 1.3, velocity: 0.9, withCelesta: true }, // B5
      { beat: 2, freq: 880.0, durationBeats: 1.3, velocity: 0.86 }, // A5
      { beat: 3, freq: 783.99, durationBeats: 1.3, velocity: 0.82 }, // G5
    ],
  },
  {
    // 13. G major
    bassFreq: 98.0,
    strings: [196.0, 246.94, 293.66, 392.0],
    arpeggio: [196.0, 246.94, 293.66, 392.0, 493.88, 392.0, 293.66, 246.94],
    melody: [
      { beat: 0, freq: 739.99, durationBeats: 1.3, velocity: 0.9, withCelesta: true }, // F#5
      { beat: 1, freq: 587.33, durationBeats: 1.3, velocity: 0.82 }, // D5
      { beat: 2, freq: 659.25, durationBeats: 1.3, velocity: 0.86 }, // E5
      { beat: 3, freq: 554.37, durationBeats: 1.3, velocity: 0.84 }, // C#5
    ],
  },
  {
    // 14. D major
    bassFreq: 146.83,
    strings: [146.83, 220.0, 293.66, 369.99],
    arpeggio: [146.83, 220.0, 293.66, 369.99, 440.0, 369.99, 293.66, 220.0],
    melody: [
      { beat: 0, freq: 587.33, durationBeats: 1.4, velocity: 0.9, withCelesta: true }, // D5
      { beat: 1, freq: 659.25, durationBeats: 1.3, velocity: 0.84 }, // E5
      { beat: 2, freq: 739.99, durationBeats: 1.3, velocity: 0.88 }, // F#5
      { beat: 3, freq: 440.0, durationBeats: 1.3, velocity: 0.8 }, // A4
    ],
  },
  {
    // 15. G major
    bassFreq: 98.0,
    strings: [196.0, 246.94, 293.66, 392.0],
    arpeggio: [196.0, 246.94, 293.66, 392.0, 493.88, 392.0, 293.66, 246.94],
    melody: [
      { beat: 0, freq: 493.88, durationBeats: 1.4, velocity: 0.86, withCelesta: true }, // B4
      { beat: 1, freq: 587.33, durationBeats: 1.3, velocity: 0.85 }, // D5
      { beat: 2, freq: 783.99, durationBeats: 1.3, velocity: 0.88 }, // G5
      { beat: 3, freq: 739.99, durationBeats: 1.3, velocity: 0.86 }, // F#5
    ],
  },
  {
    // 16. A major -> gentle resolve back to D
    bassFreq: 110.0,
    strings: [110.0, 220.0, 277.18, 329.63],
    arpeggio: [110.0, 220.0, 293.66, 329.63, 440.0, 329.63, 277.18, 220.0],
    melody: [
      { beat: 0, freq: 659.25, durationBeats: 2.0, velocity: 0.9, withCelesta: true }, // E5
      { beat: 2, freq: 554.37, durationBeats: 1.9, velocity: 0.85 }, // C#5
    ],
  },
];

class AmbientWeddingAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private dryBus: GainNode | null = null;
  private reverbBus: GainNode | null = null;
  private timerId: number | null = null;
  private active = false;
  private barIndex = 0;

  public isPlaying(): boolean {
    return this.active;
  }

  public toggle(): boolean {
    if (this.active) {
      this.stop();
      return false;
    }
    this.start();
    return true;
  }

  private ensureAudioGraph(): boolean {
    if (typeof window === 'undefined') return false;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;

    if (!this.ctx) {
      this.ctx = new AudioCtx();

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 18;
      compressor.ratio.value = 2.8;
      compressor.attack.value = 0.015;
      compressor.release.value = 0.25;

      const warmthFilter = this.ctx.createBiquadFilter();
      warmthFilter.type = 'lowpass';
      warmthFilter.frequency.value = 3400;
      warmthFilter.Q.value = 0.45;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;

      this.dryBus = this.ctx.createGain();
      this.dryBus.gain.value = 0.68;

      this.reverbBus = this.ctx.createGain();
      this.reverbBus.gain.value = 0.48;

      const convolver = this.ctx.createConvolver();
      convolver.buffer = this.createConcertHallImpulse(this.ctx, 2.8);

      this.dryBus.connect(warmthFilter);
      this.reverbBus.connect(convolver);
      convolver.connect(warmthFilter);

      warmthFilter.connect(compressor);
      compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }

    return true;
  }

  private createConcertHallImpulse(ctx: AudioContext, durationSec: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * durationSec);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    const preDelaySamples = Math.floor(ctx.sampleRate * 0.022);

    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let lp = 0;
      for (let i = preDelaySamples; i < length; i++) {
        const t = (i - preDelaySamples) / (length - preDelaySamples);
        const envelope = Math.pow(1 - t, 2.85);
        const noise = Math.random() * 2 - 1;
        // One-pole lowpass for warm timber/stone sanctuary absorption
        lp = lp * 0.78 + noise * 0.22;
        data[i] = lp * envelope * 0.58;
      }
    }
    return impulse;
  }

  public start(): void {
    if (this.active || !this.ensureAudioGraph() || !this.ctx || !this.masterGain) return;

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    // Unlock audio hardware immediately on iOS / mobile Safari touch gestures
    try {
      const unlockBuf = this.ctx.createBuffer(1, 1, 22050);
      const unlockSrc = this.ctx.createBufferSource();
      unlockSrc.buffer = unlockBuf;
      unlockSrc.connect(this.ctx.destination);
      unlockSrc.start(0);
    } catch {
      // Ignore unlock fallback errors
    }

    this.active = true;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
    this.masterGain.gain.linearRampToValueAtTime(0.34, now + 0.65);

    this.scheduleCurrentBar();
    this.timerId = window.setInterval(() => {
      this.scheduleCurrentBar();
    }, BAR_SEC * 1000);
  }

  private scheduleCurrentBar(): void {
    if (!this.ctx || !this.dryBus || !this.reverbBus || !this.active) return;

    const bar = CANON_SCORE[this.barIndex % CANON_SCORE.length];
    this.barIndex += 1;
    const barStart = this.ctx.currentTime + 0.05;

    // 1. Cathedral string ensemble sustaining warmly under the bar
    bar.strings.forEach((freq, idx) => {
      this.playCathedralString(freq, barStart, BAR_SEC + 0.45, idx);
    });

    // 2. Deep warm felt-piano bass anchor on beat 1
    this.playFeltPianoNote(bar.bassFreq, barStart, BAR_SEC * 0.95, 0.75);

    // 3. Rolling acoustic felt-piano & harp left-hand arpeggio across 8 eighth notes
    const eighthSec = BEAT_SEC * 0.5;
    bar.arpeggio.forEach((freq, idx) => {
      const jitter = (Math.sin(idx * 2.7 + this.barIndex) * 0.006);
      const t = barStart + idx * eighthSec + jitter;
      const vel = idx === 0 ? 0.55 : idx === 4 ? 0.5 : 0.36;
      this.playFeltPianoNote(freq, t, 2.2, vel);
    });

    // 4. Singing Canon upper melody (Felt Piano + starry music-box Celesta octave shimmer)
    bar.melody.forEach((note) => {
      const t = barStart + note.beat * BEAT_SEC;
      const dur = note.durationBeats * BEAT_SEC;
      const vel = note.velocity ?? 0.85;
      this.playFeltPianoNote(note.freq, t, dur + 0.7, vel);
      if (note.withCelesta) {
        this.playCelestaStarlight(note.freq * 2, t + 0.012, dur * 0.85, vel * 0.34);
      }
    });
  }

  private playFeltPianoNote(
    freq: number,
    startTime: number,
    durationSec: number,
    velocity: number
  ): void {
    if (!this.ctx || !this.dryBus || !this.reverbBus) return;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const harmonic = this.ctx.createOscillator();

    osc1.type = 'triangle';
    osc2.type = 'sine';
    harmonic.type = 'sine';

    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.frequency.setValueAtTime(freq * 1.0012, startTime);
    harmonic.frequency.setValueAtTime(freq * 2, startTime);

    const harmGain = this.ctx.createGain();
    harmGain.gain.setValueAtTime(0.26 * velocity, startTime);
    harmGain.gain.exponentialRampToValueAtTime(0.001, startTime + Math.min(durationSec * 0.45, 0.75));

    // Key-tracked felt hammer lowpass filter
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    const peakCutoff = Math.min(freq * 4.2, 3200);
    const tailCutoff = Math.max(freq * 1.35, 320);
    filter.frequency.setValueAtTime(peakCutoff, startTime);
    filter.frequency.exponentialRampToValueAtTime(tailCutoff, startTime + Math.min(durationSec * 0.6, 1.3));

    const env = this.ctx.createGain();
    const peakAmp = 0.145 * velocity;
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peakAmp, startTime + 0.022);
    env.gain.exponentialRampToValueAtTime(peakAmp * 0.42, startTime + 0.38);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

    osc1.connect(filter);
    osc2.connect(filter);
    harmonic.connect(harmGain);
    harmGain.connect(filter);
    filter.connect(env);

    this.connectWithStereoPan(env, Math.max(-0.32, Math.min(0.32, (freq - 392) / 600)), startTime);

    osc1.start(startTime);
    osc2.start(startTime);
    harmonic.start(startTime);
    osc1.stop(startTime + durationSec + 0.05);
    osc2.stop(startTime + durationSec + 0.05);
    harmonic.stop(startTime + durationSec + 0.05);
  }

  private playCelestaStarlight(
    freq: number,
    startTime: number,
    durationSec: number,
    velocity: number
  ): void {
    if (!this.ctx || !this.dryBus || !this.reverbBus) return;

    const bell = this.ctx.createOscillator();
    bell.type = 'sine';
    bell.frequency.setValueAtTime(freq, startTime);

    const env = this.ctx.createGain();
    const dur = Math.max(durationSec, 1.4);
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(0.085 * velocity, startTime + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

    bell.connect(env);
    this.connectWithStereoPan(env, 0.18, startTime);

    bell.start(startTime);
    bell.stop(startTime + dur + 0.05);
  }

  private playCathedralString(
    freq: number,
    startTime: number,
    durationSec: number,
    voiceIdx: number
  ): void {
    if (!this.ctx || !this.dryBus || !this.reverbBus) return;

    const oscA = this.ctx.createOscillator();
    const oscB = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    oscA.type = 'triangle';
    oscB.type = 'sine';
    oscA.frequency.setValueAtTime(freq, startTime);
    oscB.frequency.setValueAtTime(freq * 1.0028, startTime);
    oscA.detune.setValueAtTime(voiceIdx % 2 === 0 ? -5 : 5, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(540, startTime);
    filter.frequency.linearRampToValueAtTime(790, startTime + durationSec * 0.5);
    filter.frequency.linearRampToValueAtTime(520, startTime + durationSec);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(0.044, startTime + 1.05);
    env.gain.setValueAtTime(0.042, startTime + durationSec - 1.0);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

    oscA.connect(filter);
    oscB.connect(filter);
    filter.connect(env);
    env.connect(this.dryBus);
    env.connect(this.reverbBus);

    oscA.start(startTime);
    oscB.start(startTime);
    oscA.stop(startTime + durationSec + 0.06);
    oscB.stop(startTime + durationSec + 0.06);
  }

  private connectWithStereoPan(node: AudioNode, pan: number, time: number): void {
    if (!this.ctx || !this.dryBus || !this.reverbBus) return;
    if (typeof this.ctx.createStereoPanner === 'function') {
      const panner = this.ctx.createStereoPanner();
      panner.pan.setValueAtTime(pan, time);
      node.connect(panner);
      panner.connect(this.dryBus);
      panner.connect(this.reverbBus);
    } else {
      node.connect(this.dryBus);
      node.connect(this.reverbBus);
    }
  }

  public stop(): void {
    this.active = false;
    if (this.timerId !== null && typeof window !== 'undefined') {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
      const ctxRef = this.ctx;
      window.setTimeout(() => {
        if (!this.active && ctxRef.state === 'running') {
          void ctxRef.suspend();
        }
      }, 280);
    }
  }
}

export const ambientAudio = new AmbientWeddingAudio();
