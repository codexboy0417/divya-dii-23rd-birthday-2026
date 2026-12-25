export type SongTrackProgress = {
  isPlaying: boolean;
  elapsed: number;
  duration: number;
  lyricIndex: number;
};

const NOTE_FREQ: Record<string, number> = {
  C2: 65.41,
  F2: 87.31,
  G2: 98.0,
  A2: 110.0,
  Bb2: 116.54,
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  Bb3: 233.08,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
  C6: 1046.5,
};

const BEAT = 0.56; // Graceful ~107 BPM waltz ballad

interface PianoNote {
  note: string;
  beat: number;
  beats: number;
  vel: number;
  hand: 'melody' | 'left' | 'pad';
}

// Expressive Grand Piano + Warm String Pad arrangement of Happy Birthday in F Major
const ARRANGEMENT: PianoNote[] = [
  // Pickup 1: "Happy"
  { note: 'C4', beat: 0.0, beats: 0.72, vel: 0.55, hand: 'melody' },
  { note: 'C4', beat: 0.75, beats: 0.25, vel: 0.62, hand: 'melody' },

  // Phrase 1: "Birth-day to You" (Fmaj7)
  { note: 'F2', beat: 1.0, beats: 3.0, vel: 0.42, hand: 'left' },
  { note: 'C3', beat: 1.5, beats: 2.5, vel: 0.30, hand: 'left' },
  { note: 'A3', beat: 2.0, beats: 2.0, vel: 0.28, hand: 'left' },
  { note: 'E4', beat: 1.0, beats: 3.0, vel: 0.14, hand: 'pad' },
  { note: 'A3', beat: 1.0, beats: 3.0, vel: 0.14, hand: 'pad' },
  { note: 'D4', beat: 1.0, beats: 0.98, vel: 0.78, hand: 'melody' },
  { note: 'C4', beat: 2.0, beats: 0.98, vel: 0.68, hand: 'melody' },
  { note: 'F4', beat: 3.0, beats: 0.98, vel: 0.80, hand: 'melody' },

  // Bar 2: "You... Happy" (C7)
  { note: 'C2', beat: 4.0, beats: 3.0, vel: 0.40, hand: 'left' },
  { note: 'G2', beat: 4.5, beats: 2.5, vel: 0.28, hand: 'left' },
  { note: 'Bb3', beat: 5.0, beats: 2.0, vel: 0.25, hand: 'left' },
  { note: 'G3', beat: 4.0, beats: 3.0, vel: 0.13, hand: 'pad' },
  { note: 'Bb3', beat: 4.0, beats: 3.0, vel: 0.13, hand: 'pad' },
  { note: 'E4', beat: 4.0, beats: 1.95, vel: 0.74, hand: 'melody' },
  { note: 'C4', beat: 6.0, beats: 0.72, vel: 0.56, hand: 'melody' },
  { note: 'C4', beat: 6.75, beats: 0.25, vel: 0.62, hand: 'melody' },

  // Phrase 2: "Birth-day to You" (C7 -> Fmaj7)
  { note: 'C2', beat: 7.0, beats: 3.0, vel: 0.40, hand: 'left' },
  { note: 'Bb3', beat: 7.5, beats: 2.5, vel: 0.26, hand: 'left' },
  { note: 'E4', beat: 8.0, beats: 2.0, vel: 0.24, hand: 'left' },
  { note: 'D4', beat: 7.0, beats: 0.98, vel: 0.76, hand: 'melody' },
  { note: 'C4', beat: 8.0, beats: 0.98, vel: 0.68, hand: 'melody' },
  { note: 'G4', beat: 9.0, beats: 0.98, vel: 0.84, hand: 'melody' },

  { note: 'F2', beat: 10.0, beats: 3.0, vel: 0.44, hand: 'left' },
  { note: 'C3', beat: 10.5, beats: 2.5, vel: 0.30, hand: 'left' },
  { note: 'A3', beat: 11.0, beats: 2.0, vel: 0.28, hand: 'left' },
  { note: 'A3', beat: 10.0, beats: 3.0, vel: 0.14, hand: 'pad' },
  { note: 'C4', beat: 10.0, beats: 3.0, vel: 0.14, hand: 'pad' },
  { note: 'F4', beat: 10.0, beats: 1.95, vel: 0.80, hand: 'melody' },
  { note: 'C4', beat: 12.0, beats: 0.72, vel: 0.60, hand: 'melody' },
  { note: 'C4', beat: 12.75, beats: 0.25, vel: 0.68, hand: 'melody' },

  // Phrase 3: "Happy Birthday Dear Divya Diya"
  { note: 'F2', beat: 13.0, beats: 3.0, vel: 0.45, hand: 'left' },
  { note: 'C3', beat: 13.5, beats: 2.5, vel: 0.30, hand: 'left' },
  { note: 'F3', beat: 14.0, beats: 2.0, vel: 0.28, hand: 'left' },
  { note: 'F3', beat: 13.0, beats: 3.0, vel: 0.15, hand: 'pad' },
  { note: 'A3', beat: 13.0, beats: 3.0, vel: 0.15, hand: 'pad' },
  { note: 'C5', beat: 13.0, beats: 1.0, vel: 0.90, hand: 'melody' },
  { note: 'A4', beat: 14.0, beats: 1.0, vel: 0.82, hand: 'melody' },
  { note: 'F4', beat: 15.0, beats: 1.0, vel: 0.76, hand: 'melody' },

  { note: 'Bb2', beat: 16.0, beats: 3.0, vel: 0.44, hand: 'left' },
  { note: 'F3', beat: 16.5, beats: 2.5, vel: 0.30, hand: 'left' },
  { note: 'D4', beat: 17.0, beats: 2.0, vel: 0.26, hand: 'left' },
  { note: 'D3', beat: 16.0, beats: 3.0, vel: 0.15, hand: 'pad' },
  { note: 'F3', beat: 16.0, beats: 3.0, vel: 0.15, hand: 'pad' },
  { note: 'E4', beat: 16.0, beats: 1.0, vel: 0.76, hand: 'melody' },
  { note: 'D4', beat: 17.0, beats: 1.9, vel: 0.78, hand: 'melody' },

  // Phrase 4: "Happy 23rd Birthday to You!"
  { note: 'Bb4', beat: 19.0, beats: 0.72, vel: 0.78, hand: 'melody' },
  { note: 'Bb4', beat: 19.75, beats: 0.25, vel: 0.84, hand: 'melody' },

  { note: 'C3', beat: 20.0, beats: 2.0, vel: 0.44, hand: 'left' },
  { note: 'A3', beat: 20.5, beats: 1.5, vel: 0.30, hand: 'left' },
  { note: 'F3', beat: 20.0, beats: 2.0, vel: 0.15, hand: 'pad' },
  { note: 'A4', beat: 20.0, beats: 1.0, vel: 0.86, hand: 'melody' },
  { note: 'F4', beat: 21.0, beats: 1.0, vel: 0.80, hand: 'melody' },

  { note: 'C2', beat: 22.0, beats: 1.0, vel: 0.40, hand: 'left' },
  { note: 'G2', beat: 22.5, beats: 1.0, vel: 0.32, hand: 'left' },
  { note: 'G4', beat: 22.0, beats: 1.0, vel: 0.82, hand: 'melody' },

  // Lush Final Fmaj9 Resolution
  { note: 'F2', beat: 23.0, beats: 4.5, vel: 0.46, hand: 'left' },
  { note: 'C3', beat: 23.25, beats: 4.2, vel: 0.32, hand: 'left' },
  { note: 'G3', beat: 23.5, beats: 4.0, vel: 0.26, hand: 'left' },
  { note: 'A3', beat: 23.75, beats: 3.8, vel: 0.26, hand: 'left' },
  { note: 'E4', beat: 24.0, beats: 3.5, vel: 0.22, hand: 'pad' },
  { note: 'F4', beat: 23.0, beats: 4.2, vel: 0.88, hand: 'melody' },
  { note: 'A4', beat: 24.2, beats: 3.0, vel: 0.38, hand: 'melody' },
  { note: 'C5', beat: 24.6, beats: 2.6, vel: 0.34, hand: 'melody' },
  { note: 'E5', beat: 25.0, beats: 2.2, vel: 0.28, hand: 'melody' },
];

const SONG_BEATS = 28.0;
const SONG_DURATION = SONG_BEATS * BEAT;

function getLyricIndex(elapsed: number): number {
  const beat = elapsed / BEAT;
  if (beat < 6.0) return 0;
  if (beat < 12.0) return 1;
  if (beat < 19.0) return 2;
  return 3;
}

class BirthdayAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private songBuffer: AudioBuffer | null = null;
  private songSource: AudioBufferSourceNode | null = null;
  private songStartTime = 0;
  private songPausedAt = 0;
  private isSongPlaying = false;
  private renderPromise: Promise<AudioBuffer | null> | null = null;
  private progressRafId: number | null = null;
  private progressCallbacks = new Set<(p: SongTrackProgress) => void>();

  private isMuted = false;
  private volume = 0.82;

  // Microphone blow detector state
  private micStream: MediaStream | null = null;
  private micSource: MediaStreamAudioSourceNode | null = null;
  private micAnalyser: AnalyserNode | null = null;
  private micFreqData: Uint8Array<ArrayBuffer> | null = null;
  private ambientFloor = 0.04;
  private floorSamples = 0;
  private smoothedMicEnergy = 0;
  public micSensitivity = 1.25;

  public async ensureUnlocked(): Promise<AudioContext> {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : this.volume;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
    return this.ctx;
  }

  /**
   * Renders the entire acoustic piano & warm strings arrangement once in an
   * OfflineAudioContext for 100% sample-accurate, zero-jitter playback.
   */
  private async ensureSongRendered(): Promise<AudioBuffer | null> {
    if (this.songBuffer) return this.songBuffer;
    if (this.renderPromise) return this.renderPromise;

    this.renderPromise = (async () => {
      const sampleRate = 44100;
      const totalSamples = Math.ceil((SONG_DURATION + 2.5) * sampleRate);
      const offline = new OfflineAudioContext(2, totalSamples, sampleRate);

      // Warm compressor + master bus
      const comp = offline.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 18;
      comp.ratio.value = 3;
      comp.connect(offline.destination);

      // Smooth stereo convolution hall reverb
      const reverb = offline.createConvolver();
      const revLen = Math.floor(sampleRate * 2.2);
      const revBuf = offline.createBuffer(2, revLen, sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = revBuf.getChannelData(ch);
        for (let i = 0; i < revLen; i++) {
          const env = Math.pow(1 - i / revLen, 2.7);
          d[i] = (Math.random() * 2 - 1) * env;
        }
      }
      reverb.buffer = revBuf;

      const wetGain = offline.createGain();
      wetGain.gain.value = 0.28;
      reverb.connect(wetGain);
      wetGain.connect(comp);

      const dryGain = offline.createGain();
      dryGain.gain.value = 0.85;
      dryGain.connect(comp);

      // Synthesize every piano note & warm string pad
      for (const ev of ARRANGEMENT) {
        const freq = NOTE_FREQ[ev.note];
        if (!freq) continue;
        const start = ev.beat * BEAT + 0.15;
        const dur = ev.beats * BEAT;

        if (ev.hand === 'pad') {
          // Warm bowed string pad (soft attack, gentle vibrato-like detune)
          const o1 = offline.createOscillator();
          const o2 = offline.createOscillator();
          o1.type = 'sine';
          o2.type = 'triangle';
          o1.frequency.setValueAtTime(freq, start);
          o2.frequency.setValueAtTime(freq * 1.0025, start);

          const lp = offline.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.setValueAtTime(780, start);

          const g = offline.createGain();
          g.gain.setValueAtTime(0.0001, start);
          g.gain.linearRampToValueAtTime(ev.vel * 0.22, start + 0.38);
          g.gain.setValueAtTime(ev.vel * 0.20, start + dur * 0.72);
          g.gain.exponentialRampToValueAtTime(0.0001, start + dur + 0.8);

          o1.connect(lp);
          o2.connect(lp);
          lp.connect(g);
          g.connect(reverb);
          g.connect(dryGain);
          o1.start(start);
          o2.start(start);
          o1.stop(start + dur + 0.85);
          o2.stop(start + dur + 0.85);
        } else {
          // Rich Acoustic Grand Piano approximation (fundamental + natural harmonics)
          const harmonics = ev.hand === 'melody' ? [1, 2, 3, 4] : [1, 2, 3];
          const amps = ev.hand === 'melody' ? [1.0, 0.38, 0.14, 0.05] : [1.0, 0.28, 0.09];

          const noteGain = offline.createGain();
          const filter = offline.createBiquadFilter();
          filter.type = 'lowpass';
          const brightFreq = ev.hand === 'melody' ? Math.min(3400, freq * 6.5) : Math.min(1200, freq * 4.5);
          filter.frequency.setValueAtTime(brightFreq, start);
          filter.frequency.exponentialRampToValueAtTime(Math.max(260, freq * 1.5), start + dur + 0.6);

          noteGain.gain.setValueAtTime(0.0001, start);
          noteGain.gain.linearRampToValueAtTime(ev.vel * 0.26, start + 0.012);
          noteGain.gain.exponentialRampToValueAtTime(ev.vel * 0.11, start + Math.min(0.45, dur * 0.55));
          noteGain.gain.exponentialRampToValueAtTime(0.0001, start + dur + 1.15);

          harmonics.forEach((h, i) => {
            const osc = offline.createOscillator();
            osc.type = i === 0 ? 'triangle' : 'sine';
            // Tiny realistic piano string inharmonicity
            osc.frequency.setValueAtTime(freq * h * (1 + (h - 1) * 0.00045), start);
            const hGain = offline.createGain();
            hGain.gain.value = amps[i];
            osc.connect(hGain);
            hGain.connect(filter);
            osc.start(start);
            osc.stop(start + dur + 1.2);
          });

          filter.connect(noteGain);
          noteGain.connect(dryGain);
          noteGain.connect(reverb);
        }
      }

      this.songBuffer = await offline.startRendering();
      return this.songBuffer;
    })();

    try {
      return await this.renderPromise;
    } finally {
      this.renderPromise = null;
    }
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : this.volume, this.ctx.currentTime, 0.05);
    }
  }

  public subscribeProgress(cb: (p: SongTrackProgress) => void): () => void {
    this.progressCallbacks.add(cb);
    return () => {
      this.progressCallbacks.delete(cb);
    };
  }

  private emitProgress(elapsed: number): void {
    const payload: SongTrackProgress = {
      isPlaying: this.isSongPlaying,
      elapsed,
      duration: SONG_DURATION,
      lyricIndex: getLyricIndex(elapsed),
    };
    this.progressCallbacks.forEach((cb) => cb(payload));
  }

  public async startBirthdaySong(loop = true): Promise<void> {
    const ctx = await this.ensureUnlocked();
    const buf = await this.ensureSongRendered();
    if (!buf || !this.masterGain) return;

    const resumeOffset = this.songPausedAt % SONG_DURATION;
    this.teardownSongSource();
    const source = ctx.createBufferSource();
    source.buffer = buf;
    source.loop = loop;
    source.loopStart = 0;
    source.loopEnd = SONG_DURATION + 0.8;
    source.connect(this.masterGain);
    source.start(0, resumeOffset);

    this.songSource = source;
    this.songStartTime = ctx.currentTime - resumeOffset;
    this.isSongPlaying = true;

    const tick = () => {
      if (!this.isSongPlaying || !this.ctx) return;
      const elapsed = Math.max(0, (this.ctx.currentTime - this.songStartTime) % (SONG_DURATION + 0.8));
      this.emitProgress(elapsed);
      this.progressRafId = requestAnimationFrame(tick);
    };
    this.progressRafId = requestAnimationFrame(tick);
  }

  private teardownSongSource(): void {
    if (this.songSource) {
      try {
        this.songSource.stop();
        this.songSource.disconnect();
      } catch {
        // already stopped
      }
      this.songSource = null;
    }
    this.isSongPlaying = false;
    if (this.progressRafId !== null) {
      cancelAnimationFrame(this.progressRafId);
      this.progressRafId = null;
    }
  }

  public pauseBirthdaySong(): void {
    if (!this.isSongPlaying || !this.ctx) return;
    const elapsed = Math.max(
      0,
      (this.ctx.currentTime - this.songStartTime) % (SONG_DURATION + 0.8)
    );
    this.songPausedAt = elapsed < SONG_DURATION ? elapsed : 0;
    this.teardownSongSource();
    this.emitProgress(this.songPausedAt);
  }

  public stopBirthdaySong(): void {
    this.teardownSongSource();
    this.songPausedAt = 0;
    this.emitProgress(0);
  }

  public async playBlowExtinguishFx(): Promise<void> {
    const ctx = await this.ensureUnlocked();
    if (!this.masterGain) return;

    // Gentle warm soft harp chord resolving into the song
    const now = ctx.currentTime;
    const notes = ['F3', 'A3', 'C4', 'F4', 'A4'];
    notes.forEach((n, i) => {
      const f = NOTE_FREQ[n];
      if (!f) return;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.065);
      g.gain.setValueAtTime(0.0001, now + i * 0.065);
      g.gain.linearRampToValueAtTime(0.08, now + i * 0.065 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.065 + 1.2);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now + i * 0.065);
      osc.stop(now + i * 0.065 + 1.25);
    });
  }

  /**
   * Microphone breath/blow analyzer
   */
  public async startMicrophone(): Promise<{ ok: boolean; error?: string }> {
    try {
      const ctx = await this.ensureUnlocked();
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      this.stopMicrophone();
      this.micStream = stream;
      this.micSource = ctx.createMediaStreamSource(stream);
      this.micAnalyser = ctx.createAnalyser();
      this.micAnalyser.fftSize = 1024;
      this.micAnalyser.smoothingTimeConstant = 0.65;
      this.micSource.connect(this.micAnalyser);
      this.micFreqData = new Uint8Array(this.micAnalyser.frequencyBinCount);
      this.ambientFloor = 0.04;
      this.floorSamples = 0;
      this.smoothedMicEnergy = 0;
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Microphone unavailable',
      };
    }
  }

  public stopMicrophone(): void {
    if (this.micSource) {
      try {
        this.micSource.disconnect();
      } catch {
        // ignore
      }
      this.micSource = null;
    }
    if (this.micStream) {
      this.micStream.getTracks().forEach((t) => t.stop());
      this.micStream = null;
    }
    this.micAnalyser = null;
    this.micFreqData = null;
    this.smoothedMicEnergy = 0;
  }

  public sampleBlowEnergy(): number {
    if (!this.micAnalyser || !this.micFreqData || !this.ctx) return 0;

    this.micAnalyser.getByteFrequencyData(this.micFreqData);
    const binHz = this.ctx.sampleRate / this.micAnalyser.fftSize;

    const lowEndBin = Math.max(2, Math.floor(420 / binHz));
    const midEndBin = Math.max(lowEndBin + 1, Math.floor(1400 / binHz));

    let lowSum = 0;
    for (let i = 1; i <= lowEndBin; i++) lowSum += this.micFreqData[i];
    const lowAvg = lowSum / (lowEndBin * 255);

    let midSum = 0;
    for (let i = lowEndBin + 1; i <= midEndBin; i++) midSum += this.micFreqData[i];
    const midAvg = midSum / (Math.max(1, midEndBin - lowEndBin) * 255);

    const combinedRaw = lowAvg * 0.75 + midAvg * 0.25;
    if (this.floorSamples < 22) {
      this.ambientFloor = this.ambientFloor * 0.8 + combinedRaw * 0.2;
      this.floorSamples++;
    } else if (combinedRaw < this.ambientFloor * 1.15) {
      this.ambientFloor = this.ambientFloor * 0.992 + combinedRaw * 0.008;
    }

    const aboveFloor = Math.max(0, combinedRaw - (this.ambientFloor + 0.032));
    const target = Math.min(1, aboveFloor * 4.6 * this.micSensitivity);
    this.smoothedMicEnergy += (target - this.smoothedMicEnergy) * (target > this.smoothedMicEnergy ? 0.28 : 0.12);
    return this.smoothedMicEnergy;
  }
}

export const birthdayAudio = new BirthdayAudioEngine();
