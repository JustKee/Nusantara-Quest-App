import { InstrumentVoiceId } from '../types';

/**
 * Web Audio API Slendro/Pelog synthesizer for game SFX,
 * soft ambient gamelan background loop, Tebak Suara instrument demos,
 * and playable virtual Angklung / Kolintang / Gamelan notes (zero external audio files).
 */

let audioCtx: AudioContext | null = null;
let bgLoopTimer: number | null = null;
let bgStep = 0;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextCtor) return null;
    audioCtx = new AudioContextCtor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  startOffset = 0,
  volume = 0.08,
  type: OscillatorType = 'triangle'
) {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.014);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.03);
}

/** Metallic bronze bell overtone for gentle gamelan playback */
function playGamelanNote(freq: number, duration: number, startOffset = 0, volume = 0.024) {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime + startOffset;
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const osc3 = ctx.createOscillator();
  const gain = ctx.createGain();

  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(freq, now);

  // Subtle Javanese ombak shimmering detune
  osc2.type = 'triangle';
  osc2.frequency.setValueAtTime(freq * 1.007, now);

  // Faint metallic harmonic
  osc3.type = 'sine';
  osc3.frequency.setValueAtTime(freq * 2.41, now);
  const g3 = ctx.createGain();
  g3.gain.setValueAtTime(0.18, now);
  g3.gain.exponentialRampToValueAtTime(0.001, now + duration * 0.45);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc1.connect(gain);
  osc2.connect(gain);
  osc3.connect(g3);
  g3.connect(gain);
  gain.connect(ctx.destination);

  osc1.start(now);
  osc2.start(now);
  osc3.start(now);
  osc1.stop(now + duration + 0.05);
  osc2.stop(now + duration + 0.05);
  osc3.stop(now + duration + 0.05);
}

/** Playable single note for Virtual Instrument mini-game */
export function playVirtualNote(
  instrument: 'angklung' | 'kolintang' | 'gamelan',
  freq: number
) {
  const ctx = getContext();
  if (!ctx) return;

  if (instrument === 'gamelan') {
    playGamelanNote(freq, 1.3, 0, 0.11);
    return;
  }

  if (instrument === 'kolintang') {
    // Crisp hollow wooden xylophone bar strike
    playTone(freq, 0.34, 0, 0.14, 'sine');
    playTone(freq * 3.0, 0.07, 0, 0.035, 'triangle');
    return;
  }

  // Angklung: rapid hollow bamboo tremolo in paired octaves
  const pulses = 7;
  for (let i = 0; i < pulses; i++) {
    const offset = i * 0.048;
    const amp = 0.075 * (1 - i * 0.08);
    playTone(freq, 0.07, offset, amp, 'triangle');
    playTone(freq * 2, 0.055, offset + 0.008, amp * 0.45, 'sine');
  }
}

/** Distinct acoustic phrase synthesis for "Tebak Suara" questions */
export function playInstrumentSample(voice: InstrumentVoiceId) {
  const ctx = getContext();
  if (!ctx) return;

  switch (voice) {
    case 'gamelan':
      playGamelanNote(110, 2.2, 0, 0.14);
      playGamelanNote(220, 1.8, 0.02, 0.08);
      playGamelanNote(329.63, 1.2, 0.75, 0.07);
      playGamelanNote(293.66, 1.2, 1.25, 0.07);
      break;
    case 'angklung': {
      const notes = [392.0, 440.0, 523.25];
      notes.forEach((f, nIdx) => {
        const base = nIdx * 0.42;
        for (let i = 0; i < 6; i++) {
          playTone(f, 0.065, base + i * 0.05, 0.075, 'triangle');
          playTone(f * 2, 0.05, base + i * 0.05 + 0.008, 0.035, 'sine');
        }
      });
      break;
    }
    case 'tifa': {
      // Rhythmic single-headed drum pattern with pitch drop envelope
      const beats = [0, 0.24, 0.42, 0.72, 0.96, 1.14, 1.32];
      beats.forEach((offset, idx) => {
        const now = ctx.currentTime + offset;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        const high = idx % 3 === 1 ? 195 : 145;
        osc.frequency.setValueAtTime(high, now);
        osc.frequency.exponentialRampToValueAtTime(68, now + 0.13);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.18, now + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.22);
      });
      break;
    }
    case 'saluang': {
      // Breathy continuous bamboo flute phrase with subtle vibrato
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.linearRampToValueAtTime(587.33, now + 0.45);
      osc.frequency.linearRampToValueAtTime(659.25, now + 0.95);
      osc.frequency.linearRampToValueAtTime(523.25, now + 1.45);

      lfo.frequency.setValueAtTime(5.2, now);
      lfoGain.gain.setValueAtTime(6, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.09, now + 0.18);
      gain.gain.setValueAtTime(0.085, now + 1.45);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.9);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      lfo.start(now);
      osc.stop(now + 1.95);
      lfo.stop(now + 1.95);
      break;
    }
    case 'kolintang': {
      const phrase = [392.0, 440.0, 523.25, 587.33, 659.25, 523.25];
      phrase.forEach((f, i) => {
        const off = i * 0.18;
        playTone(f, 0.28, off, 0.12, 'sine');
        playTone(f * 3, 0.055, off, 0.03, 'triangle');
      });
      break;
    }
    case 'sape': {
      const notes = [293.66, 349.23, 440.0, 523.25, 440.0];
      notes.forEach((f, i) => {
        playTone(f, 0.65, i * 0.26, 0.09, 'triangle');
      });
      break;
    }
  }
}

const SLENDRO_PATTERN: Array<number | null> = [
  261.63, 293.66, 349.23, 293.66, 392.0, 349.23, 293.66, null,
  392.0, 440.0, 392.0, 349.23, 293.66, 261.63, 220.0, null,
];

export function startGamelanLoop() {
  if (bgLoopTimer !== null) return;
  const ctx = getContext();
  if (!ctx) return;

  const tick = () => {
    const note = SLENDRO_PATTERN[bgStep % SLENDRO_PATTERN.length];
    if (note) {
      playGamelanNote(note, 1.35, 0, 0.017);
    }
    if (bgStep % 16 === 0) {
      playGamelanNote(130.81, 2.8, 0, 0.02);
    } else if (bgStep % 16 === 8) {
      playGamelanNote(196.0, 2.0, 0, 0.014);
    }
    bgStep = (bgStep + 1) % 16;
  };

  tick();
  bgLoopTimer = window.setInterval(tick, 680);
}

export function stopGamelanLoop() {
  if (bgLoopTimer !== null) {
    window.clearInterval(bgLoopTimer);
    bgLoopTimer = null;
  }
}

export function playCorrectSound(enabled: boolean, streak = 1) {
  if (!enabled) return;
  const pitchBoost = Math.min(streak - 1, 5) * 18;
  playTone(523.25 + pitchBoost, 0.24, 0, 0.08, 'triangle');
  playTone(659.25 + pitchBoost, 0.32, 0.07, 0.07, 'sine');
}

export function playWrongSound(enabled: boolean) {
  if (!enabled) return;
  playTone(233.08, 0.22, 0, 0.08, 'sawtooth');
  playTone(185.0, 0.35, 0.1, 0.07, 'triangle');
}

export function playTickSound(enabled: boolean) {
  if (!enabled) return;
  playTone(784, 0.06, 0, 0.03, 'sine');
}

export function playTapSound(enabled: boolean) {
  if (!enabled) return;
  playTone(440, 0.07, 0, 0.035, 'sine');
}

export function playPowerUpSound(enabled: boolean) {
  if (!enabled) return;
  playTone(587.33, 0.16, 0, 0.06, 'sine');
  playTone(880.0, 0.24, 0.06, 0.07, 'triangle');
}

export function playBadgeSound(enabled: boolean) {
  if (!enabled) return;
  playTone(523.25, 0.25, 0, 0.07, 'triangle');
  playTone(587.33, 0.25, 0.08, 0.07, 'triangle');
  playTone(783.99, 0.28, 0.16, 0.08, 'triangle');
  playTone(1046.5, 0.55, 0.25, 0.09, 'sine');
}

export function playLevelUpSound(enabled: boolean) {
  if (!enabled) return;
  playTone(392.0, 0.22, 0, 0.07, 'triangle');
  playTone(523.25, 0.22, 0.09, 0.07, 'triangle');
  playTone(659.25, 0.25, 0.18, 0.08, 'triangle');
  playTone(783.99, 0.3, 0.27, 0.08, 'triangle');
  playTone(1046.5, 0.65, 0.36, 0.1, 'sine');
}
