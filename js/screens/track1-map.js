/* ==========================================================================
   Act 2: Track 1 — v9.0 Updated 20-Landmark 3D Aerial Map + 2D Floor Plan
   - New 05-temple-map-v2.jpg (all 20 landmarks + corrected 雨豆樹/禮門/名宦祠)
   - One-tap switcher between 3D Hand-Drawn Aerial Art & 2D Architectural Floor Plan
   - 9 interactive landmark pins (#9 大成殿 & #4 明倫堂 open dedicated building pages)
   - Live #000000 Transparent OLED animated Li-Ho mascot (greet.mp4 / eureka.mp4)
   - In-place expandable Yayue 13-Tone audio player bar with bouncing equalizer
   ========================================================================== */

import { SCREENS, appState, navigate, setState } from '../core/state.js';
import { t } from '../core/i18n.js';
import { LANDMARKS } from '../core/temple-data.js';
import { yayuePlayer, playBronzeBell } from '../core/audio-engine.js';
import { lihoVoice } from '../core/liho-voice.js';
import { renderLihoMotionHtml, activateLihoMotion, switchLihoMotion } from '../components/liho-motion.js';
import { openAiConcierge } from '../components/ai-concierge.js';

const LANDMARK_VOICE_LINE = {
  9: 'map_dacheng',
  4: 'map_minglun',
  13: 'map_chongsheng',
  7: 'map_gate',
  19: 'map_panchi',
  14: 'ai_kb_yayue',
  20: 'ai_kb_exam',
  1: 'ai_kb_origin',
  3: 'map_minglun',
};

const EGG_VOICE_LINE = {
  tongtian: 'map_egg_tongtian',
  chixiao: 'map_egg_chixiao',
};

// Exact pin positions measured on 05-temple-map-v2.jpg (1512 x 2688)
const ART_MAP_HOTSPOTS = [
  { id: 13, x: 50.0, y: 17.5 },
  { id: 14, x: 76.2, y: 16.5 },
  { id: 20, x: 91.0, y: 23.0 },
  { id: 9,  x: 50.0, y: 30.0, pulse: true, buildingId: 'dacheng' },
  { id: 4,  x: 79.4, y: 29.8, pulse: true, buildingId: 'minglun' },
  { id: 3,  x: 83.2, y: 35.8 },
  { id: 7,  x: 50.0, y: 44.5 },
  { id: 19, x: 50.0, y: 52.8 },
  { id: 1,  x: 78.6, y: 57.5 },
];

const VIEW_LABELS = {
  'zh-TW': { m3d: '🗺 3D 鳥瞰實景', m2d: '📐 2D 建築平面圖', cardTitle: '全臺首學・建築彩蛋解構', tapHint: '點擊禮虎問問題' },
  en:      { m3d: '🗺 3D Aerial View', m2d: '📐 2D Floor Plan', cardTitle: 'First Academy · Architecture Secrets', tapHint: 'Tap Li-Ho to Ask' },
  ja:      { m3d: '🗺 3D 鳥瞰マップ', m2d: '📐 2D 建築平面図', cardTitle: '全臺首学・建築の秘密解読', tapHint: '禮虎をタップして質問' },
  ko:      { m3d: '🗺 3D 조감도', m2d: '📐 2D 건축 평면도', cardTitle: '전대수학 · 건축 비밀 해부', tapHint: '리호를 눌러 질문하기' },
};

function formatTime(sec) {
  const s = Math.floor(sec);
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

export function renderTrack1Map(container) {
  const lang = appState.lang;
  const viewMode = appState.mapViewMode || '3d';
  const vLabels = VIEW_LABELS[lang] || VIEW_LABELS['zh-TW'];
  const activeLm = LANDMARKS.find((l) => l.id === appState.selectedLandmarkId) || LANDMARKS[0];
  const activeEgg = activeLm.easterEggs.find((e) => e.id === appState.selectedEggId) || activeLm.easterEggs[0] || null;
  const yayueStatus = yayuePlayer.getStatus();

  container.innerHTML = `
    <div class="art-screen" id="t1-map-screen">
      <!-- Top Segmented View Mode Switcher (3D Aerial Art <-> 2D Architectural Floor Plan) -->
      <div class="map-view-switcher" role="tablist" aria-label="地圖檢視模式切換">
        <button type="button" class="map-mode-pill ${viewMode === '3d' ? 'active' : ''}" id="btn-map-3d" role="tab" aria-selected="${viewMode === '3d'}">
          ${vLabels.m3d}
        </button>
        <button type="button" class="map-mode-pill ${viewMode === '2d' ? 'active' : ''}" id="btn-map-2d" role="tab" aria-selected="${viewMode === '2d'}">
          ${vLabels.m2d}
        </button>
      </div>

      ${
        viewMode === '3d'
          ? `
        <!-- Top Slice: Updated 20-Landmark 3D Isometric Map (05-temple-map-v2.jpg) -->
        <div class="art-map-top-slice">
          <img src="./assets/track1/05-temple-map-v2.jpg" alt="臺南孔廟 20 景手繪 3D 鳥瞰互動地圖" class="art-full-img art-blend" />
        </div>

        <!-- 9 Interactive Hotspots Precisely Aligned to Updated 3D Map Landmarks -->
        ${ART_MAP_HOTSPOTS.map((spot, idx) => {
          const lm = LANDMARKS.find((l) => l.id === spot.id) || activeLm;
          const isActive = spot.id === activeLm.id;
          return `
            <button
              type="button"
              class="map-hotspot ${isActive ? 'active' : ''} ${spot.pulse ? 'map-hotspot-featured' : ''}"
              data-id="${spot.id}"
              aria-label="#${spot.id} ${lm.name[lang] || lm.name['zh-TW']}"
              title="#${spot.id} ${lm.name[lang] || lm.name['zh-TW']}"
              style="left: ${spot.x}%; top: ${spot.y}%; --pin-delay: ${200 + idx * 45}ms;"
            >
              ${spot.pulse ? '<span class="map-hotspot-pulse"></span>' : ''}
              <span class="hotspot-ring-active"></span>
            </button>
          `;
        }).join('')}
      `
          : `
        <!-- Pure-Black 2D Architectural Floor Plan (1-20 Legend + Restrooms + Streets) -->
        <div class="map-floorplan-stage">
          <img src="./assets/track1/05-floorplan-2d.jpg" alt="臺南孔廟 2D 建築動線平面圖與全區 20 景圖例" class="map-floorplan-img" />
        </div>
      `
      }

      <!-- Middle Pure-Black Transparent Dock: Selected Landmark Info & In-Place Yayue 13 Bar -->
      <div class="map-mid-dock">
        <div class="map-egg-ribbon">
          <div class="map-egg-text">
            <strong>#${activeLm.id} ${activeLm.name[lang] || activeLm.name['zh-TW']}</strong> ·
            ${
              activeEgg
                ? `${activeEgg.label[lang] || activeEgg.label['zh-TW']}：${activeEgg.detail[lang] || activeEgg.detail['zh-TW']}`
                : activeLm.desc[lang] || activeLm.desc['zh-TW']
            }
          </div>
          <div style="display: flex; flex-direction: column; gap: 0.45cqh; flex-shrink: 0;">
            <div style="display: flex; gap: 0.8cqw;">
              <button type="button" class="egg-chip active" id="btn-enter-dacheng" style="font-size: 2cqw; padding: 0.42cqh 1.4cqw; background: linear-gradient(135deg, rgba(200,16,46,0.9), rgba(145,12,34,0.94)); color: #fff; border-color: var(--color-ritual-gold); font-weight: 700;">
                ✦ #9 大成殿特色 ▸
              </button>
              <button type="button" class="egg-chip" id="btn-enter-minglun" style="font-size: 2cqw; padding: 0.42cqh 1.4cqw; background: linear-gradient(135deg, rgba(229,185,92,0.92), rgba(182,128,38,0.95)); color: #160e04; font-weight: 700;">
                ✦ #4 明倫堂特色 ▸
              </button>
            </div>
            <div style="display: flex; gap: 0.8cqw;">
              <button type="button" class="egg-chip" id="btn-map-listen" style="font-size: 1.95cqw; padding: 0.38cqh 1.3cqw; background: rgba(255,255,255,0.08); color: #ffe8a3; border-color: rgba(229,185,92,0.65); font-weight: 600;">
                🔊 聽禮虎解說
              </button>
              <button type="button" class="egg-chip" id="btn-go-plaques" style="font-size: 1.95cqw; padding: 0.38cqh 1.3cqw;">
                ✦ ${t(lang, 'btnPlaques')}
              </button>
              ${
                activeLm.easterEggs.length > 1
                  ? `<button type="button" class="egg-chip" id="btn-cycle-egg" style="font-size: 1.95cqw; padding: 0.38cqh 1.2cqw;">彩蛋 ↻</button>`
                  : ''
              }
            </div>
          </div>
        </div>

        <!-- In-Place Expandable Yayue 13-Tone Audio Bar (Height 0 -> 72px, 350ms) -->
        <div class="yayue-bar-wrap ${appState.yayueBarOpen ? 'open' : ''}" id="yayue-bar-wrap">
          <div class="yayue-player-bar">
            <button type="button" class="yayue-play-btn" id="btn-yayue-play" aria-label="播放或暫停雅樂十三音">
              ${yayueStatus.isPlaying ? '❚❚' : '▶'}
            </button>
            <div class="yayue-meta">
              <div class="yayue-title-row">
                <strong>${t(lang, 'yayueTrackTitle')}</strong>
                <span class="yayue-time" id="yayue-time-label">${formatTime(yayueStatus.currentTime)} / ${formatTime(yayueStatus.duration)}</span>
              </div>
              <div class="yayue-progress-track">
                <div class="yayue-progress-fill" id="yayue-progress-fill" style="width: ${yayueStatus.percent}%"></div>
              </div>
            </div>
            <div class="eq-bars ${yayueStatus.isPlaying ? 'playing' : ''}" id="yayue-eq-bars" aria-hidden="true">
              <span class="eq-bar"></span>
              <span class="eq-bar"></span>
              <span class="eq-bar"></span>
              <span class="eq-bar"></span>
              <span class="eq-bar"></span>
              <span class="eq-bar"></span>
            </div>
          </div>
        </div>
      </div>

      <!-- Bottom Native Transparent OLED Card + Live Animated Li-Ho Mascot (greet.mp4 / eureka.mp4) -->
      <div class="map-v9-bottom-card">
        <div class="map-v9-card-left">
          <div class="map-v9-card-title">${vLabels.cardTitle}</div>
          <div class="map-v9-card-divider" aria-hidden="true"><span>❖</span></div>
          <div class="map-v9-card-actions">
            <button type="button" class="map-v9-btn map-v9-btn-red" id="btn-toggle-yayue">
              ${t(lang, 'btnYayue')}
            </button>
            <button type="button" class="map-v9-btn map-v9-btn-blue" id="btn-go-liuyi">
              ${t(lang, 'btnLiuyi')}
            </button>
          </div>
        </div>
        <button type="button" class="map-v9-liho-trigger" id="btn-map-liho-ai" title="${vLabels.tapHint}" aria-label="${vLabels.tapHint}">
          ${renderLihoMotionHtml({
            id: 'map-liho-video',
            clip: appState.selectedEggId ? 'eureka' : 'greet',
            loop: true,
            sfx: false,
            className: 'map-v9-liho-video',
          })}
        </button>
      </div>
    </div>
  `;

  activateLihoMotion(container);

  // Switch between 3D Aerial View & 2D Floor Plan
  const btn3d = container.querySelector('#btn-map-3d');
  const btn2d = container.querySelector('#btn-map-2d');
  if (btn3d) {
    btn3d.addEventListener('click', () => {
      if (appState.mapViewMode === '3d') return;
      playBronzeBell(659.25, 0.7, 0.1);
      setState({ mapViewMode: '3d' });
    });
  }
  if (btn2d) {
    btn2d.addEventListener('click', () => {
      if (appState.mapViewMode === '2d') return;
      playBronzeBell(587.33, 0.7, 0.1);
      setState({ mapViewMode: '2d' });
    });
  }

  // Tapping animated Li-Ho opens Ask Li-Ho AI Concierge directly!
  const lihoBtn = container.querySelector('#btn-map-liho-ai');
  if (lihoBtn) {
    lihoBtn.addEventListener('click', () => {
      playBronzeBell(698.46, 0.8, 0.12);
      openAiConcierge();
    });
  }

  // On-demand visitor narration button (quiet by default until tapped!)
  const activeVoiceId =
    (appState.selectedEggId && EGG_VOICE_LINE[appState.selectedEggId]) ||
    LANDMARK_VOICE_LINE[activeLm.id] ||
    'map_dacheng';

  const listenBtn = container.querySelector('#btn-map-listen');
  const mapLihoVideo = container.querySelector('#map-liho-video');
  const syncListenBtn = () => {
    const snap = lihoVoice.getStatus();
    const isThis = snap.speaking && snap.lineId === activeVoiceId;
    listenBtn.textContent = isThis ? (snap.paused ? '▶ 繼續解說' : '⏸ 暫停解說') : '🔊 聽禮虎解說';
  };
  const unsubVoice = lihoVoice.subscribe(syncListenBtn);
  syncListenBtn();

  if (lihoVoice.autoNarrate && !appState.yayueBarOpen) {
    lihoVoice.speakLine(activeVoiceId, null, { lang });
  }

  listenBtn.addEventListener('click', () => {
    yayuePlayer.pause();
    if (mapLihoVideo) switchLihoMotion(mapLihoVideo, 'eureka', { loop: true, sfx: false });
    lihoVoice.toggleLine(activeVoiceId, null, { lang });
  });

  // Smooth Exit Transition (350ms) to Dedicated Building Sub-Pages or Media Views
  const leaveTo = (target, extra = {}) => {
    lihoVoice.stop();
    yayuePlayer.pause();
    const screenEl = container.querySelector('#t1-map-screen');
    if (screenEl) {
      screenEl.style.transition = 'opacity 350ms cubic-bezier(0.22, 1, 0.36, 1), transform 350ms cubic-bezier(0.22, 1, 0.36, 1)';
      screenEl.style.opacity = '0';
      screenEl.style.transform = 'scale(0.95)';
    }
    setTimeout(() => navigate(target, extra), 340);
  };

  const enterBuildingPage = (buildingId, landmarkId, defaultFeatureId) => {
    playBronzeBell(587.33, 1.0, 0.14);
    leaveTo(SCREENS.T1_BUILDING_DETAIL, {
      activeBuildingId: buildingId,
      activeFeatureId: defaultFeatureId,
      selectedLandmarkId: landmarkId,
      yayueBarOpen: false,
      t1ReturnScreen: SCREENS.T1_MAP,
    });
  };

  // Bind Map Landmarks: #9 大成殿 & #4 明倫堂 transition straight into dedicated building sub-pages!
  container.querySelectorAll('.map-hotspot').forEach((pin) => {
    pin.addEventListener('click', () => {
      const id = Number(pin.dataset.id);
      if (id === 9) {
        enterBuildingPage('dacheng', 9, 'tongtian');
        return;
      }
      if (id === 4) {
        enterBuildingPage('minglun', 4, 'plaque');
        return;
      }
      lihoVoice.stop();
      yayuePlayer.pause();
      appState.yayueBarOpen = false;
      playBronzeBell(587.33, 0.9, 0.12);
      setState({ selectedLandmarkId: id, selectedEggId: null });
    });
  });

  container.querySelector('#btn-enter-dacheng').addEventListener('click', () => {
    enterBuildingPage('dacheng', 9, 'tongtian');
  });

  container.querySelector('#btn-enter-minglun').addEventListener('click', () => {
    enterBuildingPage('minglun', 4, 'plaque');
  });

  // Cycle Architecture Easter Eggs (通天筒 <-> 屋脊鴟鴞)
  const cycleBtn = container.querySelector('#btn-cycle-egg');
  if (cycleBtn && activeLm.easterEggs.length > 1) {
    cycleBtn.addEventListener('click', () => {
      const curIdx = activeLm.easterEggs.findIndex((e) => e.id === (activeEgg && activeEgg.id));
      const nextEgg = activeLm.easterEggs[(curIdx + 1) % activeLm.easterEggs.length];
      lihoVoice.stop();
      yayuePlayer.pause();
      appState.yayueBarOpen = false;
      playBronzeBell(783.99, 0.7, 0.1);
      setState({ selectedEggId: nextEgg.id });
    });
  }

  // Sync Yayue Player UI
  const updateYayueDom = (status) => {
    const playBtn = container.querySelector('#btn-yayue-play');
    const eq = container.querySelector('#yayue-eq-bars');
    const fill = container.querySelector('#yayue-progress-fill');
    const timeLabel = container.querySelector('#yayue-time-label');
    if (!playBtn) return;
    playBtn.textContent = status.isPlaying ? '❚❚' : '▶';
    eq.classList.toggle('playing', status.isPlaying);
    fill.style.width = `${status.percent}%`;
    timeLabel.textContent = `${formatTime(status.currentTime)} / ${formatTime(status.duration)}`;
  };

  if (appState.yayueBarOpen) {
    yayuePlayer.onUpdate = updateYayueDom;
  }

  container.querySelector('#btn-toggle-yayue').addEventListener('click', () => {
    const wrap = container.querySelector('#yayue-bar-wrap');
    const nextOpen = !appState.yayueBarOpen;
    appState.yayueBarOpen = nextOpen;
    wrap.classList.toggle('open', nextOpen);
    if (nextOpen) {
      lihoVoice.stop();
      yayuePlayer.start(updateYayueDom);
    } else {
      yayuePlayer.pause();
    }
  });

  container.querySelector('#btn-yayue-play').addEventListener('click', () => {
    yayuePlayer.toggle(updateYayueDom);
  });

  container.querySelector('#btn-go-plaques').addEventListener('click', () => {
    playBronzeBell(523.25, 1.1, 0.14);
    leaveTo(SCREENS.T1_PLAQUES, { plaqueIndex: 0, plaqueDirection: 'init', t1ReturnScreen: SCREENS.T1_MAP });
  });

  container.querySelector('#btn-go-liuyi').addEventListener('click', () => {
    playBronzeBell(440, 1.1, 0.14);
    leaveTo(SCREENS.T1_LIUYI, { t1ReturnScreen: SCREENS.T1_MAP });
  });

  return () => {
    unsubVoice();
    yayuePlayer.onUpdate = null;
  };
}
