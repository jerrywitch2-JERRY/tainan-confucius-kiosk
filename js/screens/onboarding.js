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

      <aside class="cal-colophon" aria-label="出處落款：論語學而">
        <span class="cal-colophon-text">《論語・學而》</span>
        <span class="cal-colophon-seal" aria-hidden="true">首學</span>
      </aside>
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
        ${renderLihoMotionHtml({
          id: 's2-welcome-video',
          clip: 'welcome',
          loop: false,
          sfx: true,
          sfxVol: 0.36,
          className: 's2-welcome-video',
        })}
      </div>
    </div>
  `;
  activateLihoMotion(container);

  let leaving = false;
  const proceed = () => {
    if (leaving) return;
    leaving = true;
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
