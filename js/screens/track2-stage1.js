/* ==========================================================================
   Track 2 — Stage 1: 古禮相迎 (Ancient Etiquette + Li-Ho Silhouette Capture)
   - Unified Pure-Black Transparent OLED Aesthetic
   - Follows PPT Slides 11 & 14: Situational Quiz -> Tianyi Silhouette 3s Capture
   - Photo stored in Zero-Storage RAM buffer for Stage 4 Omamori synthesis
   ========================================================================== */

import { SCREENS, appState, navigate, setState, storeRamPhoto } from '../core/state.js';
import { t } from '../core/i18n.js';
import { STAGE1_QUIZ_OPTIONS } from '../core/temple-data.js';
import { playBronzeBell, playWoodenYuStrike } from '../core/audio-engine.js';
import { lihoVoice } from '../core/liho-voice.js';
import { startCamera, stopCamera, captureFrameToRam, renderMockVisitorScene } from '../core/media-privacy.js';
import { renderTrack2FooterHtml } from './track2-footer.js';
import { renderStageBriefing, renderHelpPillHtml, bindHelpPill } from './track2-briefing.js';
import { renderLihoMotionHtml, activateLihoMotion, switchLihoMotion } from '../components/liho-motion.js';

function buildTianyiSilhouetteSvg() {
  return `
    <svg class="silhouette-svg" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <!-- Golden Dashed Tianyi (Sky Bow) Guide Outline -->
      <path
        d="M145 480 L145 315 C110 275 82 215 110 155 C135 102 175 68 200 48 C225 68 265 102 290 155 C318 215 290 275 255 315 L255 480"
        fill="rgba(229, 185, 92, 0.12)"
        stroke="#FFE599"
        stroke-width="3.5"
        stroke-dasharray="10 7"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <!-- Head Alignment Circle -->
      <circle cx="200" cy="186" r="46" fill="none" stroke="rgba(255,229,153,0.65)" stroke-width="2" stroke-dasharray="6 5"/>
      <!-- Hands Above Forehead Target -->
      <circle cx="200" cy="68" r="22" fill="rgba(200,16,46,0.35)" stroke="#FFE599" stroke-width="2.5"/>
      <text x="200" y="73" fill="#FFE599" font-size="14" font-weight="700" text-anchor="middle">天揖</text>
    </svg>
  `;
}

export function renderTrack2Stage1(container, { showToast }) {
  const lang = appState.lang;
  const step = appState.stage1Step || 'quiz';
  if (step === 'quiz' && !appState.seals.etiquette && !(appState.stageBriefed && appState.stageBriefed.s1)) {
    return renderStageBriefing(container, 's1');
  }
  let countdownTimer = null;

  const cleanup = () => {
    clearInterval(countdownTimer);
    stopCamera();
  };

  if (step === 'quiz') {
    container.innerHTML = `
      <div class="t2-screen">
        <div class="t2-stage-header">
          <div class="t2-stage-kicker-row">
            <span class="t2-stage-kicker">${t(lang, 'stage1Kicker')}</span>
            ${renderHelpPillHtml(lang)}
          </div>
          <h2 class="t2-stage-title">${t(lang, 'stage1Title')}</h2>
          <p class="t2-stage-sub">${t(lang, 'stage1Sub')}</p>
        </div>

        <div class="glass-card" style="padding: 2cqh 4cqw; text-align: center;">
          ${renderLihoMotionHtml({
            id: 's1-quiz-liho',
            clip: 'read_analects',
            loop: true,
            sfx: false,
            className: 't2-liho-quiz-video',
          })}
          <p style="font-family: var(--font-display); font-size: 4.1cqw; line-height: 1.5; color: #ffe8a3;">
            ${t(lang, 'stage1Question')}
          </p>
          <button type="button" class="egg-chip" id="btn-s1-listen" style="margin-top: 1cqh;">🔊 聽禮虎唸題</button>
        </div>

        <div class="quiz-options">
          ${STAGE1_QUIZ_OPTIONS.map(
            (opt, i) => `
            <button type="button" class="quiz-opt-btn" data-id="${opt.id}" data-correct="${opt.correct}" style="--delay: ${80 + i * 90}ms">
              <div>
                <span class="quiz-opt-title">${opt.title[lang] || opt.title['zh-TW']}</span>
                <span class="quiz-opt-sub">${opt.sub[lang] || opt.sub['zh-TW']}</span>
              </div>
              <span style="font-size: 4.2cqw; color: var(--color-ritual-gold);">→</span>
            </button>
          `
          ).join('')}
        </div>

        ${renderTrack2FooterHtml()}
      </div>
    `;

    activateLihoMotion(container);
    bindHelpPill(container, 's1');
    const quizLiho = container.querySelector('#s1-quiz-liho');
    let resetQuizTimer = null;

    container.querySelector('#btn-s1-listen').addEventListener('click', () => {
      lihoVoice.toggleLine('t2_s1_intro', null, { lang });
    });

    container.querySelectorAll('.quiz-opt-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const isCorrect = btn.dataset.correct === 'true';
        clearTimeout(resetQuizTimer);
        if (isCorrect) {
          btn.classList.add('correct');
          playBronzeBell(523.25, 1.4, 0.2);
          switchLihoMotion(quizLiho, 'correct', { loop: false, sfx: true, sfxVol: 0.45, restartIfSame: true });
          setTimeout(() => {
            setState({ stage1Step: 'pose' });
          }, 920);
        } else {
          btn.classList.add('wrong');
          playWoodenYuStrike();
          switchLihoMotion(quizLiho, 'wrong', { loop: false, sfx: true, sfxVol: 0.45, restartIfSame: true });
          showToast(t(lang, 'toastWrongOpt'));
          setTimeout(() => btn.classList.remove('wrong'), 700);
          resetQuizTimer = setTimeout(() => {
            switchLihoMotion(quizLiho, 'read_analects', { loop: true, sfx: false });
          }, 1600);
        }
      });
    });

    return cleanup;
  }

  if (step === 'pose') {
    container.innerHTML = `
      <div class="t2-screen">
        <div class="t2-stage-header">
          <span class="t2-stage-kicker">${t(lang, 'stage1Kicker')}</span>
          <h2 class="t2-stage-title">${t(lang, 'stage1PoseTitle')}</h2>
        </div>

        <div class="camera-frame">
          <video id="s1-video" class="camera-video hidden" playsinline muted></video>
          <canvas id="s1-mock-canvas" class="camera-mock-canvas" width="640" height="800"></canvas>
          ${buildTianyiSilhouetteSvg()}
          <div id="s1-countdown" class="countdown-num hidden">3</div>
          <div id="s1-flash" class="shutter-flash"></div>
        </div>

        <div class="glass-card pose-guide-strip">
          <img src="./assets/liho/tianyi-bow.png" alt="禮虎天揖示範" />
          <div style="flex: 1;">
            <p style="font-size: 2.8cqw; line-height: 1.5; color: #ffffff; margin-bottom: 1.2cqh;">
              ${t(lang, 'stage1PoseHint')}
            </p>
            <button type="button" class="cta-btn cta-gold" id="btn-s1-capture" style="width: 100%;">
              📸 ${t(lang, 'btnStartCapture')}
            </button>
          </div>
        </div>

        ${renderTrack2FooterHtml()}
      </div>
    `;

    const videoEl = container.querySelector('#s1-video');
    const mockCanvas = container.querySelector('#s1-mock-canvas');
    renderMockVisitorScene(mockCanvas);

    // Try real webcam; seamlessly keep Dacheng Hall simulated canvas if unavailable
    startCamera(videoEl).then(({ live }) => {
      if (live && videoEl) {
        videoEl.classList.remove('hidden');
        mockCanvas.classList.add('hidden');
      } else {
        // Re-render once Dacheng backdrop finishes loading
        setTimeout(() => renderMockVisitorScene(mockCanvas), 200);
      }
    });

    const captureBtn = container.querySelector('#btn-s1-capture');
    const countdownEl = container.querySelector('#s1-countdown');
    const flashEl = container.querySelector('#s1-flash');

    captureBtn.addEventListener('click', () => {
      captureBtn.disabled = true;
      let count = 3;
      countdownEl.textContent = String(count);
      countdownEl.classList.remove('hidden');
      playBronzeBell(440, 0.8, 0.14);

      countdownTimer = setInterval(() => {
        count -= 1;
        if (count > 0) {
          countdownEl.textContent = String(count);
          playBronzeBell(440 + (3 - count) * 60, 0.8, 0.14);
        } else {
          clearInterval(countdownTimer);
          countdownEl.classList.add('hidden');
          flashEl.classList.add('fire');
          playBronzeBell(659.25, 1.8, 0.22);

          const dataUrl = captureFrameToRam(videoEl, mockCanvas);
          stopCamera();
          storeRamPhoto('stage1', dataUrl);

          const nextScore = appState.seals.etiquette ? appState.score : appState.score + 100;
          appState.seals.etiquette = true;

          setTimeout(() => {
            setState({ score: nextScore, stage1Step: 'award' });
          }, 420);
        }
      }, 900);
    });

    return cleanup;
  }

  // Step 3: Award 知禮印
  const captured = appState.ramBuffer.stage1PhotoUrl;
  container.innerHTML = `
    <div class="t2-screen">
      <div class="t2-stage-header">
        <span class="t2-stage-kicker">${t(lang, 'stage1Kicker')}</span>
        <h2 class="t2-stage-title">${t(lang, 'stage1AwardTitle')}</h2>
      </div>

      <div class="glass-card seal-award-card">
        <div style="display: flex; align-items: center; justify-content: center; gap: 4cqw; width: 100%;">
          ${
            captured
              ? `<img src="${captured}" alt="作揖留影" style="width: 30cqw; aspect-ratio: 4/5; object-fit: cover; border-radius: 2cqw; border: 2px solid var(--color-ritual-gold);" />`
              : ''
          }
          ${renderLihoMotionHtml({
            id: 's1-seal-video',
            clip: 'seal_zhili',
            loop: false,
            sfx: true,
            sfxVol: 0.45,
            className: 't2-seal-award-video',
            style: 'width: 42cqw; height: 24cqh;',
          })}
        </div>
        <p style="font-size: 2.8cqw; line-height: 1.55; color: var(--color-ivory-text);">
          ${t(lang, 'stage1AwardDesc')}
        </p>
        <div style="display: flex; align-items: center; gap: 3cqw; width: 100%;">
          <span class="pill-btn pill-gold-mini" style="font-size: 2.5cqw; padding: 0.8cqh 2.6cqw; pointer-events: none;">${t(lang, 'sealEtiquette')} +100</span>
          <button type="button" class="cta-btn cta-red" id="btn-to-stage2" style="flex: 1;">
            ${t(lang, 'btnGoStage2')}
          </button>
        </div>
      </div>

      ${renderTrack2FooterHtml()}
    </div>
  `;
  activateLihoMotion(container);

  // Play authentic official Neo_子墨_穩健 MP3 ("哇，這記作揖姿勢真標準...")
  lihoVoice.speakLine('t2_s1_award', null, { lang });

  container.querySelector('#btn-to-stage2').addEventListener('click', () => {
    playBronzeBell(523.25, 1.1, 0.14);
    navigate(SCREENS.T2_S2_BIANCHONG);
  });

  return cleanup;
}
