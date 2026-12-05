// Web Audio API sound synthesizer for cricket events (no external MP3 dependencies)

class CricketSoundSystem {
  private ctx: AudioContext | null = null;
  private soundEnabled: boolean = true;

  constructor() {
    // Lazy initialized on first user interaction
  }

  private initContext() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setSoundEnabled(enabled: boolean) {
    this.soundEnabled = enabled;
  }

  public isEnabled() {
    return this.soundEnabled;
  }

  // Crisp cricket bat crack sound
  public playBatHit() {
    if (!this.soundEnabled) return;
    try {
      this.initContext();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(480, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(80, this.ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.4, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.08);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.08);
    } catch {
      // Audio safety fallback
    }
  }

  // Four boundary fanfare chime
  public playFourFanfare() {
    if (!this.soundEnabled) return;
    try {
      this.initContext();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      notes.forEach((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();

        osc.type = 'sine';
        osc.frequency.value = freq;

        gain.gain.setValueAtTime(0.2, now + idx * 0.07);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.2);

        osc.connect(gain);
        gain.connect(this.ctx!.destination);

        osc.start(now + idx * 0.07);
        osc.stop(now + idx * 0.07 + 0.25);
      });
    } catch {
      // Audio safety fallback
    }
  }

  // Massive Sixer celebration whistle/synth
  public playSixCelebration() {
    if (!this.soundEnabled) return;
    try {
      this.initContext();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      // Rising power synth
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.35);

      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.45);
    } catch {
      // Audio safety fallback
    }
  }

  // Wicket dismissal buzzer
  public playWicketAlert() {
    if (!this.soundEnabled) return;
    try {
      this.initContext();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.linearRampToValueAtTime(140, now + 0.25);

      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.3);
    } catch {
      // Audio safety fallback
    }
  }

  // Distinct Smart Notification alert tone + vibration for all 14 Cricket Master push events
  public playSmartAlertSound(alertType: string) {
    if (!this.soundEnabled) return;
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        const pattern =
          alertType === 'wicket' || alertType === 'hat_trick'
            ? [280, 90, 280, 90, 420]
            : alertType === 'super_over' || alertType === 'hundred' || alertType === 'match_winner'
              ? [180, 70, 180, 70, 320]
              : [200, 80, 220];
        navigator.vibrate(pattern);
      }
      this.initContext();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const notesMap: Record<string, number[]> = {
        wicket: [660, 520, 440, 880],
        hat_trick: [587.33, 783.99, 987.77, 1318.51],
        four: [523.25, 659.25, 783.99],
        fifty: [523.25, 659.25, 783.99, 1046.5],
        hundred: [523.25, 659.25, 783.99, 1046.5, 1318.51],
        toss: [587.33, 783.99, 1046.5],
        match_start: [523.25, 659.25, 783.99, 1046.5],
        innings_end: [659.25, 587.33, 523.25],
        rain: [440, 392, 349.23],
        match_resumed: [440, 554.37, 659.25, 880],
        super_over: [659.25, 783.99, 987.77, 1174.66],
        match_end: [783.99, 659.25, 523.25],
        match_winner: [523.25, 659.25, 783.99, 1046.5, 1174.66],
        man_of_the_match: [587.33, 739.99, 880, 1174.66]
      };
      const notes = notesMap[alertType] || notesMap.match_start;
      const isSharp = alertType === 'wicket' || alertType === 'hat_trick';

      notes.forEach((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.type = isSharp ? 'triangle' : 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.2, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.24);
        osc.connect(gain);
        gain.connect(this.ctx!.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.26);
      });
    } catch {
      // Audio safety fallback
    }
  }
}

export const cricketAudio = new CricketSoundSystem();
