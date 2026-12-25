/* ==========================================================================
   Act 2 (v5.0): Track 1 — Dedicated Building Feature Showcase Sub-Page
   - Replaces 3D Map with dedicated building visual (#9 大成殿 / #4 明倫堂)
   - Places matching 2s golden pulsing indicator rings directly on each feature
   - Lower golden touch zone features dedicated selector buttons synced 2-way
   - Clicking any ring or lower button highlights it & triggers Li-Ho's specific narration
   - Dacheng Hall preserves quick extensions: 御匾巡禮 / 觀看六佾舞 / 聆聽雅樂十三音
   ========================================================================== */

import { SCREENS, appState, navigate, setState } from '../core/state.js';
import { t } from '../core/i18n.js';
import { BUILDING_SHOWCASES } from '../core/temple-data.js';
import { yayuePlayer, playBronzeBell } from '../core/audio-engine.js';
import { lihoVoice } from '../core/liho-voice.js';

function formatTime(sec) {
  const s = Math.floor(sec);
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

export function renderTrack1Building(container) {
  const lang = appState.lang;
  const building = BUILDING_SHOWCASES[appState.activeBuildingId] || BUILDING_SHOWCASES.dacheng;
  const otherBuilding = BUILDING_SHOWCASES[building.otherBuildingId] || null;
  const activeFeature =
    building.features.find((f) => f.id === appState.activeFeatureId) || building.features[0];
  const activeIdx = building.features.findIndex((f) => f.id === activeFeature.id);
  const yayueStatus = yayuePlayer.getStatus();

  container.innerHTML = `
    <div class="bldg-screen" id="t1-building-screen" data-building="${building.id}">
      <!-- Header Banner -->
      <div class="bldg-header">
        <div class="bldg-title-wrap">
          <div class="bldg-kicker">${building.tagline[lang] || building.tagline['zh-TW']}</div>
          <h1 class="bldg-main-title">${building.name[lang] || building.name['zh-TW']}</h1>
        </div>
        ${
          otherBuilding
            ? `<button type="button" class="bldg-switch-btn" id="btn-switch-building">
                ${t(lang, 'buildingSwitchOther')} #${otherBuilding.landmarkId} ${otherBuilding.name[lang] || otherBuilding.name['zh-TW']} ▸
              </button>`
            : ''
        }
      </div>

      <!-- Upper Visual Stage: Dedicated Transparent OLED Architectural Illustration + Pulsing Feature Rings -->
      <div class="bldg-visual-stage" id="bldg-visual-stage">
        <div class="bldg-art-wrap">
          <img
            src="${building.image}"
            alt="${building.name[lang] || building.name['zh-TW']}"
            class="bldg-art-img"
          />

          <!-- Pulsing Golden Indicator Rings Placed Directly on Each Architectural Feature -->
          ${building.features
            .map((feat, idx) => {
              const isActive = feat.id === activeFeature.id;
              return `
                <button
                  type="button"
                  class="bldg-hotspot ${isActive ? 'active' : ''}"
                  data-feature="${feat.id}"
                  aria-label="${feat.shortLabel[lang] || feat.shortLabel['zh-TW']}"
                  style="left: ${feat.x}%; top: ${feat.y}%; --pin-delay: ${180 + idx * 70}ms;"
                >
                  <span class="bldg-hotspot-pulse"></span>
                  <span class="bldg-hotspot-core">${feat.num}</span>
                  <span class="bldg-hotspot-tag">${feat.shortLabel[lang] || feat.shortLabel['zh-TW']}</span>
                </button>
              `;
            })
            .join('')}
        </div>
      </div>

      <!-- Middle Info Card: Real Photo Close-Up + Active Architectural Feature + Narration Control -->
      <div class="bldg-detail-card glass-card-gold" id="bldg-detail-card">
        ${
          activeFeature.photo
            ? `
          <button type="button" class="bldg-feature-photo-btn" id="btn-bldg-photo-zoom" aria-label="點擊放大檢視實景特寫">
            <img
              src="${activeFeature.photo}"
              alt="${activeFeature.shortLabel[lang] || activeFeature.shortLabel['zh-TW']}"
              class="bldg-feature-photo"
              id="bldg-feature-photo"
            />
            <span class="bldg-photo-zoom-badge">🔍 實景特寫</span>
          </button>
        `
            : ''
        }
        <div class="bldg-detail-body">
          <div class="bldg-detail-meta">
            <span class="bldg-step-badge">特色 0${activeIdx + 1} / 0${building.features.length}</span>
            <button type="button" class="bldg-listen-btn" id="btn-bldg-listen">
              ${t(lang, 'btnListenFeature')}
            </button>
          </div>
          <h2 class="bldg-feature-title" id="bldg-feature-title">
            ${activeFeature.title[lang] || activeFeature.title['zh-TW']}
          </h2>
          <p class="bldg-feature-desc" id="bldg-feature-desc">
            ${activeFeature.desc[lang] || activeFeature.desc['zh-TW']}
          </p>
        </div>
        <img
          src="${activeFeature.lihoPose}"
          alt="禮虎導覽"
          class="bldg-liho-guide bldg-liho-guide-compact"
          id="bldg-liho-guide"
        />
      </div>

      <!-- Tap-to-Zoom High-Res Feature Photo Lightbox on Pure #000000 Transparent OLED -->
      <div class="bldg-lightbox hidden" id="bldg-photo-lightbox" role="dialog" aria-modal="true" aria-label="實景特寫放大檢視">
        <div class="bldg-lightbox-card glass-card-gold">
          <div class="bldg-lightbox-top">
            <strong id="bldg-lb-title">${activeFeature.title[lang] || activeFeature.title['zh-TW']}</strong>
            <button type="button" class="pill-btn pill-red" id="btn-bldg-lb-close" style="padding: 0.55cqh 2.2cqw; font-size: 2.3cqw;">✕ 關閉</button>
          </div>
          <img
            src="${activeFeature.photo || ''}"
            alt="${activeFeature.shortLabel[lang] || activeFeature.shortLabel['zh-TW']}"
            class="bldg-lightbox-img"
            id="bldg-lb-img"
          />
          <p class="bldg-lightbox-desc" id="bldg-lb-desc">${activeFeature.desc[lang] || activeFeature.desc['zh-TW']}</p>
        </div>
      </div>

      <!-- Lower Golden Touch Zone: Dedicated Feature Selector Buttons -->
      <div class="bldg-selector-zone">
        <div class="bldg-selector-hint">${t(lang, 'buildingSelectHint')}</div>
        <div class="bldg-feature-grid" id="bldg-feature-grid">
          ${building.features
            .map((feat, idx) => {
              const isActive = feat.id === activeFeature.id;
              return `
                <button
                  type="button"
                  class="bldg-feature-btn ${isActive ? 'active' : ''}"
                  data-feature="${feat.id}"
                  style="--delay: ${idx * 55}ms;"
                >
                  <span class="bldg-btn-num">0${feat.num}</span>
                  <span class="bldg-btn-label">${feat.shortLabel[lang] || feat.shortLabel['zh-TW']}</span>
                </button>
              `;
            })
            .join('')}
        </div>

        ${
          building.hasDachengExtensions
            ? `
              <!-- Dacheng Hall Extended Heritage Media & Audio Strip -->
              <div class="bldg-ext-actions">
                <button type="button" class="bldg-ext-btn gold" id="btn-bldg-plaques">
                  ✦ ${t(lang, 'btnPlaques')}
                </button>
                <button type="button" class="bldg-ext-btn indigo" id="btn-bldg-liuyi">
                  ${t(lang, 'btnLiuyi')}
                </button>
                <button type="button" class="bldg-ext-btn crimson ${appState.yayueBarOpen ? 'active' : ''}" id="btn-bldg-yayue">
                  ${t(lang, 'btnYayue')}
                </button>
              </div>

              <!-- In-Place Expandable Yayue 13-Tone Audio Bar -->
              <div class="yayue-bar-wrap bldg-yayue-wrap ${appState.yayueBarOpen ? 'open' : ''}" id="bldg-yayue-bar-wrap">
                <div class="yayue-player-bar">
                  <button type="button" class="yayue-play-btn" id="btn-bldg-yayue-play" aria-label="播放或暫停雅樂十三音">
                    ${yayueStatus.isPlaying ? '❚❚' : '▶'}
                  </button>
                  <div class="yayue-meta">
                    <div class="yayue-title-row">
                      <strong>${t(lang, 'yayueTrackTitle')}</strong>
                      <span class="yayue-time" id="bldg-yayue-time">${formatTime(yayueStatus.currentTime)} / ${formatTime(yayueStatus.duration)}</span>
                    </div>
                    <div class="yayue-progress-track">
                      <div class="yayue-progress-fill" id="bldg-yayue-fill" style="width: ${yayueStatus.percent}%"></div>
                    </div>
                  </div>
                  <div class="eq-bars ${yayueStatus.isPlaying ? 'playing' : ''}" id="bldg-yayue-eq" aria-hidden="true">
                    <span class="eq-bar"></span>
                    <span class="eq-bar"></span>
                    <span class="eq-bar"></span>
                    <span class="eq-bar"></span>
                    <span class="eq-bar"></span>
                    <span class="eq-bar"></span>
                  </div>
                </div>
              </div>
            `
            : ''
        }
      </div>
    </div>
  `;

  // Live sync of the Listen / Pause / Resume button with Li-Ho Voice Engine
  const listenBtn = container.querySelector('#btn-bldg-listen');
  const syncListenBtn = () => {
    const snap = lihoVoice.getStatus();
    const curFeat =
      building.features.find((f) => f.id === appState.activeFeatureId) || building.features[0];
    const isThis = snap.speaking && snap.lineId === curFeat.voiceId;
    if (isThis) {
      listenBtn.textContent = snap.paused ? t(lang, 'btnResumeFeature') : t(lang, 'btnPauseFeature');
      listenBtn.classList.add('speaking');
    } else {
      listenBtn.textContent = t(lang, 'btnListenFeature');
      listenBtn.classList.remove('speaking');
    }
  };
  const unsubVoice = lihoVoice.subscribe(syncListenBtn);
  syncListenBtn();

  // Select Feature in-place (smooth cross-fade WITHOUT re-animating the whole building!)
  const selectFeature = (featureId, speakNow = true) => {
    const feat = building.features.find((f) => f.id === featureId);
    if (!feat) return;
    const fIdx = building.features.findIndex((f) => f.id === featureId);
    appState.activeFeatureId = featureId;

    // Gentle bronze pitch progression per feature
    const bellNotes = [523.25, 587.33, 659.25, 783.99, 880.0];
    playBronzeBell(bellNotes[fIdx % bellNotes.length], 0.85, 0.11);

    // Pause Yayue music if playing so Li-Ho's explanation is crystal clear
    if (speakNow) {
      yayuePlayer.pause();
      if (appState.yayueBarOpen) {
        appState.yayueBarOpen = false;
        const wrap = container.querySelector('#bldg-yayue-bar-wrap');
        if (wrap) wrap.classList.remove('open');
        const yBtn = container.querySelector('#btn-bldg-yayue');
        if (yBtn) yBtn.classList.remove('active');
      }
    }

    // Update active state on both upper pulsing rings and lower selector buttons
    container.querySelectorAll('.bldg-hotspot').forEach((el) => {
      el.classList.toggle('active', el.dataset.feature === featureId);
    });
    container.querySelectorAll('.bldg-feature-btn').forEach((el) => {
      el.classList.toggle('active', el.dataset.feature === featureId);
    });

    // Smooth cross-fade explanation card + Li-Ho pose
    const card = container.querySelector('#bldg-detail-card');
    const titleEl = container.querySelector('#bldg-feature-title');
    const descEl = container.querySelector('#bldg-feature-desc');
    const badgeEl = container.querySelector('.bldg-step-badge');
    const lihoEl = container.querySelector('#bldg-liho-guide');
    const photoEl = container.querySelector('#bldg-feature-photo');

    card.classList.add('fading');
    setTimeout(() => {
      badgeEl.textContent = `特色 0${fIdx + 1} / 0${building.features.length}`;
      titleEl.textContent = feat.title[lang] || feat.title['zh-TW'];
      descEl.textContent = feat.desc[lang] || feat.desc['zh-TW'];
      lihoEl.src = feat.lihoPose;
      if (photoEl && feat.photo) {
        photoEl.src = feat.photo;
        photoEl.alt = feat.shortLabel[lang] || feat.shortLabel['zh-TW'];
      }
      card.classList.remove('fading');
      syncListenBtn();
    }, 150);

    // Visitor explicitly selected a feature -> Li-Ho narrates that exact feature!
    if (speakNow) {
      lihoVoice.unlockAudio();
      lihoVoice.speakLine(feat.voiceId, null, { lang });
    }
  };

  // Bind Upper Pulsing Rings (on building)
  container.querySelectorAll('.bldg-hotspot').forEach((pin) => {
    pin.addEventListener('click', () => {
      selectFeature(pin.dataset.feature, true);
    });
  });

  // Bind Lower Feature Selector Buttons
  container.querySelectorAll('.bldg-feature-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectFeature(btn.dataset.feature, true);
    });
  });

  // Bind Tap-to-Zoom Feature Photo Lightbox
  const photoZoomBtn = container.querySelector('#btn-bldg-photo-zoom');
  const lightboxEl = container.querySelector('#bldg-photo-lightbox');
  const lbImg = container.querySelector('#bldg-lb-img');
  const lbTitle = container.querySelector('#bldg-lb-title');
  const lbDesc = container.querySelector('#bldg-lb-desc');
  const lbCloseBtn = container.querySelector('#btn-bldg-lb-close');

  const closeLightbox = () => {
    if (lightboxEl) lightboxEl.classList.add('hidden');
  };

  if (photoZoomBtn && lightboxEl) {
    photoZoomBtn.addEventListener('click', () => {
      const curFeat =
        building.features.find((f) => f.id === appState.activeFeatureId) || building.features[0];
      if (!curFeat || !curFeat.photo) return;
      playBronzeBell(659.25, 0.8, 0.11);
      if (lbImg) {
        lbImg.src = curFeat.photo;
        lbImg.alt = curFeat.shortLabel[lang] || curFeat.shortLabel['zh-TW'];
      }
      if (lbTitle) lbTitle.textContent = curFeat.title[lang] || curFeat.title['zh-TW'];
      if (lbDesc) lbDesc.textContent = curFeat.desc[lang] || curFeat.desc['zh-TW'];
      lightboxEl.classList.remove('hidden');
    });
    if (lbCloseBtn) lbCloseBtn.addEventListener('click', closeLightbox);
    lightboxEl.addEventListener('click', (e) => {
      if (e.target === lightboxEl) closeLightbox();
    });
  }

  // Bind Explicit Listen / Pause Button on Explanation Card
  listenBtn.addEventListener('click', () => {
    const curFeat =
      building.features.find((f) => f.id === appState.activeFeatureId) || building.features[0];
    yayuePlayer.pause();
    lihoVoice.unlockAudio();
    lihoVoice.toggleLine(curFeat.voiceId, null, { lang });
  });

  // Switch Between Dacheng Hall <-> Minglun Hall Smoothly
  const switchBtn = container.querySelector('#btn-switch-building');
  if (switchBtn && otherBuilding) {
    switchBtn.addEventListener('click', () => {
      lihoVoice.stop();
      yayuePlayer.pause();
      playBronzeBell(587.33, 1.0, 0.13);
      const screenEl = container.querySelector('#t1-building-screen');
      if (screenEl) {
        screenEl.style.transition =
          'opacity 320ms cubic-bezier(0.22, 1, 0.36, 1), transform 320ms cubic-bezier(0.22, 1, 0.36, 1)';
        screenEl.style.opacity = '0';
        screenEl.style.transform = 'scale(0.96)';
      }
      setTimeout(() => {
        navigate(SCREENS.T1_BUILDING_DETAIL, {
          activeBuildingId: otherBuilding.id,
          activeFeatureId: otherBuilding.features[0].id,
          selectedLandmarkId: otherBuilding.landmarkId,
          yayueBarOpen: false,
        });
      }, 300);
    });
  }

  // Optional auto-intro voice if global autoNarrate is enabled
  if (lihoVoice.autoNarrate && !appState.yayueBarOpen) {
    lihoVoice.speakLine(building.introVoiceId, null, { lang });
  }

  // Dacheng Hall Extension Controls (御匾巡禮 / 觀看六佾舞 / 雅樂十三音)
  if (building.hasDachengExtensions) {
    const updateYayueDom = (status) => {
      const playBtn = container.querySelector('#btn-bldg-yayue-play');
      const eq = container.querySelector('#bldg-yayue-eq');
      const fill = container.querySelector('#bldg-yayue-fill');
      const timeLabel = container.querySelector('#bldg-yayue-time');
      if (!playBtn) return;
      playBtn.textContent = status.isPlaying ? '❚❚' : '▶';
      eq.classList.toggle('playing', status.isPlaying);
      fill.style.width = `${status.percent}%`;
      timeLabel.textContent = `${formatTime(status.currentTime)} / ${formatTime(status.duration)}`;
    };

    if (appState.yayueBarOpen) {
      yayuePlayer.onUpdate = updateYayueDom;
    }

    const yayueToggleBtn = container.querySelector('#btn-bldg-yayue');
    yayueToggleBtn.addEventListener('click', () => {
      const wrap = container.querySelector('#bldg-yayue-bar-wrap');
      const nextOpen = !appState.yayueBarOpen;
      appState.yayueBarOpen = nextOpen;
      wrap.classList.toggle('open', nextOpen);
      yayueToggleBtn.classList.toggle('active', nextOpen);
      if (nextOpen) {
        lihoVoice.stop();
        yayuePlayer.start(updateYayueDom);
      } else {
        yayuePlayer.pause();
      }
    });

    container.querySelector('#btn-bldg-yayue-play').addEventListener('click', () => {
      yayuePlayer.toggle(updateYayueDom);
    });

    const leaveTo = (target, extra = {}) => {
      lihoVoice.stop();
      yayuePlayer.pause();
      const screenEl = container.querySelector('#t1-building-screen');
      if (screenEl) {
        screenEl.style.transition =
          'opacity 340ms cubic-bezier(0.22, 1, 0.36, 1), transform 340ms cubic-bezier(0.22, 1, 0.36, 1)';
        screenEl.style.opacity = '0';
        screenEl.style.transform = 'scale(0.95)';
      }
      setTimeout(() => navigate(target, { ...extra, t1ReturnScreen: SCREENS.T1_BUILDING_DETAIL }), 330);
    };

    container.querySelector('#btn-bldg-plaques').addEventListener('click', () => {
      playBronzeBell(523.25, 1.1, 0.14);
      leaveTo(SCREENS.T1_PLAQUES, { plaqueIndex: 0, plaqueDirection: 'init' });
    });

    container.querySelector('#btn-bldg-liuyi').addEventListener('click', () => {
      playBronzeBell(440, 1.1, 0.14);
      leaveTo(SCREENS.T1_LIUYI);
    });
  }

  return () => {
    unsubVoice();
    yayuePlayer.onUpdate = null;
  };
}
