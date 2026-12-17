export type TuningSystem = 'slendro' | 'pelog' | 'bali';

export type InstrumentVoice =
  | 'saron'
  | 'demung'
  | 'peking'
  | 'bonang'
  | 'kenong'
  | 'kethuk'
  | 'kempul'
  | 'gong'
  | 'gender'
  | 'gambang'
  | 'kendang_dung'
  | 'kendang_tak'
  | 'kendang_tong'
  | 'kendang_ket';

export interface ScaleNote {
  cipher: string;
  javaneseName: string;
  freqHz: number;
  centsFromC: number;
  westernNearest: string;
  keyHint: string;
}

export const TUNING_SCALES: Record<TuningSystem, ScaleNote[]> = {
  slendro: [
    { cipher: '1', javaneseName: 'Barang (Ji)', freqHz: 264.0, centsFromC: 16, westernNearest: 'C4 (+16¢)', keyHint: '1' },
    { cipher: '2', javaneseName: 'Gulu (Ro)', freqHz: 303.5, centsFromC: 258, westernNearest: 'D4 (+58¢)', keyHint: '2' },
    { cipher: '3', javaneseName: 'Dhadha (Lu)', freqHz: 348.5, centsFromC: 497, westernNearest: 'F4 (-3¢)', keyHint: '3' },
    { cipher: '5', javaneseName: 'Lima (Ma)', freqHz: 400.5, centsFromC: 738, westernNearest: 'G4 (+38¢)', keyHint: '4' },
    { cipher: '6', javaneseName: 'Nem (Nem)', freqHz: 460.0, centsFromC: 977, westernNearest: 'A#4 (-23¢)', keyHint: '5' },
    { cipher: '1̇', javaneseName: 'Barang Alit', freqHz: 528.0, centsFromC: 1216, westernNearest: 'C5 (+16¢)', keyHint: '6' },
  ],
  pelog: [
    { cipher: '1', javaneseName: 'Penunggul (Ji)', freqHz: 277.2, centsFromC: 100, westernNearest: 'C#4 (0¢)', keyHint: '1' },
    { cipher: '2', javaneseName: 'Gulu (Ro)', freqHz: 298.8, centsFromC: 230, westernNearest: 'D4 (+30¢)', keyHint: '2' },
    { cipher: '3', javaneseName: 'Dhadha (Lu)', freqHz: 326.5, centsFromC: 383, westernNearest: 'E4 (-17¢)', keyHint: '3' },
    { cipher: '4', javaneseName: 'Pélog (Pat)', freqHz: 386.8, centsFromC: 677, westernNearest: 'G4 (-23¢)', keyHint: '4' },
    { cipher: '5', javaneseName: 'Lima (Ma)', freqHz: 413.5, centsFromC: 793, westernNearest: 'G#4 (-7¢)', keyHint: '5' },
    { cipher: '6', javaneseName: 'Nem (Nem)', freqHz: 444.0, centsFromC: 916, westernNearest: 'A4 (+16¢)', keyHint: '6' },
    { cipher: '7', javaneseName: 'Barang (Pi)', freqHz: 495.5, centsFromC: 1106, westernNearest: 'B4 (+6¢)', keyHint: '7' },
  ],
  bali: [
    { cipher: '1', javaneseName: 'Ding', freqHz: 293.0, centsFromC: 196, westernNearest: 'D4 (-4¢)', keyHint: '1' },
    { cipher: '2', javaneseName: 'Dong', freqHz: 317.5, centsFromC: 335, westernNearest: 'D#4 (+35¢)', keyHint: '2' },
    { cipher: '3', javaneseName: 'Deng', freqHz: 356.0, centsFromC: 533, westernNearest: 'F4 (+33¢)', keyHint: '3' },
    { cipher: '5', javaneseName: 'Dung', freqHz: 438.5, centsFromC: 894, westernNearest: 'A4 (-6¢)', keyHint: '4' },
    { cipher: '6', javaneseName: 'Dang', freqHz: 472.0, centsFromC: 1022, westernNearest: 'A#4 (+22¢)', keyHint: '5' },
    { cipher: '1̇', javaneseName: 'Ding Alit', freqHz: 586.0, centsFromC: 1396, westernNearest: 'D5 (-4¢)', keyHint: '6' },
  ],
};

class GamelanAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private dryGain: GainNode | null = null;
  private wetGain: GainNode | null = null;
  private activeMetallicVoices: Array<{ stopAt: number; gain: GainNode }> = [];
  private masterVolume = 0.82;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -14;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 4;
      this.compressor.attack.value = 0.004;
      this.compressor.release.value = 0.25;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.masterVolume;

      this.dryGain = this.ctx.createGain();
      this.dryGain.gain.value = 0.84;

      this.wetGain = this.ctx.createGain();
      this.wetGain.gain.value = 0.28;

      this.reverbNode = this.createPendopoImpulse(this.ctx);

      this.dryGain.connect(this.compressor);
      this.wetGain.connect(this.reverbNode);
      this.reverbNode.connect(this.compressor);
      this.compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private createPendopoImpulse(ctx: AudioContext): ConvolverNode {
    const convolver = ctx.createConvolver();
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * 1.9);
    const impulse = ctx.createBuffer(2, length, sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const channelData = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const t = i / sampleRate;
        // Warm wooden pendopo pavilion early reflections + smooth decay
        const env = Math.exp(-t * 3.1) * (1 - Math.exp(-t * 70));
        channelData[i] = (Math.random() * 2 - 1) * env * 0.45;
      }
    }
    convolver.buffer = impulse;
    return convolver;
  }

  public setVolume(value: number) {
    this.masterVolume = Math.max(0, Math.min(1, value));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.masterVolume, this.ctx.currentTime, 0.02);
    }
  }

  public dampAll(durationSec = 0.08) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    for (const voice of this.activeMetallicVoices) {
      try {
        voice.gain.gain.cancelScheduledValues(now);
        voice.gain.gain.setValueAtTime(Math.max(0.0001, voice.gain.gain.value), now);
        voice.gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
      } catch {
        // Ignore already-stopped nodes
      }
    }
    this.activeMetallicVoices = [];
  }

  public playNote(options: {
    voice: InstrumentVoice;
    freqHz?: number;
    tuning?: TuningSystem;
    damped?: boolean;
    velocity?: number;
  }) {
    const ctx = this.ensureContext();
    if (!ctx || !this.dryGain || !this.wetGain) return;

    const {
      voice,
      freqHz = 348.5,
      tuning = 'slendro',
      damped = false,
      velocity = 0.9,
    } = options;

    const now = ctx.currentTime;
    const vel = Math.max(0.15, Math.min(1.2, velocity));

    if (voice === 'kendang_dung' || voice === 'kendang_tak' || voice === 'kendang_tong' || voice === 'kendang_ket') {
      this.triggerKendang(ctx, now, voice, vel);
      return;
    }

    if (voice === 'gong' || voice === 'kempul') {
      this.triggerHangingGong(ctx, now, voice, freqHz, tuning, vel);
      return;
    }

    if (voice === 'bonang' || voice === 'kenong' || voice === 'kethuk') {
      this.triggerBronzeKettle(ctx, now, voice, freqHz, tuning, damped, vel);
      return;
    }

    if (voice === 'gambang') {
      this.triggerGambang(ctx, now, freqHz, vel);
      return;
    }

    // Metallophones: saron, demung, peking, gender
    this.triggerMetallophone(ctx, now, voice, freqHz, tuning, damped, vel);
  }

  private triggerMetallophone(
    ctx: AudioContext,
    now: number,
    voice: 'saron' | 'demung' | 'peking' | 'gender',
    baseFreq: number,
    tuning: TuningSystem,
    damped: boolean,
    vel: number
  ) {
    const freq =
      voice === 'demung'
        ? baseFreq * 0.5
        : voice === 'peking'
          ? baseFreq * 2
          : voice === 'gender'
            ? baseFreq
            : baseFreq;

    const sustain = damped
      ? 0.24
      : voice === 'gender'
        ? 3.4
        : voice === 'demung'
          ? 2.8
          : voice === 'peking'
            ? 1.5
            : 2.2;

    const voiceGain = ctx.createGain();
    voiceGain.gain.setValueAtTime(0.0001, now);
    voiceGain.gain.linearRampToValueAtTime(0.38 * vel, now + 0.004);
    voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + sustain);

    voiceGain.connect(this.dryGain!);
    voiceGain.connect(this.wetGain!);

    // Characteristic Javanese/Balinese paired beating (ombak)
    const ombakOffsetHz = tuning === 'bali' ? 4.2 : voice === 'gender' ? 2.1 : 1.4;

    // Thick bronze bar partials (fundamental + stretched 2.75x mode + 5.4x shimmer)
    const partials: Array<{ ratio: number; amp: number; decay: number; detuneHz?: number }> = [
      { ratio: 1.0, amp: 0.72, decay: sustain },
      { ratio: 1.0, amp: 0.36, decay: sustain * 0.92, detuneHz: ombakOffsetHz },
      { ratio: 2.756, amp: voice === 'peking' ? 0.28 : 0.22, decay: sustain * 0.34 },
      { ratio: 5.404, amp: 0.09, decay: sustain * 0.14 },
    ];

    if (voice === 'gender') {
      // Bamboo tube resonator boosts the fundamental warmth
      partials[0].amp = 0.85;
      partials[2].amp = 0.12;
    }

    for (const p of partials) {
      const osc = ctx.createOscillator();
      const pGain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * p.ratio + (p.detuneHz ?? 0), now);

      pGain.gain.setValueAtTime(p.amp, now);
      pGain.gain.exponentialRampToValueAtTime(0.001, now + p.decay);

      osc.connect(pGain);
      pGain.connect(voiceGain);
      osc.start(now);
      osc.stop(now + sustain + 0.05);
    }

    // Wooden mallet transient click
    this.addMalletTransient(ctx, now, voiceGain, freq * 3.1, voice === 'gender' ? 0.06 : 0.18 * vel, 0.025);

    this.registerActiveVoice(now + sustain, voiceGain);
  }

  private triggerBronzeKettle(
    ctx: AudioContext,
    now: number,
    voice: 'bonang' | 'kenong' | 'kethuk',
    baseFreq: number,
    tuning: TuningSystem,
    damped: boolean,
    vel: number
  ) {
    const freq =
      voice === 'kenong'
        ? baseFreq * 0.5
        : voice === 'kethuk'
          ? baseFreq * 0.65
          : baseFreq;

    const sustain = damped
      ? 0.35
      : voice === 'kenong'
        ? 4.2
        : voice === 'kethuk'
          ? 0.55
          : 2.6;

    const voiceGain = ctx.createGain();
    voiceGain.gain.setValueAtTime(0.0001, now);
    voiceGain.gain.linearRampToValueAtTime((voice === 'kenong' ? 0.45 : 0.36) * vel, now + 0.008);
    voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + sustain);

    voiceGain.connect(this.dryGain!);
    voiceGain.connect(this.wetGain!);

    const ombakHz = tuning === 'bali' ? 3.5 : 1.7;
    // Bossed kettle resonance has strong octave (2.0) and twelfth (3.0) overtones
    const partials =
      voice === 'kethuk'
        ? [
            { ratio: 1.0, amp: 0.72, decay: 0.45, detuneHz: 0 },
            { ratio: 1.62, amp: 0.32, decay: 0.22, detuneHz: 0 },
            { ratio: 2.45, amp: 0.18, decay: 0.12, detuneHz: 0 },
          ]
        : [
            { ratio: 1.0, amp: 0.8, decay: sustain, detuneHz: 0 },
            { ratio: 1.0, amp: 0.34, decay: sustain * 0.9, detuneHz: ombakHz },
            { ratio: 2.0, amp: 0.32, decay: sustain * 0.55, detuneHz: 0 },
            { ratio: 2.98, amp: 0.14, decay: sustain * 0.3, detuneHz: 0 },
          ];

    for (const p of partials) {
      const osc = ctx.createOscillator();
      const pGain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * p.ratio + p.detuneHz, now);
      pGain.gain.setValueAtTime(p.amp, now);
      pGain.gain.exponentialRampToValueAtTime(0.001, now + p.decay);
      osc.connect(pGain);
      pGain.connect(voiceGain);
      osc.start(now);
      osc.stop(now + sustain + 0.05);
    }

    // Cord-wrapped mallet soft thump
    this.addMalletTransient(ctx, now, voiceGain, freq * 2.1, 0.1 * vel, 0.035);
    this.registerActiveVoice(now + sustain, voiceGain);
  }

  private triggerHangingGong(
    ctx: AudioContext,
    now: number,
    voice: 'gong' | 'kempul',
    baseFreq: number,
    tuning: TuningSystem,
    vel: number
  ) {
    // Gong Ageng sits around 52-65 Hz; Kempul around 110-165 Hz
    const freq = voice === 'gong' ? 58.5 : baseFreq * 0.36;
    const sustain = voice === 'gong' ? 7.5 : 4.2;

    const voiceGain = ctx.createGain();
    voiceGain.gain.setValueAtTime(0.0001, now);
    // Gong blooms gradually over ~45ms
    voiceGain.gain.linearRampToValueAtTime((voice === 'gong' ? 0.65 : 0.48) * vel, now + (voice === 'gong' ? 0.045 : 0.02));
    voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + sustain);

    voiceGain.connect(this.dryGain!);
    voiceGain.connect(this.wetGain!);

    // Famous Javanese ombak ("waves") beating at ~1.9 Hz
    const beatHz = voice === 'gong' ? 1.85 : tuning === 'bali' ? 3.2 : 2.1;

    const partials = [
      { ratio: 1.0, amp: 0.9, decay: sustain, detuneHz: 0 },
      { ratio: 1.0, amp: 0.72, decay: sustain * 0.96, detuneHz: beatHz },
      { ratio: 2.0, amp: 0.4, decay: sustain * 0.7, detuneHz: 0 },
      { ratio: 2.0, amp: 0.28, decay: sustain * 0.65, detuneHz: beatHz * 1.4 },
      { ratio: 2.95, amp: 0.16, decay: sustain * 0.4, detuneHz: 0 },
      { ratio: 4.18, amp: 0.08, decay: sustain * 0.22, detuneHz: 0 },
    ];

    for (const p of partials) {
      const osc = ctx.createOscillator();
      const pGain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * p.ratio + p.detuneHz, now);
      pGain.gain.setValueAtTime(p.amp, now);
      pGain.gain.exponentialRampToValueAtTime(0.001, now + p.decay);
      osc.connect(pGain);
      pGain.connect(voiceGain);
      osc.start(now);
      osc.stop(now + sustain + 0.08);
    }

    // Soft heavy padded beater thud
    this.addMalletTransient(ctx, now, voiceGain, freq * 2.5, 0.12 * vel, 0.06);
    this.registerActiveVoice(now + sustain, voiceGain);
  }

  private triggerGambang(ctx: AudioContext, now: number, baseFreq: number, vel: number) {
    const freq = baseFreq * 2;
    const sustain = 0.42;

    const voiceGain = ctx.createGain();
    voiceGain.gain.setValueAtTime(0.0001, now);
    voiceGain.gain.linearRampToValueAtTime(0.32 * vel, now + 0.003);
    voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + sustain);

    voiceGain.connect(this.dryGain!);
    voiceGain.connect(this.wetGain!);

    const partials = [
      { ratio: 1.0, amp: 0.85, decay: sustain },
      { ratio: 3.92, amp: 0.24, decay: 0.12 },
    ];

    for (const p of partials) {
      const osc = ctx.createOscillator();
      const pGain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq * p.ratio, now);
      pGain.gain.setValueAtTime(p.amp, now);
      pGain.gain.exponentialRampToValueAtTime(0.001, now + p.decay);
      osc.connect(pGain);
      pGain.connect(voiceGain);
      osc.start(now);
      osc.stop(now + sustain + 0.03);
    }

    this.addMalletTransient(ctx, now, voiceGain, freq * 2.2, 0.15 * vel, 0.018);
  }

  private triggerKendang(
    ctx: AudioContext,
    now: number,
    stroke: 'kendang_dung' | 'kendang_tak' | 'kendang_tong' | 'kendang_ket',
    vel: number
  ) {
    const voiceGain = ctx.createGain();
    voiceGain.connect(this.dryGain!);
    voiceGain.connect(this.wetGain!);

    if (stroke === 'kendang_dung') {
      // Deep open bass membrane stroke (dhah / dung)
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(145, now);
      osc.frequency.exponentialRampToValueAtTime(76, now + 0.14);

      voiceGain.gain.setValueAtTime(0.001, now);
      voiceGain.gain.linearRampToValueAtTime(0.62 * vel, now + 0.005);
      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

      osc.connect(voiceGain);
      osc.start(now);
      osc.stop(now + 0.45);
      this.addMalletTransient(ctx, now, voiceGain, 320, 0.14 * vel, 0.028);
    } else if (stroke === 'kendang_tong') {
      // Mid resonant rim-edge stroke (tong / lung)
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(245, now);
      osc.frequency.exponentialRampToValueAtTime(178, now + 0.09);

      voiceGain.gain.setValueAtTime(0.001, now);
      voiceGain.gain.linearRampToValueAtTime(0.42 * vel, now + 0.004);
      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

      osc.connect(voiceGain);
      osc.start(now);
      osc.stop(now + 0.26);
      this.addMalletTransient(ctx, now, voiceGain, 680, 0.18 * vel, 0.02);
    } else if (stroke === 'kendang_tak') {
      // Sharp crisp slap on small head (tak)
      voiceGain.gain.setValueAtTime(0.001, now);
      voiceGain.gain.linearRampToValueAtTime(0.48 * vel, now + 0.002);
      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.045);
      osc.connect(voiceGain);
      osc.start(now);
      osc.stop(now + 0.12);

      this.addMalletTransient(ctx, now, voiceGain, 1950, 0.45 * vel, 0.045);
    } else {
      // Muted dampened tap (ket)
      voiceGain.gain.setValueAtTime(0.001, now);
      voiceGain.gain.linearRampToValueAtTime(0.28 * vel, now + 0.002);
      voiceGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      this.addMalletTransient(ctx, now, voiceGain, 980, 0.28 * vel, 0.03);
    }
  }

  private addMalletTransient(
    ctx: AudioContext,
    now: number,
    dest: AudioNode,
    centerFreq: number,
    level: number,
    duration: number
  ) {
    const bufferSize = Math.max(64, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.exp((-i / bufferSize) * 4.5);
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(Math.min(7500, Math.max(120, centerFreq)), now);
    filter.Q.value = 1.8;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(level, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    noise.start(now);
  }

  private registerActiveVoice(stopAt: number, gain: GainNode) {
    const now = this.ctx?.currentTime ?? 0;
    this.activeMetallicVoices = this.activeMetallicVoices.filter((v) => v.stopAt > now);
    this.activeMetallicVoices.push({ stopAt, gain });
  }
}

export const gamelanAudio = new GamelanAudioEngine();
