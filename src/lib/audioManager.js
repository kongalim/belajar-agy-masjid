/**
 * Audio Manager for Mosque Tarhim, Pre-Adhan Sholawat, and Web Audio Synthesizer Fallback
 */

class TarhimAudioPlayer {
  constructor() {
    this.audio = null;
    this.audioCtx = null;
    this.isPlaying = false;
    this.currentTrack = null;
    this.volume = 0.8;
    this.listeners = new Set();
    this.synthOscillators = [];
  }

  init() {
    if (!this.audio && typeof window !== 'undefined') {
      this.audio = new Audio();
      this.audio.crossOrigin = 'anonymous';

      this.audio.addEventListener('play', () => this.notify('play'));
      this.audio.addEventListener('pause', () => this.notify('pause'));
      this.audio.addEventListener('ended', () => {
        this.isPlaying = false;
        this.notify('ended');
      });
      this.audio.addEventListener('timeupdate', () => this.notify('timeupdate'));
      this.audio.addEventListener('error', (e) => {
        console.warn('Audio URL failed or blocked, falling back to Web Audio Synthesizer', e);
        this.playSynthesizedTarhim();
      });
    }
  }

  subscribe(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  notify(event) {
    this.listeners.forEach((cb) => cb(event, this.getState()));
  }

  getState() {
    return {
      isPlaying: this.isPlaying,
      currentTime: this.audio ? this.audio.currentTime : 0,
      duration: this.audio ? this.audio.duration || 0 : 0,
      currentTrack: this.currentTrack,
      volume: this.volume
    };
  }

  setVolume(vol) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.audio) {
      this.audio.volume = this.volume;
    }
    this.notify('volumechange');
  }

  playTrack(track) {
    this.init();
    this.stopSynth();
    this.currentTrack = track;

    if (track.url) {
      this.audio.src = track.url;
      this.audio.volume = this.volume;
      this.audio
        .play()
        .then(() => {
          this.isPlaying = true;
          this.notify('play');
        })
        .catch((err) => {
          console.warn('HTML5 Audio play failed (policy/network), switching to Audio Synth:', err);
          this.playSynthesizedTarhim();
        });
    } else {
      this.playSynthesizedTarhim();
    }
  }

  pause() {
    if (this.audio && this.isPlaying) {
      this.audio.pause();
    }
    this.stopSynth();
    this.isPlaying = false;
    this.notify('pause');
  }

  togglePlay(track) {
    if (this.isPlaying) {
      this.pause();
    } else if (track) {
      this.playTrack(track);
    } else if (this.currentTrack) {
      this.playTrack(this.currentTrack);
    }
  }

  seek(seconds) {
    if (this.audio && this.audio.duration) {
      this.audio.currentTime = seconds;
      this.notify('timeupdate');
    }
  }

  /**
   * Web Audio API Synthesizer - Generates a peaceful, melodic Sholawat & Tarhim tone sequence (Maqam Hijaz / Bayati feel)
   */
  playSynthesizedTarhim() {
    try {
      this.stopSynth();
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;

      this.audioCtx = new AudioContext();
      this.isPlaying = true;
      this.notify('play');

      // Notes in Hijaz / Bayati scale frequencies (Hz): D4, Eb4, F#4, G4, A4, Bb4, C5, D5
      const hijazNotes = [293.66, 311.13, 369.99, 392.0, 440.0, 466.16, 523.25, 587.33];
      const melodyPattern = [0, 1, 2, 3, 4, 3, 2, 1, 0, 2, 4, 5, 4, 2, 1, 0];

      let noteIndex = 0;
      const playNextNote = () => {
        if (!this.isPlaying || !this.audioCtx) return;

        const freq = hijazNotes[melodyPattern[noteIndex % melodyPattern.length]];
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, this.audioCtx.currentTime);

        // Smooth envelope for soft flute/oud sound
        gain.gain.setValueAtTime(0, this.audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0.25 * this.volume, this.audioCtx.currentTime + 0.3);
        gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + 1.6);

        osc.connect(gain);
        gain.connect(this.audioCtx.destination);

        osc.start();
        osc.stop(this.audioCtx.currentTime + 1.7);
        this.synthOscillators.push(osc);

        noteIndex++;
        if (this.isPlaying) {
          setTimeout(playNextNote, 1400);
        }
      };

      playNextNote();
    } catch (e) {
      console.error('Failed to run Web Audio Synthesizer:', e);
    }
  }

  stopSynth() {
    if (this.synthOscillators.length) {
      this.synthOscillators.forEach((osc) => {
        try {
          osc.stop();
        } catch (e) {}
      });
      this.synthOscillators = [];
    }
    if (this.audioCtx) {
      try {
        this.audioCtx.close();
      } catch (e) {}
      this.audioCtx = null;
    }
  }
}

export const tarhimPlayer = new TarhimAudioPlayer();
