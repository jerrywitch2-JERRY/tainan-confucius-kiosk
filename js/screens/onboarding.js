/* ==========================================================================
   Act 1: Onboarding & Entry Choreography (v4.0 Pure Transparent OLED + Short Sync)
   - State 0: 100% Pure #000000 Transparent Idle + subtle 3s bottom glow
   - State 1: Brushstroke handwriting reveal + short sync「有朋自遠方來，不亦樂乎！」
   - State 2: Official Li-Ho Welcome + concise ~5.5s「我是禮虎」self-intro + skip/pause
   - State 3 & 4: Clean, quiet, instant touch interaction (no nagging auto-narration)
   ========================================================================== */

import { SCREENS, appState, navigate, setLanguage, resetTrack2Progress } from '../core/state.js';
import { t } from '../core/i18n.js';
import { playBronzeBell } from '../core/audio-engine.js';
import { lihoVoice } from '../core/liho-voice.js';
import { renderLihoMotionHtml, activateLihoMotion } from '../components/liho-motion.js';

let activeTimers = [];
let s2LipSyncCache = null;

async function loadS2LipSyncData() {
  if (s2LipSyncCache) return s2LipSyncCache;
  try {
    const res = await fetch('./assets/liho/motion/welcome_lipsync.json?v=102');
    if (res.ok) {
      s2LipSyncCache = await res.json();
    }
  } catch {
    // Graceful fallback: video plays normally without mouth overlay
  }
  return s2LipSyncCache;
}

function drawLihoMouth2D(ctx, frameTuple, openness) {
  ctx.clearRect(0, 0, 1080, 1080);
  if (!frameTuple || openness < 0.08) return;

  const [cx, topY, spanW, _availH, modeInt] = frameTuple;
  const isFront = modeInt === 1;
  const mw = spanW * (isFront ? 0.72 : 0.68) * (0.8 + 0.22 * openness);
  const maxOpen = isFront ? 24.5 : 22.0;
  const mh = 6.5 + (maxOpen - 6.5) * Math.pow(openness, 0.95);
  const y0 = topY - 1.0;
  const x0 = cx - mw * 0.5;
  const x1 = cx + mw * 0.5;
  const y1 = y0 + mh;

  ctx.save();
  // D-shaped friendly smile cavity opening strictly BELOW all 3 white upper teeth (zero head distortion!)
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(cx, y0 - 2.6, x1, y0);
  ctx.bezierCurveTo(x1, y0 + mh * 0.88, cx + mw * 0.28, y1, cx, y1);
  ctx.bezierCurveTo(cx - mw * 0.28, y1, x0, y0 + mh * 0.88, x0, y0);
  ctx.closePath();

  ctx.fillStyle = 'rgba(138, 38, 42, 0.98)';
  ctx.fill();

  // Warm coral-pink tongue on open vowels, clipped cleanly inside the mouth cavity
  if (openness > 0.4 && mh >= 13.5) {
    ctx.save();
    ctx.clip();
    ctx.beginPath();
    ctx.ellipse(cx, y1 - mh * 0.16, mw * 0.28, mh * 0.28, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(228, 114, 108, 0.96)';
    ctx.fill();
    ctx.restore();
  }

  // Hand-drawn matching warm brown ink outline (#4E443B) along lower lip
  ctx.beginPath();
  ctx.moveTo(x1, y0);
  ctx.bezierCurveTo(x1, y0 + mh * 0.88, cx + mw * 0.28, y1, cx, y1);
  ctx.bezierCurveTo(cx - mw * 0.28, y1, x0, y0 + mh * 0.88, x0, y0);
  ctx.strokeStyle = '#4E443B';
  ctx.lineWidth = 4.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Subtle upper lip shadow right beneath the 3 white teeth
  ctx.beginPath();
  ctx.moveTo(x0 + 2, y0);
  ctx.quadraticCurveTo(cx, y0 - 2.2, x1 - 2, y0);
  ctx.strokeStyle = 'rgba(78, 68, 59, 0.78)';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.restore();
}

function clearActTimers() {
  activeTimers.forEach(clearTimeout);
  activeTimers = [];
}

export function renderState0Idle(container) {
  clearActTimers();
  lihoVoice.stop();

  let armed = false;
  activeTimers.push(
    setTimeout(() => {
      armed = true;
    }, 900)
  );

  container.innerHTML = `
    <div class="screen-idle" id="idle-trigger" role="button" tabindex="0" aria-label="靠近 1.5m 自動喚醒">
      <div class="idle-bottom-glow"></div>
      <div class="idle-hint-micro">${t(appState.lang, 'idleHint')}</div>
    </div>
  `;

  const trigger = container.querySelector('#idle-trigger');
  const wake = () => {
    clearActTimers();
    lihoVoice.unlockAudio();
    playBronzeBell(523.25, 1.4, 0.12);
    navigate(SCREENS.S1_CALLIGRAPHY);
  };

  trigger.addEventListener('click', wake);
  trigger.addEventListener('mouseenter', () => {
    if (armed) wake();
  });

  return () => clearActTimers();
}

export function renderState1Calligraphy(container) {
  clearActTimers();

  container.innerHTML = `
    <div class="calligraphy-art-wrap" id="calligraphy-stage" role="button" tabindex="0" aria-label="有朋自遠方來 不亦樂乎 書法手寫動畫">
      <button type="button" class="skip-pill-btn" id="btn-s1-skip">略過 ⏭</button>

      <img
        id="cal-img-right"
        src="./assets/track1/01-wake-calligraphy.jpg"
        alt="有朋自遠方來"
        class="cal-col-img cal-col-right"
      />
      <span class="brush-tip brush-tip-right" aria-hidden="true"></span>

      <img
        id="cal-img-left"
        src="./assets/track1/01-wake-calligraphy.jpg"
        alt="不亦樂乎"
        class="cal-col-img cal-col-left"
      />
      <span class="brush-tip brush-tip-left" aria-hidden="true"></span>
    </div>
  `;

  const stage = container.querySelector('#calligraphy-stage');
  const rightImg = container.querySelector('#cal-img-right');
  let leaving = false;
  let started = false;

  const proceed = () => {
    if (leaving) return;
    leaving = true;
    clearActTimers();
    lihoVoice.stop();
    if (stage) stage.classList.add('exiting');
    activeTimers.push(
      setTimeout(() => {
        navigate(SCREENS.S2_LIHO_WELCOME);
      }, 300)
    );
  };

  const beginHandwriting = () => {
    if (started || leaving) return;
    started = true;
    void stage.offsetWidth;
    stage.classList.add('writing');

    activeTimers.push(setTimeout(() => playBronzeBell(392.0, 1.8, 0.08), 120));
    activeTimers.push(setTimeout(() => playBronzeBell(440.0, 1.8, 0.08), 1720));

    const brushDonePromise = new Promise((res) => {
      activeTimers.push(setTimeout(res, 3200));
    });
    // Speak immediately inside gesture chain so browser autoplay never blocks audio!
    const voiceDonePromise = lihoVoice.speakLine('s1_wake', null, { lang: appState.lang });

    Promise.all([brushDonePromise, voiceDonePromise]).then(([, voiceRes]) => {
      if (!leaving && !(voiceRes && voiceRes.interrupted)) {
        activeTimers.push(setTimeout(proceed, 1000));
      }
    });
  };

  if (rightImg.complete && rightImg.naturalWidth > 0) {
    requestAnimationFrame(beginHandwriting);
  } else {
    rightImg.addEventListener('load', () => requestAnimationFrame(beginHandwriting), { once: true });
    activeTimers.push(setTimeout(beginHandwriting, 350));
  }

  container.querySelector('#btn-s1-skip').addEventListener('click', (e) => {
    e.stopPropagation();
    proceed();
  });
  stage.addEventListener('click', proceed);

  return () => {
    clearActTimers();
    lihoVoice.stop();
  };
}

export function renderState2Welcome(container) {
  clearActTimers();

  container.innerHTML = `
    <div class="welcome-art-wrap" id="welcome-stage" role="button" tabindex="0" aria-label="禮虎自我介紹與歡迎參觀">
      <button type="button" class="skip-pill-btn" id="btn-s2-skip">略過 ⏭</button>
      <div class="s2-welcome-motion-stage">
        <div class="s2-welcome-box">
          ${renderLihoMotionHtml({
            id: 's2-welcome-video',
            clip: 'welcome',
            loop: false,
            sfx: true,
            sfxVol: 0.36,
            className: 's2-welcome-video',
          })}
          <canvas
            id="s2-lipsync-canvas"
            class="s2-lipsync-canvas"
            width="1080"
            height="1080"
            aria-hidden="true"
          ></canvas>
        </div>
      </div>
    </div>
  `;
  activateLihoMotion(container);

  const videoEl = container.querySelector('#s2-welcome-video');
  const lipCanvas = container.querySelector('#s2-lipsync-canvas');
  const lipCtx = lipCanvas ? lipCanvas.getContext('2d') : null;
  let lipRafId = null;
  let lipData = null;
  let smoothedOpen = 0;

  loadS2LipSyncData().then((d) => {
    lipData = d;
  });

  const tickLipSync = () => {
    if (!lipCtx || !videoEl || !videoEl.isConnected) return;
    if (lipData && lipData.frames && lipData.frames.length) {
      const fps = lipData.fps || 24;
      const snap = lihoVoice.getStatus();
      let targetOpen = 0;
      if (snap.speaking && !snap.paused && snap.lineId === 's2_intro') {
        const env = (lipData.envelopes && (lipData.envelopes[appState.lang] || lipData.envelopes['zh-TW'])) || [];
        if (env.length > 0) {
          const audioEl = lihoVoice.currentAudio;
          const idx =
            audioEl && Number.isFinite(audioEl.currentTime)
              ? Math.floor(audioEl.currentTime * fps)
              : Math.floor(((snap.progress || 0) / 100) * Math.max(1, env.length - 1));
          targetOpen = env[Math.min(env.length - 1, Math.max(0, idx))] || 0;
        }
      }
      smoothedOpen = targetOpen > smoothedOpen
        ? smoothedOpen * 0.25 + targetOpen * 0.75
        : smoothedOpen * 0.45 + targetOpen * 0.55;
      if (smoothedOpen < 0.06) smoothedOpen = 0;

      const vIdx = Math.min(
        lipData.frames.length - 1,
        Math.max(0, Math.floor((videoEl.currentTime || 0) * fps))
      );
      drawLihoMouth2D(lipCtx, lipData.frames[vIdx], smoothedOpen);
    }
    lipRafId = requestAnimationFrame(tickLipSync);
  };
  lipRafId = requestAnimationFrame(tickLipSync);

  let leaving = false;
  const proceed = () => {
    if (leaving) return;
    leaving = true;
    if (lipRafId) cancelAnimationFrame(lipRafId);
    clearActTimers();
    lihoVoice.stop();
    const wrap = container.querySelector('#welcome-stage');
    if (wrap) wrap.classList.add('exiting');
    activeTimers.push(
      setTimeout(() => {
        navigate(SCREENS.S3_LANG_SELECT);
      }, 300)
    );
  };

  activeTimers.push(
    setTimeout(() => {
      if (leaving) return;
      const minShowPromise = new Promise((res) => {
        activeTimers.push(setTimeout(res, 7400));
      });
      const voiceDonePromise = lihoVoice.speakLine('s2_intro', null, { lang: appState.lang });
      Promise.all([minShowPromise, voiceDonePromise]).then(([, res]) => {
        // Respect manual stop/close; auto-advance only on natural completion after full 8s welcome reveal
        if (!leaving && !(res && res.interrupted)) {
          activeTimers.push(setTimeout(proceed, 650));
        }
      });
    }, 240)
  );

  container.querySelector('#btn-s2-skip').addEventListener('click', (e) => {
    e.stopPropagation();
    proceed();
  });
  container.querySelector('#welcome-stage').addEventListener('click', proceed);

  return () => {
    if (lipRafId) cancelAnimationFrame(lipRafId);
    clearActTimers();
    lihoVoice.stop();
  };
}

export function renderState3LangSelect(container) {
  clearActTimers();
  lihoVoice.stop();

  const langSlices = [
    { code: 'zh-TW', label: '繁體中文', left: 9.2, top: 61.5, width: 39.2, height: 9.8 },
    { code: 'en', label: 'English', left: 51.6, top: 61.5, width: 39.2, height: 9.8 },
    { code: 'ja', label: '日本語', left: 9.2, top: 73.2, width: 39.2, height: 9.8 },
    { code: 'ko', label: '한국어', left: 51.6, top: 73.2, width: 39.2, height: 9.8 },
  ];

  container.innerHTML = `
    <div class="art-screen" id="lang-screen">
      <div class="art-liho-motion-dock s3-enter">
        ${renderLihoMotionHtml({
          id: 's3-wave-video',
          clip: 'wave',
          loop: true,
          sfx: false,
          className: 'art-liho-wave-video',
        })}
      </div>

      ${langSlices
        .map(
          (b, i) => `
        <button
          type="button"
          class="art-btn-slice art-blend stagger-lang"
          data-lang="${b.code}"
          aria-label="${b.label}"
          style="
            left: ${b.left}%;
            top: ${b.top}%;
            width: ${b.width}%;
            height: ${b.height}%;
            background-image: url('./assets/track1/03-lang-select.jpg');
            background-position: -${b.left}cqw -${b.top}cqh;
            --delay: ${140 + i * 80}ms;
          "
        ></button>
      `
        )
        .join('')}
    </div>
  `;
  activateLihoMotion(container);

  let locked = false;
  container.querySelectorAll('.art-btn-slice').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (locked) return;
      locked = true;
      const chosen = btn.dataset.lang;
      playBronzeBell(659.25, 1.0, 0.14);
      setLanguage(chosen);
      const screen = container.querySelector('#lang-screen');
      if (screen) screen.classList.add('exiting-lang');
      activeTimers.push(
        setTimeout(() => {
          navigate(SCREENS.S4_TRACK_HUB);
        }, 260)
      );
    });
  });

  return () => clearActTimers();
}

export function renderState4TrackHub(container) {
  clearActTimers();
  lihoVoice.stop();
  const lang = appState.lang;
  const isZh = lang === 'zh-TW';

  container.innerHTML = `
    <div class="art-screen" id="hub-screen">
      <div class="art-liho-motion-dock state4-dock s4-enter">
        ${renderLihoMotionHtml({
          id: 's4-wave-video',
          clip: 'wave',
          loop: true,
          sfx: false,
          className: 'art-liho-wave-video',
        })}
      </div>

      <button
        type="button"
        id="btn-enter-track1"
        class="art-btn-slice art-blend stagger-hub"
        aria-label="${t(lang, 'track1Title')}"
        style="
          left: 8.8%;
          top: 57.5%;
          width: 82.4%;
          height: 11.6%;
          background-image: url('./assets/track1/04-track-hub.jpg');
          background-position: -8.8cqw -57.5cqh;
          --delay: 90ms;
        "
      >
        ${!isZh ? `<span class="art-btn-i18n-overlay red-patch">${t(lang, 'track1Title')}</span>` : ''}
      </button>

      <button
        type="button"
        id="btn-enter-track2"
        class="art-btn-slice art-blend stagger-hub indigo-hover"
        aria-label="${t(lang, 'track2Title')}"
        style="
          left: 8.8%;
          top: 71.8%;
          width: 82.4%;
          height: 11.6%;
          background-image: url('./assets/track1/04-track-hub.jpg');
          background-position: -8.8cqw -71.8cqh;
          --delay: 210ms;
        "
      >
        ${!isZh ? `<span class="art-btn-i18n-overlay indigo-patch">${t(lang, 'track2Title')}</span>` : ''}
      </button>
    </div>
  `;
  activateLihoMotion(container);

  let leaving = false;
  const enterTrack = (targetScreen, isTrack2 = false) => {
    if (leaving) return;
    leaving = true;
    playBronzeBell(isTrack2 ? 440 : 523.25, 1.2, 0.15);
    const screen = container.querySelector('#hub-screen');
    if (screen) screen.classList.add('exiting-hub');
    activeTimers.push(
      setTimeout(() => {
        if (isTrack2) resetTrack2Progress();
        navigate(targetScreen);
      }, 350)
    );
  };

  container.querySelector('#btn-enter-track1').addEventListener('click', () => enterTrack(SCREENS.T1_MAP, false));
  container.querySelector('#btn-enter-track2').addEventListener('click', () => enterTrack(SCREENS.T2_S1_ETIQUETTE, true));

  return () => clearActTimers();
}
