/* ==========================================================================
   Multimodal Media & Zero-Storage Privacy Engine
   - WebRTC Camera with seamless fallback portrait simulation (for demo/headless)
   - Web Speech API Recognition + 8s high-noise automatic touch fallback
   ========================================================================== */

let activeStream = null;

export async function startCamera(videoEl) {
  stopCamera();
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    return { live: false };
  }
  try {
    activeStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 720 }, height: { ideal: 960 } },
      audio: false,
    });
    if (videoEl) {
      videoEl.srcObject = activeStream;
      await videoEl.play();
    }
    return { live: true };
  } catch {
    return { live: false };
  }
}

export function stopCamera() {
  if (activeStream) {
    activeStream.getTracks().forEach((track) => track.stop());
    activeStream = null;
  }
}

/**
 * Capture frame from live camera OR fallback Dacheng Hall visitor scene canvas
 * Returns in-memory DataURL (Zero-Storage RAM only)
 */
export function captureFrameToRam(videoEl, fallbackCanvasEl) {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 800;
  const ctx = canvas.getContext('2d');

  if (videoEl && activeStream && videoEl.readyState >= 2) {
    // Mirror horizontally to match natural front-camera reflection
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    const vw = videoEl.videoWidth || 640;
    const vh = videoEl.videoHeight || 800;
    const scale = Math.max(canvas.width / vw, canvas.height / vh);
    const dw = vw * scale;
    const dh = vh * scale;
    ctx.drawImage(videoEl, (canvas.width - dw) / 2, (canvas.height - dh) / 2, dw, dh);
  } else if (fallbackCanvasEl) {
    ctx.drawImage(fallbackCanvasEl, 0, 0, canvas.width, canvas.height);
  } else {
    renderMockVisitorScene(canvas);
  }

  return canvas.toDataURL('image/jpeg', 0.9);
}

/**
 * Draw atmospheric Dacheng Hall visitor silhouette scene when webcam is absent
 */
export function renderMockVisitorScene(canvas) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;

  // Warm temple courtyard gradient backdrop
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#2a1612');
  grad.addColorStop(0.55, '#461a16');
  grad.addColorStop(1, '#190d0b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Draw Dacheng Hall reference image softly if loaded
  const bgImg = new Image();
  bgImg.src = './assets/ref/dacheng-hall.jpg';
  if (bgImg.complete && bgImg.naturalWidth > 0) {
    ctx.save();
    ctx.globalAlpha = 0.52;
    const scale = Math.max(w / bgImg.naturalWidth, h / bgImg.naturalHeight);
    const dw = bgImg.naturalWidth * scale;
    const dh = bgImg.naturalHeight * scale;
    ctx.drawImage(bgImg, (w - dw) / 2, (h - dh) / 2, dw, dh);
    ctx.restore();
  }

  // Stylized polite visitor performing Tianyi (Sky Bow)
  ctx.save();
  const cx = w * 0.5;
  const cy = h * 0.62;

  // Aura glow
  const glow = ctx.createRadialGradient(cx, cy - 40, 20, cx, cy - 40, 240);
  glow.addColorStop(0, 'rgba(229, 185, 92, 0.32)');
  glow.addColorStop(1, 'rgba(229, 185, 92, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Scholar robe torso
  ctx.fillStyle = '#f5efe2';
  ctx.beginPath();
  ctx.moveTo(cx - 88, h);
  ctx.quadraticCurveTo(cx - 76, cy - 20, cx - 50, cy - 60);
  ctx.lineTo(cx + 50, cy - 60);
  ctx.quadraticCurveTo(cx + 76, cy - 20, cx + 88, h);
  ctx.closePath();
  ctx.fill();

  // Temple-red collar trim
  ctx.strokeStyle = '#C8102E';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(cx - 32, cy - 58);
  ctx.lineTo(cx, cy - 12);
  ctx.lineTo(cx + 32, cy - 58);
  ctx.stroke();

  // Raised arms forming Tianyi arch above forehead
  ctx.strokeStyle = '#f5efe2';
  ctx.lineWidth = 34;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 60, cy - 40);
  ctx.quadraticCurveTo(cx - 120, cy - 150, cx, cy - 235);
  ctx.quadraticCurveTo(cx + 120, cy - 150, cx + 60, cy - 40);
  ctx.stroke();

  // Clasped hands at crown
  ctx.fillStyle = '#f2c8a2';
  ctx.beginPath();
  ctx.arc(cx, cy - 235, 22, 0, Math.PI * 2);
  ctx.fill();

  // Head & smiling face
  ctx.fillStyle = '#f2c8a2';
  ctx.beginPath();
  ctx.arc(cx, cy - 122, 54, 0, Math.PI * 2);
  ctx.fill();

  // Hair cap
  ctx.fillStyle = '#231e1c';
  ctx.beginPath();
  ctx.arc(cx, cy - 134, 54, Math.PI * 0.98, Math.PI * 2.02);
  ctx.fill();

  // Friendly eyes & smile
  ctx.fillStyle = '#231e1c';
  ctx.beginPath();
  ctx.arc(cx - 18, cy - 122, 4.5, 0, Math.PI * 2);
  ctx.arc(cx + 18, cy - 122, 4.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#993d35';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy - 108, 15, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  // Subtle badge
  ctx.fillStyle = 'rgba(0,0,0,0.62)';
  ctx.fillRect(18, 18, 250, 36);
  ctx.fillStyle = '#E5B95C';
  ctx.font = '600 18px sans-serif';
  ctx.fillText('SIMULATED CAMERA · TIANYI', 30, 42);
  ctx.restore();
}

/**
 * Web Speech API Recognition helper with graceful fallback
 */
export function startVoiceRecognition(lang, keywords, { onTranscript, onMatch, onError }) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    if (onError) onError('unsupported');
    return () => {};
  }

  const recognition = new SR();
  const map = { 'zh-TW': 'zh-TW', en: 'en-US', ja: 'ja-JP', ko: 'ko-KR' };
  recognition.lang = map[lang] || 'zh-TW';
  recognition.continuous = true;
  recognition.interimResults = true;

  recognition.onresult = (event) => {
    let text = '';
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      text += event.results[i][0].transcript;
    }
    if (onTranscript) onTranscript(text);
    const normalized = text.toLowerCase();
    const matched = keywords.some((kw) => normalized.includes(kw.toLowerCase()));
    if (matched) {
      try {
        recognition.stop();
      } catch {
        // ignore
      }
      if (onMatch) onMatch(text);
    }
  };

  recognition.onerror = (e) => {
    if (onError) onError(e.error || 'error');
  };

  try {
    recognition.start();
  } catch {
    if (onError) onError('start-failed');
  }

  return () => {
    try {
      recognition.stop();
    } catch {
      // ignore
    }
  };
}
