/* ==========================================================================
   Track 2 — Stage 2: 金石絲竹 (Authentic 16-Bell Qing Bronze Bianzhong)
   - Faithful recreation of Tainan Confucius Temple real museum Bianzhong:
     * Vermilion-lacquer solid wood upright posts + horizontal crossbeams
     * Upper 8 + Lower 8 = 16 antique dark-bronze nipple-boss bells (十二律＋四清聲)
     * Clear vertical bell pitch inscriptions preserved on every single bell
     * Top S-hook pendulum swing physics + Web Audio bronze bell partials
   ========================================================================== */

import { SCREENS, appState, navigate, setState } from '../core/state.js';
import { t } from '../core/i18n.js';
import { BIANZHONG_BELLS, BIANZHONG_MELODY } from '../core/temple-data.js';
import { playBronzeBell, playBellSequence } from '../core/audio-engine.js';
import { lihoVoice } from '../core/liho-voice.js';
import { renderTrack2FooterHtml } from './track2-footer.js';
import { renderStageBriefing, renderHelpPillHtml, bindHelpPill } from './track2-briefing.js';
import { renderLihoMotionHtml, activateLihoMotion } from '../components/liho-motion.js';

function renderBronzeBellSvg(bell) {
  // 3 rows x 3 protruding nipple bosses (乳釘/枚) on left & right panels, matching real Tainan Confucius Temple bells
  const leftCols = [16.5, 22.5, 28.5];
  const rightCols = [55.5, 61.5, 67.5];
  const bossRows = [44, 57, 70];

  const renderBoss = (cx, cy, side) => {
    const tipX = side === 'L' ? cx - 0.9 : cx + 0.9;
    return `
      <ellipse cx="${cx}" cy="${cy + 1.1}" rx="2.7" ry="2.3" fill="#171510" opacity="0.88"/>
      <ellipse cx="${cx}" cy="${cy}" rx="2.4" ry="2.0" fill="url(#bzBossGrad)"/>
      <circle cx="${tipX}" cy="${cy - 0.5}" r="0.9" fill="#d9cfb2" opacity="0.85"/>
    `;
  };

  const bossesSvg = bossRows
    .map(
      (cy) =>
        leftCols.map((cx) => renderBoss(cx, cy, 'L')).join('') +
        rightCols.map((cx) => renderBoss(cx, cy, 'R')).join('')
    )
    .join('');

  // Render crisp vertical inscription inside the central plaque (鉦間)
  const chars = Array.from(bell.name);
  const isThreeChar = chars.length >= 3;
  const fontSize = isThreeChar ? 10.6 : 12.6;
  const startY = isThreeChar ? 48 : 53;
  const lineStep = isThreeChar ? 12.2 : 16.5;
  const charsSvg = chars
    .map(
      (ch, i) =>
        `<text x="42" y="${startY + i * lineStep}" text-anchor="middle" fill="#f9e5b4" font-size="${fontSize}" font-family="'Noto Serif TC', 'Songti TC', 'ARShangHaiSong', serif" font-weight="700">${ch}</text>`
    )
    .join('');

  return `
    <svg class="bz-bell-svg" viewBox="0 0 84 128" aria-hidden="true">
      <!-- Slender Metallic S-Hook Hanging from Vermilion Crossbeam -->
      <path d="M 42 0 L 42 7 C 42 11, 38.5 11.5, 38.5 14.5 C 38.5 17.5, 44.5 17.5, 44.5 20.5 L 42 23"
            fill="none" stroke="url(#bzHookMetal)" stroke-width="2.1" stroke-linecap="round"/>

      <!-- Arched Twin-Dragon Suspension Loop (鐘鈕) -->
      <path d="M 30 30 C 31 20, 36.5 17.5, 42 17.5 C 47.5 17.5, 53 20, 54 30 L 49.5 30 C 48.8 23.8, 45.8 21.8, 42 21.8 C 38.2 21.8, 35.2 23.8, 34.5 30 Z"
            fill="url(#bzDarkBronze)" stroke="#1b1812" stroke-width="1.2"/>
      <path d="M 34 23 Q 42 19 50 23" fill="none" stroke="#b6ab8e" stroke-width="0.9" opacity="0.7"/>

      <!-- Bell Shoulder Cap (舞部) -->
      <path d="M 22 33 Q 42 25 62 33 L 66 39 Q 42 34 18 39 Z"
            fill="url(#bzShoulderGrad)" stroke="#191712" stroke-width="1.2"/>

      <!-- Main Barrel Bell Body (鐘體 — Antique Dark Olive-Bronze Patina) -->
      <path d="M 18 38 C 14 58, 12.5 84, 15.5 112 Q 42 119 68.5 112 C 71.5 84, 70 58, 66 38 Q 42 33.5 18 38 Z"
            fill="url(#bzBodyGrad)" stroke="#1a1813" stroke-width="1.5"/>

      <!-- Subtle Left-Shoulder Gallery Metallic Highlight -->
      <path d="M 20 40 C 17 59, 16.5 83, 19 109 L 28 111 C 25.5 84, 26 59, 28.5 39 Z"
            fill="url(#bzSheenGrad)" opacity="0.52"/>

      <!-- Horizontal Ornamental Band Ribs (篆間界格) -->
      <path d="M 15.8 50.5 Q 42 53.5 68.2 50.5" fill="none" stroke="#1e1b15" stroke-width="1.2" opacity="0.78"/>
      <path d="M 15.2 63.5 Q 42 66.5 68.8 63.5" fill="none" stroke="#1e1b15" stroke-width="1.2" opacity="0.78"/>
      <path d="M 15 78.5 Q 42 82.5 69 78.5" fill="none" stroke="#8f866e" stroke-width="1.1" opacity="0.55"/>
      <path d="M 15.2 81.2 Q 42 85.2 68.8 81.2" fill="none" stroke="#181611" stroke-width="1.4" opacity="0.88"/>

      <!-- 18 Protruding Bronze Nipple Bosses (左右各 3x3 乳釘/枚) -->
      ${bossesSvg}

      <!-- Central Recessed Plaque Band (鉦間) Carrying Authentic Pitch Name -->
      <rect x="33.5" y="37.5" width="17" height="41" rx="2.2"
            fill="rgba(16, 13, 9, 0.72)" stroke="rgba(214, 184, 118, 0.58)" stroke-width="1"/>
      ${charsSvg}

      <!-- Lower Strike Zone Ornamental Cloud-Scroll Motif (鼓部) -->
      <path d="M 25 94 Q 33 89 42 94 Q 51 89 59 94" fill="none" stroke="#9b9176" stroke-width="1.1" opacity="0.45"/>
      <path d="M 22 103 Q 42 107.5 62 103" fill="none" stroke="#8d846c" stroke-width="1" opacity="0.4"/>

      <!-- Thick Flat Ceremonial Bell Rim & Dark Mouth Underside (平口鐘唇) -->
      <path d="M 15.2 111.5 Q 42 119 68.8 111.5 L 67.5 116.5 Q 42 123.5 16.5 116.5 Z"
            fill="url(#bzRimGrad)" stroke="#14120e" stroke-width="1.2"/>
    </svg>
  `;
}

export function renderTrack2Stage2(container) {
  const lang = appState.lang;
  let currentStep = 0;
  let completed = appState.seals.music;
  if (!completed && !(appState.stageBriefed && appState.stageBriefed.s2)) {
    return renderStageBriefing(container, 's2');
  }
  let stopDemo = null;

  const topBells = BIANZHONG_BELLS.filter((b) => b.tier === 'top');
  const bottomBells = BIANZHONG_BELLS.filter((b) => b.tier === 'bottom');
  const melodyLabels = BIANZHONG_MELODY.map((id) => BIANZHONG_BELLS[id].name).join(' → ');

  const renderBellButton = (bell) => `
    <button
      type="button"
      class="bell-btn"
      data-bell="${bell.id}"
      aria-label="${bell.name} (${bell.note})"
      title="${bell.name} (${bell.note})"
    >
      <span class="bell-ripple"></span>
      <div class="bz-bell-pendulum">
        ${renderBronzeBellSvg(bell)}
      </div>
    </button>
  `;

  container.innerHTML = `
    <div class="t2-screen">
      <div class="t2-stage-header">
        <div class="t2-stage-kicker-row">
          <span class="t2-stage-kicker">${t(lang, 'stage2Kicker')}</span>
          ${renderHelpPillHtml(lang)}
        </div>
        <h2 class="t2-stage-title">${t(lang, 'stage2Title')}</h2>
        <p class="t2-stage-sub">${t(lang, 'stage2Sub')}</p>
      </div>

      <!-- Shared SVG Metallic Patina Gradients for All 16 Authentic Bronze Bells -->
      <svg width="0" height="0" style="position: absolute; pointer-events: none;" aria-hidden="true">
        <defs>
          <linearGradient id="bzHookMetal" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#6e6858"/>
            <stop offset="50%" stop-color="#c9bfa2"/>
            <stop offset="100%" stop-color="#474338"/>
          </linearGradient>
          <linearGradient id="bzDarkBronze" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#756e59"/>
            <stop offset="55%" stop-color="#3f3b30"/>
            <stop offset="100%" stop-color="#1e1c16"/>
          </linearGradient>
          <linearGradient id="bzShoulderGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#877f67"/>
            <stop offset="32%" stop-color="#a89e82"/>
            <stop offset="68%" stop-color="#4e493b"/>
            <stop offset="100%" stop-color="#28251e"/>
          </linearGradient>
          <linearGradient id="bzBodyGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#5e5949"/>
            <stop offset="22%" stop-color="#857d66"/>
            <stop offset="46%" stop-color="#4e4a3d"/>
            <stop offset="76%" stop-color="#353229"/>
            <stop offset="100%" stop-color="#1e1c16"/>
          </linearGradient>
          <linearGradient id="bzSheenGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#ffffff" stop-opacity="0"/>
            <stop offset="45%" stop-color="#e5dcc0" stop-opacity="0.48"/>
            <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
          </linearGradient>
          <radialGradient id="bzBossGrad" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stop-color="#b4aa8c"/>
            <stop offset="55%" stop-color="#5a5443"/>
            <stop offset="100%" stop-color="#24211a"/>
          </radialGradient>
          <linearGradient id="bzRimGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#3e3a30"/>
            <stop offset="28%" stop-color="#78715c"/>
            <stop offset="62%" stop-color="#312e26"/>
            <stop offset="100%" stop-color="#171510"/>
          </linearGradient>
        </defs>
      </svg>

      <!-- Compact Control Strip Above the Rack -->
      <div class="bz-top-controls">
        <button type="button" class="pill-btn pill-red" id="btn-demo-bells" style="padding: 0.72cqh 2.6cqw; font-size: 2.4cqw;">
          ♪ ${t(lang, 'btnDemoMelody')}
        </button>
        <span id="bell-step-counter" class="bz-step-counter">
          ${completed ? `${BIANZHONG_MELODY.length} / ${BIANZHONG_MELODY.length}` : `0 / ${BIANZHONG_MELODY.length}`}
        </span>
      </div>

      <!-- Authentic Vermilion-Lacquer Solid Wood Rack + 16 Bronze Bells (8 Upper + 8 Lower) on Pure #000000 OLED -->
      <div class="bianzhong-rack-real">
        <!-- Left & Right Vermilion Solid-Wood Upright Posts -->
        <div class="bz-post bz-post-left" aria-hidden="true"></div>
        <div class="bz-post bz-post-right" aria-hidden="true"></div>

        <!-- Inner Beams & 8 + 8 Bronze Bells -->
        <div class="bz-frame-inner">
          <div class="bz-beam bz-beam-top" aria-hidden="true"></div>
          <div class="bells-row top-row">${topBells.map(renderBellButton).join('')}</div>

          <div class="bz-beam bz-beam-mid" aria-hidden="true"></div>
          <div class="bells-row bottom-row">${bottomBells.map(renderBellButton).join('')}</div>

          <div class="bz-beam bz-beam-low" aria-hidden="true"></div>
        </div>
      </div>

      <!-- Li-Ho Companion Feedback OR Stage 2 Seal Award -->
      <div id="s2-feedback-area">
        ${
          completed
            ? `
          <div class="glass-card-indigo seal-award-card" style="padding: 1.4cqh 3cqw;">
            <div style="display: flex; align-items: center; gap: 2.8cqw; width: 100%; text-align: left;">
              ${renderLihoMotionHtml({
                id: 's2-seal-video',
                clip: 'seal_shiyue',
                loop: false,
                sfx: true,
                sfxVol: 0.45,
                style: 'width: 24cqw; height: 15.5cqh; flex-shrink: 0;',
              })}
              <div>
                <h3 style="font-family: var(--font-display); font-size: 3.5cqw; color: var(--color-ritual-gold);">${t(lang, 'stage2AwardTitle')} · ${t(lang, 'sealMusic')} +100</h3>
                <p style="font-size: 2.3cqw; line-height: 1.42; color: var(--color-ivory-text); margin-top: 0.35cqh;">${t(lang, 'stage2AwardDesc')}</p>
              </div>
            </div>
            <div style="display: flex; gap: 2.2cqw; width: 100%;">
              <button type="button" class="cta-btn cta-dark" id="btn-replay-ensemble" style="flex: 1; font-size: 2.6cqw;">♪ ${t(lang, 'btnReplayEnsemble')}</button>
              <button type="button" class="cta-btn cta-gold" id="btn-to-stage3" style="flex: 1.3; font-size: 2.7cqw;">${t(lang, 'btnGoStage3')}</button>
            </div>
          </div>
        `
            : `
          <div class="glass-card" style="padding: 1.4cqh 3cqw; display: flex; align-items: center; gap: 2.6cqw;">
            <img src="./assets/liho/bianzhong.png" alt="禮虎擊編鐘" style="width: 19cqw; flex-shrink: 0;" />
            <div>
              <strong id="s2-status-title" style="display: block; font-size: 3.1cqw; color: var(--color-ritual-gold); margin-bottom: 0.45cqh;">
                ${t(lang, 'stage2PromptWait')}
              </strong>
              <p id="s2-status-desc" style="font-size: 2.35cqw; color: var(--color-sub-text); line-height: 1.42;">
                ${melodyLabels}
              </p>
            </div>
          </div>
        `
        }
      </div>

      ${renderTrack2FooterHtml()}
    </div>
  `;

  const highlightTarget = () => {
    container.querySelectorAll('.bell-btn').forEach((b) => b.classList.remove('target-bell'));
    if (completed) return;
    const targetId = BIANZHONG_MELODY[currentStep];
    const targetEl = container.querySelector(`.bell-btn[data-bell="${targetId}"]`);
    if (targetEl) targetEl.classList.add('target-bell');
  };

  const triggerBellVisual = (bellId) => {
    const btn = container.querySelector(`.bell-btn[data-bell="${bellId}"]`);
    if (!btn) return;
    btn.classList.remove('struck');
    void btn.offsetWidth;
    btn.classList.add('struck');

    const ripple = btn.querySelector('.bell-ripple');
    ripple.classList.remove('burst');
    void ripple.offsetWidth;
    ripple.classList.add('burst');

    setTimeout(() => btn.classList.remove('struck'), 620);
  };

  const runDemo = () => {
    if (stopDemo) stopDemo();
    stopDemo = playBellSequence(
      BIANZHONG_MELODY,
      380,
      (bellId) => triggerBellVisual(bellId),
      () => highlightTarget()
    );
  };

  container.querySelector('#btn-demo-bells').addEventListener('click', runDemo);
  bindHelpPill(container, 's2');

  const replayBtn = container.querySelector('#btn-replay-ensemble');
  if (replayBtn) replayBtn.addEventListener('click', runDemo);

  const nextBtn = container.querySelector('#btn-to-stage3');
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      playBronzeBell(587.33, 1.1, 0.14);
      navigate(SCREENS.T2_S3_ANALECTS);
    });
  }

  container.querySelectorAll('.bell-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const bellId = Number(btn.dataset.bell);
      const bell = BIANZHONG_BELLS[bellId];
      if (!bell) return;
      playBronzeBell(bell.freq, 2.2, 0.28);
      triggerBellVisual(bellId);

      if (completed) return;

      const statusTitle = container.querySelector('#s2-status-title');
      if (bellId === BIANZHONG_MELODY[currentStep]) {
        currentStep += 1;
        const counter = container.querySelector('#bell-step-counter');
        if (counter) counter.textContent = `${currentStep} / ${BIANZHONG_MELODY.length}`;
        if (statusTitle) statusTitle.textContent = `${bell.name}（${bell.note}）· ${t(lang, 'stage2Praise')}`;

        if (currentStep >= BIANZHONG_MELODY.length) {
          completed = true;
          appState.seals.music = true;
          const nextScore = appState.score + 100;
          setTimeout(() => {
            playBronzeBell(261.63, 2.6, 0.2);
            playBronzeBell(329.63, 2.6, 0.18);
            playBronzeBell(392.0, 2.6, 0.18);
            playBronzeBell(523.25, 2.6, 0.2);
          }, 160);
          setTimeout(() => {
            setState({ score: nextScore });
          }, 520);
        } else {
          highlightTarget();
        }
      } else if (statusTitle) {
        statusTitle.textContent = `${bell.name}（${bell.note}）`;
      }
    });
  });

  if (!completed) {
    highlightTarget();
  } else {
    activateLihoMotion(container);
    lihoVoice.speakLine('t2_s2_award', null, { lang });
  }

  return () => {
    if (stopDemo) stopDemo();
  };
}
