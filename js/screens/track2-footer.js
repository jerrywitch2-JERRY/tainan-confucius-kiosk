/* ==========================================================================
   Shared Track 2 Bottom Status Strip (3 Scholar Seals + Progress + Score)
   ========================================================================== */

import { appState, getTrack2ProgressPercent } from '../core/state.js';
import { t } from '../core/i18n.js';

export function renderTrack2FooterHtml() {
  const lang = appState.lang;
  const pct = getTrack2ProgressPercent();
  return `
    <div class="t2-footer-bar">
      <div class="seals-row" aria-label="君子三印">
        <span class="seal-chip ${appState.seals.etiquette ? 'earned' : ''}">${t(lang, 'sealEtiquette')}</span>
        <span class="seal-chip ${appState.seals.music ? 'earned indigo' : ''}">${t(lang, 'sealMusic')}</span>
        <span class="seal-chip ${appState.seals.wisdom ? 'earned indigo' : ''}">${t(lang, 'sealWisdom')}</span>
      </div>
      <div class="t2-progress-wrap">
        <div class="t2-progress-label">
          <span>${t(lang, 'progressLabel')}</span>
          <span>${pct}%</span>
        </div>
        <div class="t2-progress-track">
          <div class="t2-progress-fill" style="width: ${pct}%"></div>
        </div>
      </div>
      <div style="font-size: 2.5cqw; color: var(--color-ritual-gold); font-weight: 700; white-space: nowrap;">
        ${t(lang, 'scoreLabel')}: ${appState.score}
      </div>
    </div>
  `;
}
