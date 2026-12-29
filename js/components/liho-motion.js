/* ==========================================================================
   Unified Li-Ho Transparent OLED Motion Player (v9.0)
   - Plays all 11 #000000 Transparent-OLED-mastered Li-Ho action MP4s
   - Zero white flash via instant pure-black poster PNGs
   - Smart Audio Ducking: plays crisp original SFX (stamp thuds, chimes, O/X)
     when Li-Ho voice narration is quiet; auto-mutes video SFX while narrating
   - Zero-flicker in-place clip switching for AI thinking -> eureka states
   ========================================================================== */

import { lihoVoice } from '../core/liho-voice.js';

export const LIHO_CLIPS = {
  welcome:       { src: './assets/liho/motion/welcome.mp4?v=95',       poster: './assets/liho/motion/welcome.png?v=95',       alt: '禮虎歡迎參觀動態' },
  wave:          { src: './assets/liho/motion/wave.mp4?v=95',          poster: './assets/liho/motion/wave.png?v=95',          alt: '禮虎揮手動態' },
  greet:         { src: './assets/liho/motion/greet.mp4?v=95',         poster: './assets/liho/motion/greet.png?v=95',         alt: '禮虎親切導引動態' },
  hug:           { src: './assets/liho/motion/hug.mp4?v=95',           poster: './assets/liho/motion/hug.png?v=95',           alt: '禮虎溫暖擁抱動態' },
  eureka:        { src: './assets/liho/motion/eureka.mp4?v=95',        poster: './assets/liho/motion/eureka.png?v=95',        alt: '禮虎靈光一現動態' },
  read_analects: { src: './assets/liho/motion/read_analects.mp4?v=95', poster: './assets/liho/motion/read_analects.png?v=95', alt: '禮虎研讀論語動態' },
  correct:       { src: './assets/liho/motion/correct.mp4?v=95',       poster: './assets/liho/motion/correct.png?v=95',       alt: '禮虎舉圈答對動態' },
  wrong:         { src: './assets/liho/motion/wrong.mp4?v=95',         poster: './assets/liho/motion/wrong.png?v=95',         alt: '禮虎舉叉鼓勵動態' },
  seal_zhili:       { src: './assets/liho/motion/seal_zhili.mp4?v=95',        poster: './assets/liho/motion/seal_zhili.png?v=95',        alt: '禮虎頒發知禮印章動態' },
  seal_shiyue:      { src: './assets/liho/motion/seal_shiyue.mp4?v=95',       poster: './assets/liho/motion/seal_shiyue.png?v=95',       alt: '禮虎頒發識樂印章動態' },
  seal_mingsi:      { src: './assets/liho/motion/seal_mingsi.mp4?v=95',       poster: './assets/liho/motion/seal_mingsi.png?v=95',       alt: '禮虎頒發明思印章動態' },
  bow_loop:         { src: './assets/liho/motion/bow_loop.mp4?v=101',         poster: './assets/liho/motion/bow_loop.png?v=101',         alt: '禮虎雙手作揖上下擺動動態' },
  bell_strike_loop: { src: './assets/liho/motion/bell_strike_loop.mp4?v=101', poster: './assets/liho/motion/bell_strike_loop.png?v=101', alt: '禮虎敲打青銅編鐘動態' },
};

let duckingWired = false;
const activeSfxVideos = new Set();

function syncSfxDucking() {
  const shouldMute = lihoVoice.muted || lihoVoice.speaking;
  for (const v of Array.from(activeSfxVideos)) {
    if (!v.isConnected) {
      activeSfxVideos.delete(v);
      continue;
    }
    try {
      v.muted = shouldMute;
      if (!shouldMute) v.volume = Number(v.dataset.sfxVol || 0.42);
    } catch {
      // ignore
    }
  }
}

function ensureDuckingWired() {
  if (duckingWired) return;
  duckingWired = true;
  lihoVoice.subscribe((snap, eventType) => {
    if (eventType === 'progress') return;
    syncSfxDucking();
  });
}

export function renderLihoMotionHtml({
  id = '',
  clip = 'wave',
  loop = true,
  sfx = false,
  sfxVol = 0.42,
  className = '',
  style = '',
  ariaLabel = '',
} = {}) {
  const def = LIHO_CLIPS[clip] || LIHO_CLIPS.wave;
  const idAttr = id ? `id="${id}"` : '';
  const styleAttr = style ? `style="${style}"` : '';
  const label = ariaLabel || def.alt;
  return `
    <video
      ${idAttr}
      class="liho-motion-video ${className}"
      src="${def.src}"
      poster="${def.poster}"
      autoplay
      muted
      playsinline
      webkit-playsinline
      ${loop ? 'loop' : ''}
      preload="auto"
      data-clip="${clip}"
      data-sfx="${sfx ? '1' : '0'}"
      data-sfx-vol="${sfxVol}"
      aria-label="${label}"
      ${styleAttr}
    ></video>
  `;
}

export function activateLihoMotion(root = document) {
  ensureDuckingWired();
  const list = root instanceof HTMLVideoElement ? [root] : Array.from(root.querySelectorAll('video.liho-motion-video'));
  list.forEach((v) => {
    const wantsSfx = v.dataset.sfx === '1';
    if (wantsSfx) {
      activeSfxVideos.add(v);
      const canPlaySound = !lihoVoice.muted && !lihoVoice.speaking && lihoVoice._unlocked;
      v.muted = !canPlaySound;
      v.volume = Number(v.dataset.sfxVol || 0.42);
    } else {
      v.muted = true;
    }
    const p = v.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        // Autoplay with audio blocked -> retry muted cleanly
        v.muted = true;
        v.play().catch(() => {});
      });
    }
  });
}

export function switchLihoMotion(videoEl, nextClip, { loop = true, sfx = false, sfxVol = 0.42, restartIfSame = false } = {}) {
  if (!videoEl) return;
  const def = LIHO_CLIPS[nextClip] || LIHO_CLIPS.wave;
  const currentClip = videoEl.dataset.clip;
  videoEl.loop = Boolean(loop);
  videoEl.dataset.sfx = sfx ? '1' : '0';
  videoEl.dataset.sfxVol = String(sfxVol);

  if (currentClip === nextClip) {
    if (restartIfSame) {
      try {
        videoEl.currentTime = 0;
      } catch {
        // ignore
      }
      activateLihoMotion(videoEl);
    }
    return;
  }

  videoEl.dataset.clip = nextClip;
  videoEl.poster = def.poster;
  videoEl.src = def.src;
  videoEl.setAttribute('aria-label', def.alt);
  try {
    videoEl.load();
  } catch {
    // ignore
  }
  activateLihoMotion(videoEl);
}
