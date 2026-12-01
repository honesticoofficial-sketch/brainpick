'use client';

/**
 * 외부 음원 파일 없이 Web Audio API로 실시간 합성하는 사운드 매니저
 */
class SoundManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private muted = false;
  private volume = 0.55;

  // 지속형 루프 노드
  private radioSource: AudioBufferSourceNode | null = null;
  private radioGain: GainNode | null = null;
  private radioToneOsc: OscillatorNode | null = null;
  private radioToneGain: GainNode | null = null;

  private rainSource: AudioBufferSourceNode | null = null;
  private rainGain: GainNode | null = null;

  private fireInterval: ReturnType<typeof setInterval> | null = null;
  private heartbeatInterval: ReturnType<typeof setInterval> | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public init(): void {
    this.ensureContext();
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        muted ? 0 : this.volume,
        this.ctx.currentTime,
        0.04
      );
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx && !this.muted) {
      this.masterGain.gain.setTargetAtTime(
        this.volume,
        this.ctx.currentTime,
        0.04
      );
    }
  }

  public getVolume(): number {
    return this.volume;
  }

  private createNoiseBuffer(ctx: AudioContext, seconds = 2): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      // 약간의 브라운/핑크 필터 혼합으로 거친 빗소리/노이즈 질감
      lastOut = (lastOut + 0.06 * white) / 1.06;
      data[i] = white * 0.5 + lastOut * 1.4;
    }
    return buffer;
  }

  /** 프롤로그: 타자기 클릭음 */
  public playTypewriterTick(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(750 + Math.random() * 220, now);
    g.gain.setValueAtTime(0.05, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.03);
  }

  /** 프롤로그: 공습 사이렌 + 원거리 핵폭발 굉음 */
  public playSirenAndBlast(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    // 공습 사이렌 (상승→하강)
    const siren = ctx.createOscillator();
    const sGain = ctx.createGain();
    siren.type = 'sawtooth';
    siren.frequency.setValueAtTime(340, now);
    siren.frequency.linearRampToValueAtTime(680, now + 1.1);
    siren.frequency.linearRampToValueAtTime(360, now + 2.2);
    const sFilter = ctx.createBiquadFilter();
    sFilter.type = 'lowpass';
    sFilter.frequency.value = 1100;
    sGain.gain.setValueAtTime(0.001, now);
    sGain.gain.linearRampToValueAtTime(0.14, now + 0.25);
    sGain.gain.exponentialRampToValueAtTime(0.001, now + 2.3);
    siren.connect(sFilter);
    sFilter.connect(sGain);
    sGain.connect(this.masterGain);
    siren.start(now);
    siren.stop(now + 2.35);

    // 저주파 폭발음
    const noise = ctx.createBufferSource();
    noise.buffer = this.createNoiseBuffer(ctx, 2.2);
    const nFilter = ctx.createBiquadFilter();
    nFilter.type = 'lowpass';
    nFilter.frequency.setValueAtTime(240, now + 1.2);
    nFilter.frequency.exponentialRampToValueAtTime(55, now + 3.2);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, now + 1.15);
    nGain.gain.linearRampToValueAtTime(0.45, now + 1.35);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 3.3);
    noise.connect(nFilter);
    nFilter.connect(nGain);
    nGain.connect(this.masterGain);
    noise.start(now + 1.15);
    noise.stop(now + 3.35);
  }

  /** 프롤로그: 전화 두절 비프음 (뚜— 뚜— 뚜—) */
  public playPhoneDisconnect(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      const start = now + i * 0.42;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 480;
      g.gain.setValueAtTime(0.12, start);
      g.gain.setValueAtTime(0.12, start + 0.2);
      g.gain.exponentialRampToValueAtTime(0.001, start + 0.24);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(start);
      osc.stop(start + 0.26);
    }
  }

  /** 1) 라디오 다이얼 '치지직' 백색 소음 & 공명음 (signalStrength: 0~1) */
  public playRadioNoiseUpdate(signalStrength: number): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    if (!this.radioSource) {
      const src = ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(ctx, 2);
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1800;
      filter.Q.value = 0.8;

      const g = ctx.createGain();
      g.gain.value = 0.14;

      src.connect(filter);
      filter.connect(g);
      g.connect(this.masterGain);
      src.start(now);

      this.radioSource = src;
      this.radioGain = g;

      // 주파수 공명 캐리어 톤
      const tone = ctx.createOscillator();
      tone.type = 'sine';
      tone.frequency.value = 620;
      const tg = ctx.createGain();
      tg.gain.value = 0.001;
      tone.connect(tg);
      tg.connect(this.masterGain);
      tone.start(now);

      this.radioToneOsc = tone;
      this.radioToneGain = tg;
    }

    const clamped = Math.max(0, Math.min(1, signalStrength));
    if (this.radioGain) {
      // 신호가 강할수록 노이즈가 줄고 또렷해짐
      const noiseLevel = 0.17 * (1 - clamped * 0.72);
      this.radioGain.gain.setTargetAtTime(noiseLevel, now, 0.05);
    }
    if (this.radioToneGain && this.radioToneOsc) {
      this.radioToneOsc.frequency.setTargetAtTime(
        520 + clamped * 440,
        now,
        0.04
      );
      this.radioToneGain.gain.setTargetAtTime(
        clamped > 0.35 ? clamped * 0.14 : 0.001,
        now,
        0.05
      );
    }
  }

  public stopRadioNoise(): void {
    try {
      this.radioSource?.stop();
      this.radioToneOsc?.stop();
    } catch {
      // ignore
    }
    this.radioSource = null;
    this.radioGain = null;
    this.radioToneOsc = null;
    this.radioToneGain = null;
  }

  /** 2) 보급 헬기 프로펠러 소리 ('두두두두-' 접근 후 멀어짐) */
  public playHelicopterPass(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const duration = 3.8;

    const src = ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(ctx, 4);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 180;

    // LFO로 로터 블레이드 펄스('두두두두-') 생성
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 12.5;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.18;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.01, now);
    env.gain.linearRampToValueAtTime(0.32, now + 1.6);
    env.gain.exponentialRampToValueAtTime(0.005, now + duration);

    lfo.connect(lfoGain);
    lfoGain.connect(env.gain);

    src.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain);

    src.start(now);
    lfo.start(now);
    src.stop(now + duration + 0.05);
    lfo.stop(now + duration + 0.05);
  }

  /** 3) 아지트 나무 문 두드리는 소리 ('똑, 똑, 똑') */
  public playDoorKnock(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const offsets = [0, 0.24, 0.48];
    for (const off of offsets) {
      const t = now + off;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(165, t);
      osc.frequency.exponentialRampToValueAtTime(68, t + 0.09);
      g.gain.setValueAtTime(0.32, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.12);
    }
  }

  /** 4) 빗소리 배경 루프 토글 */
  public toggleRainLoop(active: boolean): void {
    if (!active) {
      try {
        this.rainSource?.stop();
      } catch {
        // ignore
      }
      this.rainSource = null;
      this.rainGain = null;
      return;
    }
    if (this.rainSource) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const src = ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(ctx, 3);
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1100;
    filter.Q.value = 0.5;

    const g = ctx.createGain();
    g.gain.value = 0.045;

    src.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    src.start(ctx.currentTime);
    this.rainSource = src;
    this.rainGain = g;
  }

  /** 모닥불 장작 타는 소리 루프 */
  public toggleFireLoop(active: boolean): void {
    if (!active) {
      if (this.fireInterval) {
        clearInterval(this.fireInterval);
        this.fireInterval = null;
      }
      return;
    }
    if (this.fireInterval) return;
    this.fireInterval = setInterval(() => {
      if (this.muted || Math.random() > 0.55) return;
      const ctx = this.ensureContext();
      if (!ctx || !this.masterGain) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(1400 + Math.random() * 1800, now);
      g.gain.setValueAtTime(0.02, now);
      g.gain.exponentialRampToValueAtTime(0.0005, now + 0.025);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.03);
    }, 340);
  }

  /** 발소리 */
  public playFootstep(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(110 + Math.random() * 25, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.055);
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  /** 망치질 수리 소리 */
  public playHammerRepair(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    for (let i = 0; i < 2; i++) {
      const t = now + i * 0.18;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(320, t);
      osc.frequency.exponentialRampToValueAtTime(110, t + 0.08);
      g.gain.setValueAtTime(0.22, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.1);
    }
  }

  /** 위기 시 심장 박동음 (두근- 두근-) */
  public toggleHeartbeat(active: boolean): void {
    if (!active) {
      if (this.heartbeatInterval) {
        clearInterval(this.heartbeatInterval);
        this.heartbeatInterval = null;
      }
      return;
    }
    if (this.heartbeatInterval) return;
    const pulse = () => {
      if (this.muted) return;
      const ctx = this.ensureContext();
      if (!ctx || !this.masterGain) return;
      const now = ctx.currentTime;
      for (const offset of [0, 0.22]) {
        const t = now + offset;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(62, t);
        osc.frequency.exponentialRampToValueAtTime(36, t + 0.14);
        g.gain.setValueAtTime(offset === 0 ? 0.22 : 0.14, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 0.17);
      }
    };
    pulse();
    this.heartbeatInterval = setInterval(pulse, 1100);
  }

  public playSuccessChime(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, i) => {
      const t = now + i * 0.08;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      g.gain.setValueAtTime(0.1, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(t);
      osc.stop(t + 0.24);
    });
  }

  public playAlertBeep(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(220, now);
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  public stopAllLoops(): void {
    this.stopRadioNoise();
    this.toggleRainLoop(false);
    this.toggleFireLoop(false);
    this.toggleHeartbeat(false);
  }
}

export const soundManager = new SoundManager();
