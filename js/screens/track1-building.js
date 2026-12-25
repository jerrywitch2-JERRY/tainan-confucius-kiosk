/* ==========================================================================
   Act 2 (v9.2): Track 1 — Dedicated Building Feature Showcase Sub-Page
   - Clean, airy, museum-grade 3-tier vertical rhythm (zero cluttered card thumbnails!)
   - Act 1 (Overview, activeFeatureId = null): Full-stage 3D building + 5 pulsing golden rings
   - Act 2 (Feature Focus, 1..5 selected):
       * Full-stage high-res 16:10 real photograph fades into the upper stage
       * 3D building smoothly scales down into a bottom-left PiP locator mini-map
         (highlighting the active pin; tap anywhere on mini-map to return to 3D Overview!)
       * Middle detail card stays 100% pure, balanced, and spacious (text + Li-Ho)
   ========================================================================== */

import { SCREENS, appState, navigate, setState } from '../core/state.js';
import { t } from '../core/i18n.js';
import { BUILDING_SHOWCASES } from '../core/temple-data.js';
import { yayuePlayer, playBronzeBell } from '../core/audio-engine.js';
import { lihoVoice } from '../core/liho-voice.js';

const OVERVIEW_COPY = {
  dacheng: {
    badge: { 'zh-TW': '全景導覽 · 5 大特色', en: 'Overview · 5 Secrets', ja: '全景ガイド · 5つの見どころ', ko: '전경 가이드 · 5대 특징' },
    title: {
      'zh-TW': '大成殿 — 點選建築光點探索實景彩蛋',
      en: 'Dacheng Hall — Tap Any Ring for Real Close-Up',
      ja: '大成殿 — 光るポイントを押して実景を見る',
      ko: '대성전 — 빛나는 포인트를 눌러 실경 보기',
    },
    desc: {
      'zh-TW': '臺南孔廟最神聖的核心祭祀殿堂，採重檐歇山屋頂與無柱外廊。請點選上方 1～5 號金色光點或下方特色鈕，切換至高清實景特寫並由禮虎為您解說！',
      en: 'The sacred centerpiece of Tainan Confucius Temple. Tap any numbered ring above or button below to reveal authentic close-up photography with Li-Ho’s narration!',
      ja: '台南孔子廟の中心祭祀殿。上の1〜5のリングや下のボタンを押すと、各見どころの実景写真と禮虎の解説に切り替わります！',
      ko: '타이난 공묘의 핵심 제례 전당입니다. 위 1~5번 고리나 아래 버튼을 누르면 실제 근접 사진과 리호의 해설을 볼 수 있어요!',
    },
    lihoPose: './assets/liho/welcome-arms.png',
  },
  minglun: {
    badge: { 'zh-TW': '全景導覽 · 5 大亮點', en: 'Overview · 5 Highlights', ja: '全景ガイド · 5つの見どころ', ko: '전경 가이드 · 5대 매력' },
    title: {
      'zh-TW': '明倫堂 — 點選書院光點探索實景亮點',
      en: 'Minglun Hall — Tap Any Ring for Real Close-Up',
      ja: '明倫堂 — 光るポイントを押して実景を見る',
      ko: '명륜당 — 빛나는 포인트를 눌러 실경 보기',
    },
    desc: {
      'zh-TW': '西元 1665 年創立的全臺首學古講堂，展現「左學右廟」儒學格局。請點選上方 1～5 號金色光點或下方特色鈕，欣賞真實《大學》壁書與古匾實景！',
      en: 'Taiwan’s historic 1665 Confucian lecture hall. Tap any numbered ring above or button below to view real photography of the Great Learning wall and classical plaques!',
      ja: '1665年創立の古講堂。上の1〜5のリングや下のボタンを押すと、本物の『大学』壁書や古扁額の実景写真をご覧いただけます！',
      ko: '1665년 창건된 대만 최초 관학 강당입니다. 위 1~5번 고리나 아래 버튼을 눌러 실제 ‘대학’ 벽서와 고현판 사진을 감상해 보세요!',
    },
    lihoPose: './assets/liho/scholar-teach.png',
  },
};

const PIP_RETURN_LABEL = {
  'zh-TW': '↺ 返回 3D 全景',
  en: '↺ 3D Overview',
  ja: '↺ 3D 全景へ',
  ko: '↺ 3D 전경',
};

const FEATURE_PREFIX = {
  'zh-TW': '特色',
  en: 'Feature',
  ja: '見どころ',
  ko: '특징',
};

/* v9.6 Exact Head-to-Foot Body-Height Normalization (Reference = point-left.png @ 17.82 cqw tiger stature)
   Every pose's CSS height = 17.82 cqw * (image_height / tiger_head_to_foot_px), so hats/lightbulbs/feathers
   extend naturally upward while Li-Ho's actual head-to-foot height stays 100% identical across all 12 screens! */
const LIHO_POSE_METRICS = {
  './assets/liho/point-left.png':    { h: '18.05cqw', shiftX: '0cqw' },
  './assets/liho/point-right.png':   { h: '18.09cqw', shiftX: '0cqw' },
  './assets/liho/welcome-arms.png':  { h: '18.60cqw', shiftX: '0cqw' },
  './assets/liho/scholar-teach.png': { h: '22.05cqw', shiftX: '0.2cqw' },
  './assets/liho/scholar-idea.png':  { h: '22.45cqw', shiftX: '0cqw' },
  './assets/liho/scholar-book.png':  { h: '19.37cqw', shiftX: '0cqw' },
  './assets/liho/dance-1.png':       { h: '22.90cqw', shiftX: '0.9cqw' },
  './assets/liho/raise-hand.png':    { h: '18.60cqw', shiftX: '0cqw' },
  './assets/liho/wave.png':          { h: '18.60cqw', shiftX: '0.2cqw' },
};

function getLihoPoseStyle(poseSrc) {
  const m = LIHO_POSE_METRICS[poseSrc] || { h: '18.05cqw', shiftX: '0cqw' };
  return `--liho-h: ${m.h}; --liho-shift-x: ${m.shiftX};`;
}

function applyLihoPose(imgEl, poseSrc) {
  if (!imgEl) return;
  const m = LIHO_POSE_METRICS[poseSrc] || { h: '18.05cqw', shiftX: '0cqw' };
  imgEl.src = poseSrc;
  imgEl.style.setProperty('--liho-h', m.h);
  imgEl.style.setProperty('--liho-shift-x', m.shiftX);
}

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
  const overview = OVERVIEW_COPY[building.id] || OVERVIEW_COPY.dacheng;
  const activeFeature = appState.activeFeatureId
    ? building.features.find((f) => f.id === appState.activeFeatureId) || null
    : null;
  const activeIdx = activeFeature ? building.features.findIndex((f) => f.id === activeFeature.id) : -1;
  const isFocused = Boolean(activeFeature);
  const yayueStatus = yayuePlayer.getStatus();

  const featPrefix = FEATURE_PREFIX[lang] || FEATURE_PREFIX['zh-TW'];
  const initialBadge = isFocused
    ? `${featPrefix} 0${activeIdx + 1} / 0${building.features.length}`
    : overview.badge[lang] || overview.badge['zh-TW'];
  const initialTitle = isFocused
    ? activeFeature.title[lang] || activeFeature.title['zh-TW']
    : overview.title[lang] || overview.title['zh-TW'];
  const initialDesc = isFocused
    ? activeFeature.desc[lang] || activeFeature.desc['zh-TW']
    : overview.desc[lang] || overview.desc['zh-TW'];
  const initialPose = isFocused ? activeFeature.lihoPose : overview.lihoPose;
  const initialPhoto = activeFeature ? activeFeature.photo : building.features[0].photo;
  const initialCaption = activeFeature
    ? `0${activeIdx + 1} ${activeFeature.shortLabel[lang] || activeFeature.shortLabel['zh-TW']}`
    : '';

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

      <!-- Upper Visual Stage: Act 1 = Full 3D Building + 5 Rings | Act 2 = Full Real Photo + Bottom-Left 3D PiP -->
      <div class="bldg-visual-stage ${isFocused ? 'has-focus' : ''}" id="bldg-visual-stage">
        <!-- Act 2 Hero Layer: Full-Stage High-Res 16:10 Real Photograph -->
        <div class="bldg-photo-stage" id="bldg-photo-stage" aria-hidden="${!isFocused}">
          <img
            src="${initialPhoto}"
            alt="${initialCaption || building.name[lang]}"
            class="bldg-hero-photo"
            id="bldg-hero-photo"
          />
          <div class="bldg-photo-caption-pill" id="bldg-photo-caption">${initialCaption}</div>
        </div>

        <!-- Act 1 Full 3D Building -> Smoothly Scales to Bottom-Left PiP Mini-Map in Act 2 -->
        <div
          class="bldg-art-wrap ${isFocused ? 'is-pip' : ''}"
          id="bldg-art-wrap"
          role="${isFocused ? 'button' : 'region'}"
          tabindex="${isFocused ? '0' : '-1'}"
          aria-label="${isFocused ? PIP_RETURN_LABEL[lang] || PIP_RETURN_LABEL['zh-TW'] : building.name[lang]}"
        >
          <img
            src="${building.image}"
            alt="${building.name[lang] || building.name['zh-TW']}"
            class="bldg-art-img"
          />

          <span class="bldg-pip-return-tag" aria-hidden="true">${PIP_RETURN_LABEL[lang] || PIP_RETURN_LABEL['zh-TW']}</span>

          <!-- Pulsing Golden Indicator Rings Placed Directly on Each Architectural Feature -->
          ${building.features
            .map((feat, idx) => {
              const isActive = Boolean(activeFeature && feat.id === activeFeature.id);
              return `
                <button
                  type="button"
                  class="bldg-hotspot ${isActive ? 'active' : ''}"
                  data-feature="${feat.id}"
                  aria-label="${feat.shortLabel[lang] || feat.shortLabel['zh-TW']}"
                  style="left: ${feat.x}%; top: ${feat.y}%; --pin-delay: ${160 + idx * 65}ms;"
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

      <!-- Middle Info Card: Clean, Airy, Pure-Typography Card + Li-Ho Pose (Original Crisp Layout!) -->
      <div class="bldg-detail-card glass-card-gold" id="bldg-detail-card">
        <div class="bldg-detail-body">
          <div class="bldg-detail-meta">
            <span class="bldg-step-badge" id="bldg-step-badge">${initialBadge}</span>
            <button type="button" class="bldg-listen-btn" id="btn-bldg-listen">
              ${t(lang, 'btnListenFeature')}
            </button>
          </div>
          <h2 class="bldg-feature-title" id="bldg-feature-title">
            ${initialTitle}
          </h2>
          <p class="bldg-feature-desc" id="bldg-feature-desc">
            ${initialDesc}
          </p>
        </div>
        <div class="bldg-liho-anchor" aria-hidden="true">
          <img
            src="${initialPose}"
            alt="禮虎導覽"
            class="bldg-liho-guide"
            id="bldg-liho-guide"
            style="${getLihoPoseStyle(initialPose)}"
          />
        </div>
      </div>

      <!-- Lower Golden Touch Zone: Dedicated Feature Selector Buttons -->
      <div class="bldg-selector-zone">
        <div class="bldg-selector-hint">${t(lang, 'buildingSelectHint')}</div>
        <div class="bldg-feature-grid" id="bldg-feature-grid">
          ${building.features
            .map((feat, idx) => {
              const isActive = Boolean(activeFeature && feat.id === activeFeature.id);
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

  const stageEl = container.querySelector('#bldg-visual-stage');
  const artWrapEl = container.querySelector('#bldg-art-wrap');
  const photoStageEl = container.querySelector('#bldg-photo-stage');
  const heroPhotoEl = container.querySelector('#bldg-hero-photo');
  const photoCapEl = container.querySelector('#bldg-photo-caption');
  const cardEl = container.querySelector('#bldg-detail-card');
  const badgeEl = container.querySelector('#bldg-step-badge');
  const titleEl = container.querySelector('#bldg-feature-title');
  const descEl = container.querySelector('#bldg-feature-desc');
  const lihoEl = container.querySelector('#bldg-liho-guide');
  const listenBtn = container.querySelector('#btn-bldg-listen');

  const getCurrentVoiceId = () => {
    const curFeat = appState.activeFeatureId
      ? building.features.find((f) => f.id === appState.activeFeatureId)
      : null;
    return curFeat ? curFeat.voiceId : building.introVoiceId;
  };

  // Live sync of the Listen / Pause / Resume button with Li-Ho Voice Engine
  const syncListenBtn = () => {
    const snap = lihoVoice.getStatus();
    const targetVoice = getCurrentVoiceId();
    const isThis = snap.speaking && snap.lineId === targetVoice;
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

  // Return to Act 1 (3D Building Overview with 5 Pulsing Rings)
  const returnToOverview = () => {
    if (!appState.activeFeatureId) return;
    appState.activeFeatureId = null;
    playBronzeBell(493.88, 0.8, 0.1);
    lihoVoice.stop();

    stageEl.classList.remove('has-focus');
    artWrapEl.classList.remove('is-pip');
    artWrapEl.setAttribute('role', 'region');
    artWrapEl.setAttribute('tabindex', '-1');
    photoStageEl.setAttribute('aria-hidden', 'true');

    container.querySelectorAll('.bldg-hotspot').forEach((el) => el.classList.remove('active'));
    container.querySelectorAll('.bldg-feature-btn').forEach((el) => el.classList.remove('active'));

    cardEl.classList.add('fading');
    setTimeout(() => {
      badgeEl.textContent = overview.badge[lang] || overview.badge['zh-TW'];
      titleEl.textContent = overview.title[lang] || overview.title['zh-TW'];
      descEl.textContent = overview.desc[lang] || overview.desc['zh-TW'];
      applyLihoPose(lihoEl, overview.lihoPose);
      cardEl.classList.remove('fading');
      syncListenBtn();
    }, 150);
  };

  // Enter Act 2 (Full-Stage Real Feature Photo + Bottom-Left 3D PiP Mini-Map)
  const selectFeature = (featureId, speakNow = true) => {
    const feat = building.features.find((f) => f.id === featureId);
    if (!feat) return;
    const fIdx = building.features.findIndex((f) => f.id === featureId);
    const wasAlreadyFocused = Boolean(appState.activeFeatureId);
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

    // Activate Act 2: Full-Stage Photo + Shrink 3D Hall to Bottom-Left PiP
    stageEl.classList.add('has-focus');
    artWrapEl.classList.add('is-pip');
    artWrapEl.setAttribute('role', 'button');
    artWrapEl.setAttribute('tabindex', '0');
    artWrapEl.setAttribute('aria-label', PIP_RETURN_LABEL[lang] || PIP_RETURN_LABEL['zh-TW']);
    photoStageEl.setAttribute('aria-hidden', 'false');

    // Update active state on both upper pulsing rings (inside PiP) and lower selector buttons
    container.querySelectorAll('.bldg-hotspot').forEach((el) => {
      el.classList.toggle('active', el.dataset.feature === featureId);
    });
    container.querySelectorAll('.bldg-feature-btn').forEach((el) => {
      el.classList.toggle('active', el.dataset.feature === featureId);
    });

    // Smooth cross-fade hero photo (if switching between features) + explanation card
    if (wasAlreadyFocused) {
      heroPhotoEl.classList.add('swapping');
    }
    cardEl.classList.add('fading');
    setTimeout(() => {
      if (feat.photo) {
        heroPhotoEl.src = feat.photo;
        heroPhotoEl.alt = feat.shortLabel[lang] || feat.shortLabel['zh-TW'];
      }
      photoCapEl.textContent = `0${fIdx + 1} ${feat.shortLabel[lang] || feat.shortLabel['zh-TW']}`;
      heroPhotoEl.classList.remove('swapping');

      badgeEl.textContent = `${featPrefix} 0${fIdx + 1} / 0${building.features.length}`;
      titleEl.textContent = feat.title[lang] || feat.title['zh-TW'];
      descEl.textContent = feat.desc[lang] || feat.desc['zh-TW'];
      applyLihoPose(lihoEl, feat.lihoPose);
      cardEl.classList.remove('fading');
      syncListenBtn();
    }, 150);

    // Visitor explicitly selected a feature -> Li-Ho narrates that exact feature!
    if (speakNow) {
      lihoVoice.unlockAudio();
      lihoVoice.speakLine(feat.voiceId, null, { lang });
    }
  };

  // Clicking bottom-left PiP 3D mini-map smoothly restores Act 1 Overview!
  artWrapEl.addEventListener('click', (e) => {
    if (artWrapEl.classList.contains('is-pip')) {
      e.stopPropagation();
      returnToOverview();
    }
  });

  // Bind Upper Pulsing Rings (on 3D building in Act 1)
  container.querySelectorAll('.bldg-hotspot').forEach((pin) => {
    pin.addEventListener('click', (e) => {
      e.stopPropagation(); // Prevent bubble to #bldg-art-wrap.is-pip listener right after adding .is-pip!
      if (artWrapEl.classList.contains('is-pip')) {
        returnToOverview();
        return;
      }
      selectFeature(pin.dataset.feature, true);
    });
  });

  // Bind Lower Feature Selector Buttons
  container.querySelectorAll('.bldg-feature-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectFeature(btn.dataset.feature, true);
    });
  });

  // Bind Explicit Listen / Pause Button on Explanation Card
  listenBtn.addEventListener('click', () => {
    yayuePlayer.pause();
    lihoVoice.unlockAudio();
    lihoVoice.toggleLine(getCurrentVoiceId(), null, { lang });
  });

  // Switch Between Dacheng Hall <-> Minglun Hall Smoothly (always starts on Act 1 Overview!)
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
          activeFeatureId: null,
          selectedLandmarkId: otherBuilding.landmarkId,
          yayueBarOpen: false,
        });
      }, 300);
    });
  }

  // Optional auto-intro voice if global autoNarrate is enabled
  if (lihoVoice.autoNarrate && !appState.yayueBarOpen) {
    lihoVoice.speakLine(getCurrentVoiceId(), null, { lang });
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
