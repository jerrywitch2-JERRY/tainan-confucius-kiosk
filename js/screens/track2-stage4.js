/* ==========================================================================
   Track 2 — Stage 4: 通關紀念・數位君子御守
   - Step 1: Confirm Stage 1 bow photo from RAM OR 3-second countdown retake
   - Step 2: 1080×1920 Canvas 2D Digital Omamori synthesis with official Li-Ho
             PNGs, 萬世師表 plaque, Analects quote, 3 Scholar Seals & brand logo
   - Step 3: Offline scannable QR code + 5-min (300s) Zero-Storage TTL countdown
             + Social Hashtags one-click copy + 9:16 PNG download
   ========================================================================== */

import {
  SCREENS,
  appState,
  navigate,
  setState,
  storeRamPhoto,
  getActiveVisitorPhoto,
  wipeRamBuffer,
} from '../core/state.js';
import { t } from '../core/i18n.js';
import { ANALECTS_BANK } from '../core/temple-data.js';
import { playBronzeBell } from '../core/audio-engine.js';
import { lihoVoice } from '../core/liho-voice.js';
import { startCamera, stopCamera, captureFrameToRam, renderMockVisitorScene } from '../core/media-privacy.js';
import { drawQrToCanvas } from '../core/qrcode.js';
import { renderTrack2FooterHtml } from './track2-footer.js';
import { renderStageBriefing, renderHelpPillHtml, bindHelpPill } from './track2-briefing.js';
import { renderLihoMotionHtml, activateLihoMotion } from '../components/liho-motion.js';

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function synthesizeOmamoriCanvas(canvas, visitorPhotoUrl) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width; // 540 (scales cleanly to 9:16 1080x1920)
  const h = canvas.height; // 960

  // 1. Imperial Temple Crimson & Ink Brocade Background
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#5a0a16');
  bg.addColorStop(0.28, '#20090d');
  bg.addColorStop(0.75, '#12080a');
  bg.addColorStop(1, '#3c0912');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle golden lattice border
  ctx.strokeStyle = '#E5B95C';
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 18, w - 36, h - 36);
  ctx.strokeStyle = 'rgba(229, 185, 92, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(28, 28, w - 56, h - 56);

  // Header Banner
  ctx.fillStyle = '#E5B95C';
  ctx.font = '600 18px serif';
  ctx.textAlign = 'center';
  ctx.fillText('全臺首學・臺南孔廟 數位紀念御守', w / 2, 68);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 32px serif';
  ctx.fillText('文質彬彬・當代君子', w / 2, 114);

  // 2. Visitor Bow Photo inside Arched Heritage Frame
  const frameX = 115;
  const frameY = 142;
  const frameW = 310;
  const frameH = 320;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(frameX, frameY, frameW, frameH, 20);
  ctx.clip();

  if (visitorPhotoUrl) {
    const vImg = await loadImage(visitorPhotoUrl);
    if (vImg) {
      const scale = Math.max(frameW / vImg.width, frameH / vImg.height);
      const dw = vImg.width * scale;
      const dh = vImg.height * scale;
      ctx.drawImage(vImg, frameX + (frameW - dw) / 2, frameY + (frameH - dh) / 2, dw, dh);
    }
  } else {
    const tmp = document.createElement('canvas');
    tmp.width = 400;
    tmp.height = 500;
    renderMockVisitorScene(tmp);
    ctx.drawImage(tmp, frameX, frameY, frameW, frameH);
  }
  ctx.restore();

  ctx.strokeStyle = '#E5B95C';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(frameX, frameY, frameW, frameH, 20);
  ctx.stroke();

  // 3. Official Li-Ho Mascots + 萬世師表 Imperial Plaque Overlay
  const [lihoTeach, lihoRight, brandLogo] = await Promise.all([
    loadImage('./assets/liho/scholar-teach.png'),
    loadImage('./assets/liho/yes.png'),
    loadImage('./assets/brand/logo-white-red.png'),
  ]);

  if (lihoTeach) {
    ctx.drawImage(lihoTeach, 28, 330, 142, 166);
  }

  // 萬世師表 Golden-Bordered Plaque
  const px = 64;
  const py = 458;
  const pw = 412;
  const ph = 112;
  ctx.fillStyle = '#151210';
  ctx.fillRect(px, py, pw, ph);
  ctx.strokeStyle = '#D9A74A';
  ctx.lineWidth = 5;
  ctx.strokeRect(px, py, pw, ph);
  ctx.strokeStyle = 'rgba(229,185,92,0.5)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(px + 8, py + 8, pw - 16, ph - 16);

  ctx.fillStyle = '#F3D078';
  ctx.font = '700 54px serif';
  ctx.textAlign = 'center';
  ctx.fillText('表 師 世 萬', w / 2, py + 76);

  if (lihoRight) {
    ctx.drawImage(lihoRight, 370, 336, 138, 152);
  }

  // 4. Analects Fortune Couplet
  const analects = ANALECTS_BANK[appState.stage3PromptIndex % ANALECTS_BANK.length];
  ctx.fillStyle = '#FAF6EE';
  ctx.font = '700 34px serif';
  ctx.fillText(analects.omamoriLines[0], w / 2, 642);
  ctx.fillStyle = '#E5B95C';
  ctx.fillText(analects.omamoriLines[1], w / 2, 692);

  // 5. Three Ceremonial Scholar Seals (知禮 / 識樂 / 明思)
  const seals = [
    { label: '知禮', x: 155, color: '#C8102E' },
    { label: '識樂', x: 270, color: '#0047BA' },
    { label: '明思', x: 385, color: '#0047BA' },
  ];
  for (const s of seals) {
    ctx.beginPath();
    ctx.arc(s.x, 772, 38, 0, Math.PI * 2);
    ctx.fillStyle = s.color;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#FFE8A3';
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 24px serif';
    ctx.fillText(s.label, s.x, 781);
  }

  // 6. Official Inverted Brand Logo & Date
  if (brandLogo) {
    const logoH = 38;
    const logoW = (brandLogo.width / brandLogo.height) * logoH;
    ctx.drawImage(brandLogo, (w - logoW) / 2, 848, logoW, logoH);
  }

  const today = new Date().toISOString().slice(0, 10);
  ctx.fillStyle = 'rgba(229, 185, 92, 0.78)';
  ctx.font = '500 15px monospace';
  ctx.fillText(`TAINAN CONFUCIUS TEMPLE · ${today}`, w / 2, 916);

  return canvas.toDataURL('image/png');
}

function formatTtl(ms) {
  const sec = Math.max(0, Math.floor(ms / 1000));
  const mm = String(Math.floor(sec / 60)).padStart(2, '0');
  const ss = String(sec % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

export function renderTrack2Stage4(container, { showToast }) {
  const lang = appState.lang;
  const step = appState.stage4Step || 'confirm';
  let countdownTimer = null;
  let ttlTimer = null;

  const cleanup = () => {
    clearInterval(countdownTimer);
    clearInterval(ttlTimer);
    stopCamera();
  };

  // Ensure all 3 seals appear earned if user jumped straight here via simulator
  appState.seals.etiquette = true;
  appState.seals.music = true;
  appState.seals.wisdom = true;
  if (appState.score < 300) appState.score = 300;

  if (step === 'confirm' && !(appState.stageBriefed && appState.stageBriefed.s4)) {
    return renderStageBriefing(container, 's4');
  }

  if (step === 'confirm') {
    const existingPhoto = getActiveVisitorPhoto();
    container.innerHTML = `
      <div class="t2-screen">
        <div class="t2-stage-header">
          <div class="t2-stage-kicker-row">
            <span class="t2-stage-kicker">${t(lang, 'stage4Kicker')}</span>
            ${renderHelpPillHtml(lang)}
          </div>
          <h2 class="t2-stage-title">${t(lang, 'stage4Title')}</h2>
          <p class="t2-stage-sub">${t(lang, 'stage4Sub')}</p>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 3cqw; align-items: stretch;">
          <!-- Left: Reuse Stage 1 Bow Photo -->
          <div class="glass-card" style="padding: 1.8cqh 2.4cqw; display: flex; flex-direction: column; align-items: center; gap: 1.2cqh; text-align: center;">
            <span style="font-size: 2.35cqw; color: var(--color-ritual-gold);">${t(lang, 'previewStage1Label')}</span>
            <div style="width: 100%; aspect-ratio: 4/5; border-radius: 2cqw; overflow: hidden; border: 1.5px solid rgba(229,185,92,0.7); background: #100c0b;">
              ${
                existingPhoto
                  ? `<img src="${existingPhoto}" alt="關卡一作揖照" style="width: 100%; height: 100%; object-fit: cover;" />`
                  : `<canvas id="s4-fallback-thumb" width="320" height="400" style="width: 100%; height: 100%; object-fit: cover;"></canvas>`
              }
            </div>
            <button type="button" class="cta-btn cta-gold" id="btn-s4-confirm" style="width: 100%; font-size: 2.55cqw; padding: 1.3cqh 2cqw;">
              ✦ ${t(lang, 'btnUseExisting')}
            </button>
          </div>

          <!-- Right: 3-Second Countdown Retake -->
          <div class="glass-card-indigo" style="padding: 1.8cqh 2.4cqw; display: flex; flex-direction: column; align-items: center; gap: 1.2cqh; text-align: center;">
            <span style="font-size: 2.35cqw; color: #9ec5ff;">${t(lang, 'btnRetakePhoto')}</span>
            <div class="camera-frame" style="height: auto; aspect-ratio: 4/5;">
              <video id="s4-video" class="camera-video hidden" playsinline muted></video>
              <canvas id="s4-mock-canvas" class="camera-mock-canvas" width="480" height="600"></canvas>
              <div id="s4-countdown" class="countdown-num hidden" style="font-size: 14cqw;">3</div>
              <div id="s4-flash" class="shutter-flash"></div>
            </div>
            <button type="button" class="cta-btn cta-red" id="btn-s4-retake" style="width: 100%; font-size: 2.55cqw; padding: 1.3cqh 2cqw;">
              📸 ${t(lang, 'btnRetakePhoto')}
            </button>
          </div>
        </div>

        <div class="glass-card" style="padding: 1.3cqh 3cqw; text-align: center; font-size: 2.35cqw; color: var(--color-sub-text);">
          🔒 ${t(lang, 'privacyNote')}
        </div>

        ${renderTrack2FooterHtml()}
      </div>
    `;

    const thumbCanvas = container.querySelector('#s4-fallback-thumb');
    if (thumbCanvas) renderMockVisitorScene(thumbCanvas);
    bindHelpPill(container, 's4');

    const videoEl = container.querySelector('#s4-video');
    const mockCanvas = container.querySelector('#s4-mock-canvas');
    renderMockVisitorScene(mockCanvas);

    startCamera(videoEl).then(({ live }) => {
      if (live && videoEl) {
        videoEl.classList.remove('hidden');
        mockCanvas.classList.add('hidden');
      }
    });

    container.querySelector('#btn-s4-confirm').addEventListener('click', () => {
      stopCamera();
      playBronzeBell(523.25, 1.4, 0.18);
      if (!existingPhoto) {
        const tmp = document.createElement('canvas');
        tmp.width = 640;
        tmp.height = 800;
        renderMockVisitorScene(tmp);
        storeRamPhoto('stage1', tmp.toDataURL('image/jpeg', 0.9));
      }
      setState({ stage4Step: 'result', score: Math.max(appState.score, 400) });
    });

    const retakeBtn = container.querySelector('#btn-s4-retake');
    const cdEl = container.querySelector('#s4-countdown');
    const flashEl = container.querySelector('#s4-flash');

    retakeBtn.addEventListener('click', () => {
      retakeBtn.disabled = true;
      let count = 3;
      cdEl.textContent = String(count);
      cdEl.classList.remove('hidden');
      playBronzeBell(440, 0.7, 0.14);

      countdownTimer = setInterval(() => {
        count -= 1;
        if (count > 0) {
          cdEl.textContent = String(count);
          playBronzeBell(500 + (3 - count) * 60, 0.7, 0.14);
        } else {
          clearInterval(countdownTimer);
          cdEl.classList.add('hidden');
          flashEl.classList.add('fire');
          playBronzeBell(659.25, 1.8, 0.22);
          const fresh = captureFrameToRam(videoEl, mockCanvas);
          stopCamera();
          storeRamPhoto('retake', fresh);
          setTimeout(() => {
            setState({ stage4Step: 'result', score: Math.max(appState.score, 400) });
          }, 420);
        }
      }, 900);
    });

    return cleanup;
  }

  // Step 2 & 3: Synthesized 9:16 Digital Omamori + Offline QR Code + 5-Min TTL
  container.innerHTML = `
    <div class="t2-screen">
      <div class="t2-stage-header">
        <span class="t2-stage-kicker">${t(lang, 'stage4Kicker')}</span>
        <h2 class="t2-stage-title">${t(lang, 'stage4Title')}</h2>
      </div>

      <div class="omamori-layout">
        <!-- Left: Live Canvas 2D Synthesized 9:16 Omamori -->
        <div>
          <canvas id="omamori-canvas" class="omamori-preview-canvas" width="540" height="960"></canvas>
        </div>

        <!-- Right: Animated Li-Ho Hug + Offline Scannable QR + 5-Min Zero-Storage TTL -->
        <div class="glass-card qr-panel">
          ${renderLihoMotionHtml({
            id: 's4-hug-video',
            clip: 'hug',
            loop: true,
            sfx: false,
            className: 't2-hug-video',
            style: 'width: 24cqw; height: 11.5cqh; margin: -0.4cqh auto 0;',
          })}
          <h3 style="font-family: var(--font-display); font-size: 3.1cqw; color: var(--color-ritual-gold);">
            ${t(lang, 'qrHeading')}
          </h3>

          <div class="qr-box">
            <canvas id="omamori-qr-canvas" width="240" height="240"></canvas>
          </div>

          <div class="ttl-pill" id="omamori-ttl-pill">
            ${t(lang, 'ttlLabel')} · 05:00
          </div>

          <div class="hashtag-box">
            #臺南孔廟 #全臺首學<br/>#君子修煉 #禮虎LiHo
          </div>

          <button type="button" class="cta-btn cta-red" id="btn-copy-tags" style="width: 100%; font-size: 2.35cqw; padding: 1cqh 1.8cqw;">
            📋 ${t(lang, 'btnCopyTags')}
          </button>

          <button type="button" class="cta-btn cta-gold" id="btn-download-omamori" style="width: 100%; font-size: 2.35cqw; padding: 1cqh 1.8cqw;">
            ⬇ ${t(lang, 'btnDownloadPng')}
          </button>

          <p style="font-size: 2cqw; line-height: 1.4; color: var(--color-sub-text);">
            ${t(lang, 'privacyNote')}
          </p>
        </div>
      </div>

      <button type="button" class="cta-btn cta-dark" id="btn-finish-wipe" style="width: 100%; font-size: 2.8cqw; padding: 1.25cqh 3cqw;">
        ✓ ${t(lang, 'btnFinishHome')}
      </button>

      ${renderTrack2FooterHtml()}
    </div>
  `;

  const omamoriCanvas = container.querySelector('#omamori-canvas');
  const qrCanvas = container.querySelector('#omamori-qr-canvas');
  const ttlEl = container.querySelector('#omamori-ttl-pill');

  // Synthesize Omamori into RAM & render genuine scannable offline QR
  const token = Math.random().toString(36).slice(2, 10).toUpperCase();
  const qrPayload = `https://confucius.tainan.gov.tw/omamori?t=${token}&seal=3`;
  drawQrToCanvas(qrCanvas, qrPayload);

  synthesizeOmamoriCanvas(omamoriCanvas, getActiveVisitorPhoto()).then((pngUrl) => {
    storeRamPhoto('omamori', pngUrl);
  });

  activateLihoMotion(container);
  lihoVoice.speakLine('t2_s4_award', null, { lang });

  // Live 5-minute TTL Countdown
  ttlTimer = setInterval(() => {
    const exp = appState.ramBuffer.expiresAt;
    if (!exp) return;
    const rem = exp - Date.now();
    if (rem <= 0) {
      clearInterval(ttlTimer);
      wipeRamBuffer('ttl-expired');
      showToast(t(lang, 'toastRamWiped'));
      navigate(SCREENS.S4_TRACK_HUB);
    } else if (ttlEl) {
      ttlEl.textContent = `${t(lang, 'ttlLabel')} · ${formatTtl(rem)}`;
    }
  }, 1000);

  container.querySelector('#btn-copy-tags').addEventListener('click', () => {
    const tags = '#臺南孔廟 #全臺首學 #君子修煉 #禮虎LiHo';
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(tags).catch(() => {});
    }
    showToast(t(lang, 'toastCopied'));
  });

  container.querySelector('#btn-download-omamori').addEventListener('click', () => {
    const dataUrl = appState.ramBuffer.omamoriDataUrl || omamoriCanvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `tainan-confucius-omamori-${token}.png`;
    a.click();
    showToast(t(lang, 'toastDownloaded'));
  });

  container.querySelector('#btn-finish-wipe').addEventListener('click', () => {
    wipeRamBuffer('user-finished');
    showToast(t(lang, 'toastRamWiped'));
    navigate(SCREENS.S4_TRACK_HUB);
  });

  return cleanup;
}
