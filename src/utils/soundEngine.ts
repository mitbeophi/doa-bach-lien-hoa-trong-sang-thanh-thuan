export type AmbientTrack = 'off' | 'rain' | 'waves' | 'breeze';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private ambientGain: GainNode | null = null;
  private ambientSource: AudioBufferSourceNode | null = null;
  private ambientLfo: OscillatorNode | null = null;
  private activeTrack: AmbientTrack = 'off';
  private enabled = true;
  private ambientVolume = 0.35;
  private unlockBound = false;

  constructor() {
    this.bindUnlockListeners();
  }

  private bindUnlockListeners() {
    if (typeof window === 'undefined' || this.unlockBound) return;
    this.unlockBound = true;

    const unlockHandler = () => {
      this.unlock();
      if (this.ctx && this.ctx.state === 'running') {
        window.removeEventListener('pointerdown', unlockHandler, true);
        window.removeEventListener('touchstart', unlockHandler, true);
        window.removeEventListener('touchend', unlockHandler, true);
        window.removeEventListener('click', unlockHandler, true);
        window.removeEventListener('keydown', unlockHandler, true);
      }
    };

    window.addEventListener('pointerdown', unlockHandler, true);
    window.addEventListener('touchstart', unlockHandler, true);
    window.addEventListener('touchend', unlockHandler, true);
    window.addEventListener('click', unlockHandler, true);
    window.addEventListener('keydown', unlockHandler, true);
  }

  private tryEnablePlaybackSession() {
    try {
      const nav = navigator as unknown as { audioSession?: { type?: string } };
      if (nav.audioSession && nav.audioSession.type !== 'playback') {
        nav.audioSession.type = 'playback';
      }
    } catch {
      // Ignore unsupported audioSession API
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    this.tryEnablePlaybackSession();

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      // Master limiter/compressor so pops and squeezes feel full and clear without clipping
      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-16, this.ctx.currentTime);
      compressor.knee.setValueAtTime(18, this.ctx.currentTime);
      compressor.ratio.setValueAtTime(4, this.ctx.currentTime);
      compressor.attack.setValueAtTime(0.003, this.ctx.currentTime);
      compressor.release.setValueAtTime(0.12, this.ctx.currentTime);

      const master = this.ctx.createGain();
      master.gain.setValueAtTime(1.0, this.ctx.currentTime);

      master.connect(compressor);
      compressor.connect(this.ctx.destination);
      this.masterGain = master;
    }

    return this.ctx;
  }

  private getOutputNode(ctx: AudioContext): AudioNode {
    return this.masterGain ?? ctx.destination;
  }

  unlock() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {
        // Retry on next user gesture
      });
    }

    // Play a tiny silent buffer to wake up mobile WebKit audio hardware
    try {
      const silent = ctx.createBuffer(1, 1, ctx.sampleRate);
      const src = ctx.createBufferSource();
      src.buffer = silent;
      src.connect(ctx.destination);
      src.start(0);
    } catch {
      // Ignore if context cannot start yet
    }
  }

  private withActiveContext(callback: (ctx: AudioContext, out: AudioNode) => void) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const run = () => {
      try {
        callback(ctx, this.getOutputNode(ctx));
      } catch {
        // Safely ignore rare Web Audio scheduling glitches
      }
    };

    if (ctx.state === 'running') {
      run();
      return;
    }

    void ctx
      .resume()
      .then(() => {
        if (this.enabled) {
          run();
        }
      })
      .catch(() => {
        // Will retry on next user interaction
      });
  }

  private getPinkNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const bufferSize = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.065;
      b6 = white * 0.115926;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  setEnabled(value: boolean) {
    this.enabled = value;
    if (!value) {
      this.stopAmbientNodes();
    } else if (this.activeTrack !== 'off') {
      this.startAmbient(this.activeTrack);
    }
  }

  playPop() {
    this.withActiveContext((ctx, out) => {
      const now = ctx.currentTime;
      const pitchBase = 480 + Math.random() * 210;

      // 1. Punchy plastic bubble dome pop ("bụp")
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(pitchBase, now);
      osc.frequency.exponentialRampToValueAtTime(145 + Math.random() * 40, now + 0.085);

      oscGain.gain.setValueAtTime(0.001, now);
      oscGain.gain.linearRampToValueAtTime(0.72, now + 0.004);
      oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.105);

      osc.connect(oscGain);
      oscGain.connect(out);
      osc.start(now);
      osc.stop(now + 0.12);

      // 2. Crisp air snap ("tách") so it reads clearly on phone & laptop speakers
      const noiseLen = Math.floor(ctx.sampleRate * 0.048);
      const snapBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
      const ch = snapBuf.getChannelData(0);
      for (let i = 0; i < noiseLen; i++) {
        const env = Math.pow(1 - i / noiseLen, 2.2);
        ch[i] = (Math.random() * 2 - 1) * env;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = snapBuf;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(2100 + Math.random() * 750, now);
      filter.Q.setValueAtTime(1.4, now);

      const snapGain = ctx.createGain();
      snapGain.gain.setValueAtTime(0.85, now);
      snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.048);

      noise.connect(filter);
      filter.connect(snapGain);
      snapGain.connect(out);
      noise.start(now);
    });
  }

  playRefillChime() {
    this.withActiveContext((ctx, out) => {
      const now = ctx.currentTime;
      const notes = [440.0, 554.37, 659.25];
      notes.forEach((freq, idx) => {
        const t = now + idx * 0.065;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.24, t + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.44);
      });
    });
  }

  playSquishDown() {
    this.withActiveContext((ctx, out) => {
      const now = ctx.currentTime;

      // Soft rubbery squeeze tone clearly audible on small speakers
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(210, now + 0.14);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.42, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.exponentialRampToValueAtTime(620, now + 0.16);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.21);

      // Gentle air puff ("phù")
      const puffLen = Math.floor(ctx.sampleRate * 0.11);
      const puffBuf = ctx.createBuffer(1, puffLen, ctx.sampleRate);
      const ch = puffBuf.getChannelData(0);
      for (let i = 0; i < puffLen; i++) {
        ch[i] = (Math.random() * 2 - 1) * Math.sin((i / puffLen) * Math.PI);
      }
      const puff = ctx.createBufferSource();
      puff.buffer = puffBuf;
      const puffFilter = ctx.createBiquadFilter();
      puffFilter.type = 'bandpass';
      puffFilter.frequency.setValueAtTime(1050, now);
      puffFilter.frequency.exponentialRampToValueAtTime(520, now + 0.11);
      puffFilter.Q.setValueAtTime(1.2, now);
      const puffGain = ctx.createGain();
      puffGain.gain.setValueAtTime(0.24, now);
      puffGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

      puff.connect(puffFilter);
      puffFilter.connect(puffGain);
      puffGain.connect(out);
      puff.start(now);
    });
  }

  playSquishRelease() {
    this.withActiveContext((ctx, out) => {
      const now = ctx.currentTime;
      // Cute bouncy spring-back pop ("bồng")
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(540, now + 0.085);
      osc.frequency.exponentialRampToValueAtTime(390, now + 0.19);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.36, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.26);
    });
  }

  playBreathCue(phase: 'inhale' | 'hold' | 'exhale') {
    this.withActiveContext((ctx, out) => {
      const now = ctx.currentTime;
      const freq = phase === 'inhale' ? 329.63 : phase === 'hold' ? 392.0 : 261.63;
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(freq * 2, now);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.setValueAtTime(0.08, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.24, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.35);

      osc.connect(gain);
      overtone.connect(overtoneGain);
      overtoneGain.connect(gain);
      gain.connect(out);

      osc.start(now);
      overtone.start(now);
      osc.stop(now + 1.4);
      overtone.stop(now + 1.4);
    });
  }

  private stopAmbientNodes() {
    if (this.ambientSource) {
      try {
        this.ambientSource.stop();
      } catch {
        // already stopped
      }
      this.ambientSource.disconnect();
      this.ambientSource = null;
    }
    if (this.ambientLfo) {
      try {
        this.ambientLfo.stop();
      } catch {
        // already stopped
      }
      this.ambientLfo.disconnect();
      this.ambientLfo = null;
    }
    if (this.ambientGain) {
      this.ambientGain.disconnect();
      this.ambientGain = null;
    }
  }

  setAmbientVolume(vol: number) {
    this.ambientVolume = Math.max(0, Math.min(1, vol));
    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setTargetAtTime(this.ambientVolume * 0.72, this.ctx.currentTime, 0.08);
    }
  }

  setAmbientTrack(track: AmbientTrack) {
    this.activeTrack = track;
    this.stopAmbientNodes();
    if (track === 'off' || !this.enabled) return;
    this.startAmbient(track);
  }

  private startAmbient(track: Exclude<AmbientTrack, 'off'>) {
    this.withActiveContext((ctx, out) => {
      if (this.activeTrack !== track || !this.enabled) return;
      this.stopAmbientNodes();

      const source = ctx.createBufferSource();
      source.buffer = this.getPinkNoiseBuffer(ctx);
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
      masterGain.gain.linearRampToValueAtTime(this.ambientVolume * 0.72, ctx.currentTime + 0.5);

      if (track === 'rain') {
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1150, ctx.currentTime);
        filter.Q.setValueAtTime(0.55, ctx.currentTime);
        source.connect(filter);
        filter.connect(masterGain);
      } else if (track === 'waves') {
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(420, ctx.currentTime);
        const waveGain = ctx.createGain();
        waveGain.gain.setValueAtTime(0.65, ctx.currentTime);

        const lfo = ctx.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(0.11, ctx.currentTime);
        const lfoDepth = ctx.createGain();
        lfoDepth.gain.setValueAtTime(0.32, ctx.currentTime);
        lfo.connect(lfoDepth);
        lfoDepth.connect(waveGain.gain);

        const filterDepth = ctx.createGain();
        filterDepth.gain.setValueAtTime(240, ctx.currentTime);
        lfo.connect(filterDepth);
        filterDepth.connect(filter.frequency);

        lfo.start();
        this.ambientLfo = lfo;

        source.connect(filter);
        filter.connect(waveGain);
        waveGain.connect(masterGain);
      } else {
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(680, ctx.currentTime);
        const lfo = ctx.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(0.08, ctx.currentTime);
        const lfoDepth = ctx.createGain();
        lfoDepth.gain.setValueAtTime(190, ctx.currentTime);
        lfo.connect(lfoDepth);
        lfoDepth.connect(filter.frequency);
        lfo.start();
        this.ambientLfo = lfo;

        source.connect(filter);
        filter.connect(masterGain);
      }

      masterGain.connect(out);
      source.start();

      this.ambientSource = source;
      this.ambientGain = masterGain;
    });
  }
}

export const soundEngine = new SoundEngine();
