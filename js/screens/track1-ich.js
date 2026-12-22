/* ==========================================================================
   Track 1 Sub-View: Official Six-Row Dance Media Archive (07-liuyi-video.jpg)
   - Upper 16:9 real Dacheng Hall photographic dance video (expands 400ms)
     with live interactive Play/Pause, moving scrubber & ceremonial chimes
   - Lower official dual-tab card with realistic 籥 (Yu) & 翟 (Di) illustrations
     and scholarly-hat Li-Ho (slides up 400ms after 150ms delay)
   - Red Sliding Pill Indicator (250ms) + 200ms content cross-fade to 三獻禮
   ========================================================================== */

import { appState } from '../core/state.js';
import { t } from '../core/i18n.js';
import { LIUYI_DATA } from '../core/temple-data.js';
import { playBronzeBell } from '../core/audio-engine.js';
import { lihoVoice } from '../core/liho-voice.js';

function formatClock(seconds) {
  const s = Math.floor(seconds);
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

export function renderTrack1Liuyi(container) {
  const lang = appState.lang;
  let activeTab = appState.ichTab || 'props';
  let isPlaying = true;
  let elapsed = 135; // 02:15 / 05:00 matching official artwork
  const totalSec = 300;
  let tickTimer = null;
  let chimeTimer = null;

  container.innerHTML = `
    <div class="art-screen" id="t1-liuyi-screen">
      <!-- Upper Slice: Official 16:9 Dacheng Hall Six-Row Dance Video Frame -->
      <div class="liuyi-video-slice">
        <img src="./assets/track1/07-liuyi-video.jpg" alt="祭孔六佾舞影片播放" class="art-full-img art-blend" />
      </div>

      <!-- Live Functional Video Controls Aligned Over Artwork Scrubber Bar -->
      <div class="liuyi-live-controls">
        <button type="button" class="vid-btn" id="btn-vid-toggle" aria-label="播放或暫停">❚❚</button>
        <input type="range" class="vid-scrubber" id="vid-scrubber" min="0" max="${totalSec}" value="${elapsed}" />
        <span class="vid-time" id="vid-time">${formatClock(elapsed)} / ${formatClock(totalSec)}</span>
      </div>

      <!-- Lower Slice: Official 舞器解構 (Realistic 籥/翟) Card + Scholarly-Hat Li-Ho -->
      <div class="liuyi-card-slice">
        <img src="./assets/track1/07-liuyi-video.jpg" alt="舞器解構與博士帽禮虎" class="art-full-img art-blend" />
      </div>

      <!-- Pixel-Aligned Interactive Sliding Pill Tabs (舞器解構 / 三獻禮) -->
      <div class="liuyi-art-tabs" id="ich-sliding-tabs" data-active="${activeTab}">
        <div class="liuyi-pill-slider"></div>
        <button type="button" class="liuyi-art-tab-btn ${activeTab === 'props' ? 'active' : ''}" data-tab="props">
          ${t(lang, 'tabProps')}
        </button>
        <button type="button" class="liuyi-art-tab-btn ${activeTab === 'ritual' ? 'active' : ''}" data-tab="ritual">
          ${t(lang, 'tabRitual')}
        </button>
      </div>

      <!-- Three Offerings (三獻禮) Cross-Fade Interior Panel (Hidden on 'props' so official 籥/翟 art shines!) -->
      <div class="liuyi-ritual-panel ${activeTab === 'ritual' ? 'visible' : ''}" id="ich-ritual-panel">
        ${LIUYI_DATA.ritualSteps
          .map(
            (step) => `
          <div class="liuyi-mini-step">
            <img src="${step.img}" alt="${step.title[lang] || step.title['zh-TW']}" />
            <div>
              <strong>${step.num}. ${step.title[lang] || step.title['zh-TW']}</strong>
              <span>${step.desc[lang] || step.desc['zh-TW']}</span>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
      <!-- On-Demand Li-Ho Voice Guide Button for Current Tab -->
      <div class="liuyi-voice-btn-wrap">
        <button type="button" class="pill-btn pill-red" id="btn-liuyi-speak" style="font-size: 2.55cqw; padding: 0.9cqh 2.8cqw;">
          🔊 聽禮虎解說
        </button>
      </div>
    </div>
  `;

  // Live Video Clock & Scrubber Progression
  const scrubber = container.querySelector('#vid-scrubber');
  const timeEl = container.querySelector('#vid-time');
  const toggleBtn = container.querySelector('#btn-vid-toggle');

  tickTimer = setInterval(() => {
    if (!isPlaying) return;
    elapsed = (elapsed + 1) % totalSec;
    scrubber.value = String(elapsed);
    timeEl.textContent = `${formatClock(elapsed)} / ${formatClock(totalSec)}`;
  }, 1000);

  // Subtle ceremonial bell accompaniment while playing
  const scaleNotes = [261.63, 293.66, 329.63, 392.0, 440.0];
  let noteIdx = 0;
  chimeTimer = setInterval(() => {
    if (isPlaying) {
      playBronzeBell(scaleNotes[noteIdx % scaleNotes.length], 1.8, 0.06);
      noteIdx += 1;
    }
  }, 1850);

  toggleBtn.addEventListener('click', () => {
    isPlaying = !isPlaying;
    toggleBtn.textContent = isPlaying ? '❚❚' : '▶';
  });

  scrubber.addEventListener('input', (e) => {
    elapsed = Number(e.target.value);
    timeEl.textContent = `${formatClock(elapsed)} / ${formatClock(totalSec)}`;
  });

  // On-demand visitor voice button (quiet by default so ceremonial chimes shine!)
  const liuyiSpeakBtn = container.querySelector('#btn-liuyi-speak');
  const getCurrentLine = () => (activeTab === 'ritual' ? 'liuyi_ritual' : 'liuyi_props');
  const syncLiuyiBtn = () => {
    const snap = lihoVoice.getStatus();
    const isThis = snap.speaking && snap.lineId === getCurrentLine();
    liuyiSpeakBtn.textContent = isThis ? (snap.paused ? '▶ 繼續解說' : '⏸ 暫停解說') : '🔊 聽禮虎解說';
  };
  const unsubVoice = lihoVoice.subscribe(syncLiuyiBtn);
  syncLiuyiBtn();

  if (lihoVoice.autoNarrate) {
    lihoVoice.speakLine(getCurrentLine(), null, { lang });
  }

  liuyiSpeakBtn.addEventListener('click', () => {
    lihoVoice.toggleLine(getCurrentLine(), null, { lang });
  });

  // Sliding Pill Tab Switching (250ms pill + 200ms content cross-fade)
  const tabsWrap = container.querySelector('#ich-sliding-tabs');
  const ritualPanel = container.querySelector('#ich-ritual-panel');

  container.querySelectorAll('.liuyi-art-tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextTab = btn.dataset.tab;
      if (nextTab === activeTab) return;
      activeTab = nextTab;
      appState.ichTab = nextTab;
      tabsWrap.dataset.active = nextTab;
      container.querySelectorAll('.liuyi-art-tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === nextTab));
      playBronzeBell(nextTab === 'props' ? 523.25 : 587.33, 0.8, 0.1);
      ritualPanel.classList.toggle('visible', nextTab === 'ritual');
      lihoVoice.stop();
      syncLiuyiBtn();
    });
  });

  return () => {
    unsubVoice();
    clearInterval(tickTimer);
    clearInterval(chimeTimer);
    lihoVoice.stop();
  };
}
