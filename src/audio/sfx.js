import { isSoundEnabled } from '../state/progress.js';

/**
 * Web Audio API synthesizer for clean, zero-dependency game sound effects.
 */
let audioCtx = null;

function getCtx() {
  if (!isSoundEnabled()) return null;
  if (!audioCtx && typeof window !== 'undefined') {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq, duration = 0.14, type = 'sine', volume = 0.11, delay = 0) {
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playClick() {
  playTone(540, 0.055, 'triangle', 0.06);
}

export function playSnap() {
  playTone(760, 0.045, 'sine', 0.045);
}

export function playCorrect(combo = 1) {
  const base = Math.min(combo, 6) * 28;
  playTone(523.25 + base, 0.14, 'triangle', 0.11, 0);
  playTone(659.25 + base, 0.16, 'triangle', 0.11, 0.07);
  playTone(783.99 + base, 0.22, 'sine', 0.1, 0.14);
}

export function playWrong() {
  playTone(230, 0.16, 'sawtooth', 0.07, 0);
  playTone(175, 0.22, 'sawtooth', 0.07, 0.1);
}

export function playVictory() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, idx) => {
    playTone(n, 0.25, 'triangle', 0.12, idx * 0.09);
  });
}

export function playGameOver() {
  const notes = [392, 349.23, 311.13, 261.63];
  notes.forEach((n, idx) => {
    playTone(n, 0.22, 'triangle', 0.09, idx * 0.11);
  });
}
