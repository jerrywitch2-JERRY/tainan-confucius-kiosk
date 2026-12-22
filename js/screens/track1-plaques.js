/* ==========================================================================
   Track 1 Sub-View: Official Photorealistic Imperial Plaques & Stele Carousel
   - Uses all 4 official 1512x2688 artworks:
     1. 06-plaque-kangxi.jpg (萬世師表 1684)
     2. 06-plaque-yongzheng.jpg (生民未有 1725)
     3. 06-plaque-qianlong.jpg (與天地參 1738)
     4. 06-stele-xiama.jpg (古蹟立碑・下馬碑 1687)
   - Directional ±80px slide transitions (450ms) + interactive chevron hotspots
   ========================================================================== */

import { appState, setState } from '../core/state.js';
import { t } from '../core/i18n.js';
import { IMPERIAL_PLAQUES } from '../core/temple-data.js';
import { playBronzeBell } from '../core/audio-engine.js';
import { lihoVoice } from '../core/liho-voice.js';

const PLAQUE_VOICE_LINE = {
  kangxi: 'plaque_kangxi',
  yongzheng: 'plaque_yongzheng',
  qianlong: 'plaque_qianlong',
  stele: 'plaque_stele',
};

const PLAQUE_ARTWORKS = {
  kangxi: './assets/track1/06-plaque-kangxi.jpg',
  yongzheng: './assets/track1/06-plaque-yongzheng.jpg',
  qianlong: './assets/track1/06-plaque-qianlong.jpg',
  stele: './assets/track1/06-stele-xiama.jpg',
};

export function renderTrack1Plaques(container) {
  const lang = appState.lang;
  const isZh = lang === 'zh-TW';
  const idx = appState.plaqueIndex % IMPERIAL_PLAQUES.length;
  const item = IMPERIAL_PLAQUES[idx];
  const imgSrc = PLAQUE_ARTWORKS[item.id] || PLAQUE_ARTWORKS.kangxi;
  const slideClass =
    appState.plaqueDirection === 'next'
      ? 'slide-next'
      : appState.plaqueDirection === 'prev'
        ? 'slide-prev'
        : '';

  container.innerHTML = `
    <div class="art-screen" id="t1-plaques-screen">
      <!-- Official Plaque / Stele Artwork (Cropped below global topbar) -->
      <div class="plaque-art-viewport">
        <div class="plaque-art-slide ${slideClass}">
          <img
            src="${imgSrc}"
            alt="${item.title[lang] || item.title['zh-TW']}"
            class="art-full-img art-blend"
          />
        </div>
      </div>

      <!-- Non-zh-TW Translated Caption Overlay -->
      ${
        !isZh
          ? `
        <div class="plaque-i18n-overlay">
          <div style="font-family: var(--font-display); font-size: 3.4cqw; color: var(--color-ritual-gold); margin-bottom: 0.4cqh;">
            ${item.title[lang]}
          </div>
          <div style="font-size: 2.3cqw; color: var(--color-ivory-text); line-height: 1.4;">
            ${item.desc[lang]}
          </div>
        </div>
      `
          : ''
      }

      <!-- Pixel-Aligned Left / Right Chevron Hotspots -->
      <button type="button" class="plaque-arrow-hotspot prev" id="btn-plaque-prev" aria-label="上一面匾額"></button>
      <button type="button" class="plaque-arrow-hotspot next" id="btn-plaque-next" aria-label="下一面匾額"></button>

      <!-- Interactive 4-Dot Golden Indicator Aligned Over Artwork Dots -->
      <div class="plaque-dots-overlay" role="tablist">
        ${IMPERIAL_PLAQUES.map(
          (p, i) => `
          <button
            type="button"
            class="plaque-dot ${i === idx ? 'active' : ''}"
            data-idx="${i}"
            aria-label="${p.title[lang] || p.title['zh-TW']}"
          ></button>
        `
        ).join('')}
      </div>

      <!-- Voice Narration Pill -->
      <div class="plaque-footer-bar">
        <button type="button" class="pill-btn pill-red" id="btn-plaque-speak">
          🔊 ${t(lang, 'plaqueSpeak')}
        </button>
      </div>
    </div>
  `;

  const voiceId = PLAQUE_VOICE_LINE[item.id] || 'plaque_kangxi';
  const speakBtn = container.querySelector('#btn-plaque-speak');
  const syncSpeakBtn = () => {
    const snap = lihoVoice.getStatus();
    const isThis = snap.speaking && snap.lineId === voiceId;
    speakBtn.textContent = isThis
      ? snap.paused
        ? '▶ 繼續典故'
        : '⏸ 暫停典故'
      : `🔊 ${t(lang, 'plaqueSpeak')}`;
  };
  const unsubVoice = lihoVoice.subscribe(syncSpeakBtn);
  syncSpeakBtn();

  if (lihoVoice.autoNarrate) {
    lihoVoice.speakLine(voiceId, null, { lang });
  }

  const switchPlaque = (delta) => {
    lihoVoice.stop();
    playBronzeBell(delta > 0 ? 523.25 : 440, 0.9, 0.12);
    const nextIdx = (idx + delta + IMPERIAL_PLAQUES.length) % IMPERIAL_PLAQUES.length;
    setState({
      plaqueIndex: nextIdx,
      plaqueDirection: delta > 0 ? 'next' : 'prev',
    });
  };

  container.querySelector('#btn-plaque-prev').addEventListener('click', () => switchPlaque(-1));
  container.querySelector('#btn-plaque-next').addEventListener('click', () => switchPlaque(1));
  container.querySelectorAll('.plaque-dot').forEach((dot) => {
    dot.addEventListener('click', () => {
      const target = Number(dot.dataset.idx);
      if (target === idx) return;
      lihoVoice.stop();
      playBronzeBell(587.33, 0.8, 0.1);
      setState({
        plaqueIndex: target,
        plaqueDirection: target > idx ? 'next' : 'prev',
      });
    });
  });

  // On-demand visitor trigger (play / pause toggle)
  speakBtn.addEventListener('click', () => {
    lihoVoice.toggleLine(voiceId, null, { lang });
  });

  return () => {
    unsubVoice();
    lihoVoice.stop();
  };
}
