/* ==========================================================================
   Web Audio Ceremonial Sound Engine
   - Physical-modeled Bronze Bianzhong (編鐘) synthesis (inharmonic partials)
   - In-place Yayue 13-Tone (雅樂十三音) ceremonial sequencer
   - Official Li-Ho MP3 voice sample + Multilingual SpeechSynthesis narration
   ========================================================================== */

import { BIANZHONG_BELLS } from './temple-data.js';

let audioCtx = null;

function getCtx() {
  if (!audioCtx) {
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

/**
 * Play authentic bronze bell resonance with metallic partials & gentle decay
 */
export function playBronzeBell(freq = 392.0, duration = 2.4, volume = 0.28) {
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, now);
  master.gain.exponentialRampToValueAtTime(volume, now + 0.012);
  master.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  master.connect(ctx.destination);

  // Bronze bell harmonic ratios (fundamental + minor-third-ish metallic shimmer)
  const partials = [
    { ratio: 1.0, amp: 1.0, decay: duration },
    { ratio: 2.01, amp: 0.48, decay: duration * 0.72 },
    { ratio: 2.756, amp: 0.24, decay: duration * 0.5 },
    { ratio: 4.07, amp: 0.12, decay: duration * 0.32 },
  ];

  for (const p of partials) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * p.ratio, now);
    g.gain.setValueAtTime(p.amp, now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + p.decay);
    osc.connect(g);
    g.connect(master);
    osc.start(now);
    osc.stop(now + p.decay + 0.05);
  }
}

export function playWoodenYuStrike() {
  // Subtle ceremonial wooden percussive click (inspired by ancient instrument 敔)
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(620, now);
  osc.frequency.exponentialRampToValueAtTime(210, now + 0.09);
  gain.gain.setValueAtTime(0.18, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.12);
}

export function playBellSequence(indices, stepMs = 460, onStep = null, onDone = null) {
  const timers = [];
  indices.forEach((bellIdx, i) => {
    const timer = setTimeout(() => {
      const bell = BIANZHONG_BELLS[bellIdx];
      if (bell) {
        playBronzeBell(bell.freq, 2.0, 0.25);
        if (onStep) onStep(bellIdx, i);
      }
      if (i === indices.length - 1 && onDone) {
        setTimeout(onDone, stepMs);
      }
    }, i * stepMs);
    timers.push(timer);
  });
  return () => timers.forEach(clearTimeout);
}

/**
 * In-Place Yayue 13-Tone Ceremonial Player (for Track 1 Map Drawer)
 */
class YayuePlayer {
  constructor() {
    this.isPlaying = false;
    this.duration = 96; // 01:36 ceremonial suite loop
    this.currentTime = 0;
    this.tickTimer = null;
    this.noteTimer = null;
    this.stepIndex = 0;
    this.onUpdate = null;
    this.notes = [261.63, 293.66, 329.63, 392.0, 440.0, 392.0, 329.63, 293.66, 523.25, 440.0, 392.0, 329.63];
  }

  start(onUpdate) {
    this.onUpdate = onUpdate || this.onUpdate;
    if (this.isPlaying) return;
    this.isPlaying = true;
    this._triggerNote();

    this.noteTimer = setInterval(() => {
      this._triggerNote();
    }, 1150);

    this.tickTimer = setInterval(() => {
      this.currentTime += 0.25;
      if (this.currentTime >= this.duration) {
        this.currentTime = 0;
      }
      if (this.onUpdate) this.onUpdate(this.getStatus());
    }, 250);

    if (this.onUpdate) this.onUpdate(this.getStatus());
  }

  _triggerNote() {
    const freq = this.notes[this.stepIndex % this.notes.length];
    playBronzeBell(freq, 2.6, 0.16);
    if (this.stepIndex % 4 === 0) {
      setTimeout(() => playWoodenYuStrike(), 320);
    }
    this.stepIndex += 1;
  }

  pause() {
    this.isPlaying = false;
    clearInterval(this.tickTimer);
    clearInterval(this.noteTimer);
    if (this.onUpdate) this.onUpdate(this.getStatus());
  }

  toggle(onUpdate) {
    if (this.isPlaying) this.pause();
    else this.start(onUpdate);
  }

  stop() {
    this.pause();
    this.currentTime = 0;
  }

  getStatus() {
    return {
      isPlaying: this.isPlaying,
      currentTime: this.currentTime,
      duration: this.duration,
      percent: Math.min(100, (this.currentTime / this.duration) * 100),
    };
  }
}

export const yayuePlayer = new YayuePlayer();

let sampleAudio = null;

export function playLihoVoiceSample() {
  try {
    if (!sampleAudio) {
      sampleAudio = new Audio('./assets/audio/liho-voice-sample.mp3');
      sampleAudio.volume = 0.75;
    }
    sampleAudio.currentTime = 0;
    sampleAudio.play().catch(() => {});
  } catch {
    // Ignore autoplay restriction before user gesture
  }
}

export function speakNarration(text, lang = 'zh-TW') {
  if (!('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const map = { 'zh-TW': 'zh-TW', en: 'en-US', ja: 'ja-JP', ko: 'ko-KR' };
    utter.lang = map[lang] || 'zh-TW';
    utter.rate = 0.96;
    window.speechSynthesis.speak(utter);
  } catch {
    // Safe fallback if browser blocks speech synthesis
  }
}

export function stopNarration() {
  if ('speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}
