/* ==========================================================================
   Track 2 — Stage 3: 杏壇朗朗 (Analects Voice Relay + 8s Noisy Fallback)
   - Beamforming voice listening + animated 6-bar red-gold waveform
   - 8-second timer OR simulated high ambient noise auto-highlights 3 touch cards
   - Horizontal fly-white calligraphy reveal + modern wisdom insight -> 明思印
   ========================================================================== */

import { SCREENS, appState, navigate, setState } from '../core/state.js';
import { t } from '../core/i18n.js';
import { ANALECTS_BANK } from '../core/temple-data.js';
import { playBronzeBell, playWoodenYuStrike } from '../core/audio-engine.js';
import { lihoVoice } from '../core/liho-voice.js';
import { startVoiceRecognition } from '../core/media-privacy.js';
import { renderTrack2FooterHtml } from './track2-footer.js';

export function renderTrack2Stage3(container, { showToast }) {
  const lang = appState.lang;
  const item = ANALECTS_BANK[appState.stage3PromptIndex % ANALECTS_BANK.length];
  let solved = appState.seals.wisdom;
  let fallbackTriggered = appState.simHighNoise;
  let fallbackCountdown = 8;
  let fallbackTimer = null;
  let stopRecognition = null;

  const cleanup = () => {
    clearInterval(fallbackTimer);
    if (stopRecognition) stopRecognition();
  };

  container.innerHTML = `
    <div class="t2-screen">
      <div class="t2-stage-header">
        <span class="t2-stage-kicker">${t(lang, 'stage3Kicker')}</span>
        <h2 class="t2-stage-title">${t(lang, 'stage3Title')}</h2>
        <p class="t2-stage-sub">${t(lang, 'stage3Sub')}</p>
      </div>

      <!-- Transparent OLED Ink Scroll -->
      <div class="analects-scroll">
        <div class="analects-prompt-text">${item.prompt[lang] || item.prompt['zh-TW']}</div>
        ${
          solved
            ? `<div class="analects-answer-reveal">${item.answer[lang] || item.answer['zh-TW']}</div>`
            : `
          <div class="voice-meter-box">
            <div class="eq-bars playing" id="s3-eq" style="height: 36px;">
              <span class="eq-bar"></span><span class="eq-bar"></span>
              <span class="eq-bar"></span><span class="eq-bar"></span>
              <span class="eq-bar"></span><span class="eq-bar"></span>
            </div>
            <span id="s3-voice-status" class="fallback-notice">
              ${fallbackTriggered ? t(lang, 'voiceFallback') : `${t(lang, 'voiceListening')} (${fallbackCountdown}s)`}
            </span>
            <div style="display: flex; gap: 2cqw; margin-top: 0.6cqh;">
              <button type="button" class="pill-btn pill-red" id="btn-s3-sim-speak" style="font-size: 2.35cqw; padding: 0.7cqh 2.8cqw;">
                🎙 ${t(lang, 'btnSimSpeak')}
              </button>
            </div>
          </div>
        `
        }
      </div>

      <!-- Middle Golden Touch Zone: 3 Fallback Choice Cards OR Wisdom Reveal -->
      ${
        solved
          ? `
        <div class="glass-card-indigo seal-award-card" style="padding: 2.2cqh 3.8cqw;">
          <div style="display: flex; align-items: center; gap: 3cqw; text-align: left; width: 100%;">
            <img src="./assets/liho/scholar-book.png" alt="禮虎讀論語" style="width: 22cqw; flex-shrink: 0;" />
            <div>
              <span style="font-size: 2.5cqw; color: var(--color-ritual-gold); font-weight: 700;">${t(lang, 'wisdomLabel')}</span>
              <p style="font-size: 2.75cqw; line-height: 1.55; color: var(--color-ivory-text); margin-top: 0.5cqh;">
                ${item.wisdom[lang] || item.wisdom['zh-TW']}
              </p>
            </div>
          </div>
          <div style="display: flex; align-items: center; gap: 3cqw; width: 100%;">
            <div class="seal-stamp-big" style="width: 15cqw; height: 15cqw; background: var(--glass-indigo); font-size: 4.4cqw; flex-shrink: 0;">
              <span>${t(lang, 'sealWisdom')}</span>
              <span style="font-size: 1.8cqw; color: #ffe8a3;">+100</span>
            </div>
            <button type="button" class="cta-btn cta-gold" id="btn-to-stage4" style="flex: 1;">
              ${t(lang, 'btnGoStage4')}
            </button>
          </div>
        </div>
      `
          : `
        <div class="quiz-options" id="s3-choices">
          ${item.choices
            .map(
              (c, i) => `
            <button
              type="button"
              class="quiz-opt-btn ${fallbackTriggered ? 'fallback-highlighted' : ''}"
              data-correct="${c.correct}"
              style="--delay: ${80 + i * 80}ms; ${fallbackTriggered ? 'border-color: #ffe8a3; box-shadow: 0 0 18px rgba(229,185,92,0.45);' : ''}"
            >
              <span class="quiz-opt-title" style="font-size: 3.5cqw;">${c.label[lang] || c.label['zh-TW']}</span>
              <span style="font-size: 3.6cqw; color: var(--color-ritual-gold);">✦</span>
            </button>
          `
            )
            .join('')}
        </div>
      `
      }

      ${renderTrack2FooterHtml()}
    </div>
  `;

  const completeStage3 = () => {
    if (solved) return;
    solved = true;
    cleanup();
    playBronzeBell(523.25, 1.8, 0.2);
    playBronzeBell(659.25, 1.8, 0.16);
    appState.seals.wisdom = true;
    setState({ score: appState.score + 100 });
  };

  if (!solved) {
    // Start real browser voice recognition
    stopRecognition = startVoiceRecognition(lang, item.keywords, {
      onMatch: () => completeStage3(),
      onError: () => {
        // Gracefully remain interactive with 8s timer + touch cards
      },
    });

    // 8-second resilient noisy-environment fallback timer
    if (!fallbackTriggered) {
      fallbackTimer = setInterval(() => {
        fallbackCountdown -= 1;
        const statusEl = container.querySelector('#s3-voice-status');
        if (fallbackCountdown <= 0 || appState.simHighNoise) {
          clearInterval(fallbackTimer);
          fallbackTriggered = true;
          if (statusEl) statusEl.textContent = t(lang, 'voiceFallback');
          container.querySelectorAll('#s3-choices .quiz-opt-btn').forEach((btn) => {
            btn.style.borderColor = '#ffe8a3';
            btn.style.boxShadow = '0 0 20px rgba(229, 185, 92, 0.5)';
          });
        } else if (statusEl) {
          statusEl.textContent = `${t(lang, 'voiceListening')} (${fallbackCountdown}s)`;
        }
      }, 1000);
    }

    container.querySelector('#btn-s3-sim-speak').addEventListener('click', () => {
      completeStage3();
    });

    container.querySelectorAll('#s3-choices .quiz-opt-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.correct === 'true') {
          btn.classList.add('correct');
          setTimeout(completeStage3, 280);
        } else {
          btn.classList.add('wrong');
          playWoodenYuStrike();
          showToast(t(lang, 'stage3Sub'));
          setTimeout(() => btn.classList.remove('wrong'), 650);
        }
      });
    });
  } else {
    lihoVoice.speakLine('t2_s3_award', null, { lang });
    container.querySelector('#btn-to-stage4').addEventListener('click', () => {
      playBronzeBell(659.25, 1.2, 0.15);
      navigate(SCREENS.T2_S4_OMAMORI, { stage4Step: 'confirm' });
    });
  }

  return cleanup;
}
