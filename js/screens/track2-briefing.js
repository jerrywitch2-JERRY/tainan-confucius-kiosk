/* ==========================================================================
   Track 2 Shared Component: Li-Ho Stage Mission Briefing (v10.0)
   - Shown once when entering each Track 2 stage (s1 / s2 / s3 / s4)
   - Features native #000000 1080x1080 animated Li-Ho + 1:1 cloned 4-lang voice
   - Visitor can tap "Start Challenge ▶" at ANY time (zero forced wait!)
   - Also provides a subtle "❓ How to Play" pill inside each stage header
   ========================================================================== */

import { appState, setState } from '../core/state.js';
import { playBronzeBell } from '../core/audio-engine.js';
import { lihoVoice, LIHO_SCRIPT } from '../core/liho-voice.js';
import { renderTrack2FooterHtml } from './track2-footer.js';
import { renderLihoMotionHtml, activateLihoMotion } from '../components/liho-motion.js';

const BRIEFING_UI = {
  'zh-TW': {
    badge: '禮虎任務說明',
    start: '開始挑戰 ▶',
    startFinal: '開始製作御守 ▶',
    listen: '🔊 重聽說明',
    pause: '⏸ 暫停語音',
    resume: '▶ 繼續說明',
    helpPill: '❓ 玩法說明',
  },
  en: {
    badge: 'Li-Ho Mission Briefing',
    start: 'Start Stage ▶',
    startFinal: 'Create Omamori ▶',
    listen: '🔊 Replay Guide',
    pause: '⏸ Pause Voice',
    resume: '▶ Resume Voice',
    helpPill: '❓ Guide',
  },
  ja: {
    badge: '禮虎ミッション案内',
    start: 'チャレンジ開始 ▶',
    startFinal: '御守を作る ▶',
    listen: '🔊 もう一度聴く',
    pause: '⏸ 音声停止',
    resume: '▶ 再開する',
    helpPill: '❓ 遊び方',
  },
  ko: {
    badge: '리호 미션 안내',
    start: '도전 시작 ▶',
    startFinal: '부적 만들기 ▶',
    listen: '🔊 다시 듣기',
    pause: '⏸ 일시정지',
    resume: '▶ 이어 듣기',
    helpPill: '❓ 안내',
  },
};

const STAGE_SPECS = {
  s1: {
    voiceId: 't2_s1_brief',
    clip: 'bow_loop',
    kicker: {
      'zh-TW': 'STAGE 01 / 04 · 知禮印任務',
      en: 'STAGE 01 / 04 · ETIQUETTE SEAL',
      ja: 'STAGE 01 / 04 · 知礼印ミッション',
      ko: 'STAGE 01 / 04 · 지례인 미션',
    },
    title: {
      'zh-TW': '關卡一：古禮相迎',
      en: 'Stage 1: Ancient Etiquette',
      ja: '第一関：古礼でお迎え',
      ko: '1단계: 고례 예절 체험',
    },
    steps: {
      'zh-TW': ['① 答一題古禮測驗', '② 對剪影作揖拍照', '③ 獲得知禮印'],
      en: ['① Quick Etiquette Quiz', '② Align Bow & Snap', '③ Earn Etiquette Seal'],
      ja: ['① 古礼クイズに挑戦', '② 作揖ポーズ撮影', '③ 知礼印を獲得'],
      ko: ['① 고례 퀴즈 풀기', '② 읍례 포즈 촬영', '③ 지례인 획득'],
    },
  },
  s2: {
    voiceId: 't2_s2_brief',
    clip: 'bell_strike_loop',
    kicker: {
      'zh-TW': 'STAGE 02 / 04 · 識樂印任務',
      en: 'STAGE 02 / 04 · MUSIC SEAL',
      ja: 'STAGE 02 / 04 · 識楽印ミッション',
      ko: 'STAGE 02 / 04 · 식악인 미션',
    },
    title: {
      'zh-TW': '關卡二：青銅編鐘雅樂',
      en: 'Stage 2: Bronze Bianzhong Bells',
      ja: '第二関：青銅編鐘の雅楽',
      ko: '2단계: 청동 편종 연주',
    },
    steps: {
      'zh-TW': ['① 聆聽示範旋律', '② 依序敲發亮古鐘', '③ 獲得識樂印'],
      en: ['① Hear Demo Melody', '② Strike Glowing Bells', '③ Earn Music Seal'],
      ja: ['① お手本を聴く', '② 光る鐘を順に叩く', '③ 識楽印を獲得'],
      ko: ['① 시범 멜로디 듣기', '② 빛나는 종 두드리기', '③ 식악인 획득'],
    },
  },
  s3: {
    voiceId: 't2_s3_brief',
    clip: 'read_analects',
    kicker: {
      'zh-TW': 'STAGE 03 / 04 · 明思印任務',
      en: 'STAGE 03 / 04 · WISDOM SEAL',
      ja: 'STAGE 03 / 04 · 明思印ミッション',
      ko: 'STAGE 03 / 04 · 명사인 미션',
    },
    title: {
      'zh-TW': '關卡三：杏壇論語接龍',
      en: 'Stage 3: Analects Relay',
      ja: '第三関：杏壇 論語リレー',
      ko: '3단계: 행단 논어 이어말하기',
    },
    steps: {
      'zh-TW': ['① 看論語上句', '② 唸出或點選下句', '③ 解鎖明思印'],
      en: ['① Read Opening Line', '② Speak or Tap Match', '③ Unlock Wisdom Seal'],
      ja: ['① 上の句を見る', '② 声かカードで回答', '③ 明思印を解放'],
      ko: ['① 논어 앞구절 보기', '② 말하거나 카드 선택', '③ 명사인 해금'],
    },
  },
  s4: {
    voiceId: 't2_s4_brief',
    clip: 'hug',
    isFinal: true,
    kicker: {
      'zh-TW': 'STAGE 04 / 04 · 通關紀念禮',
      en: 'STAGE 04 / 04 · FINAL KEEPSAKE',
      ja: 'STAGE 04 / 04 · 達成記念',
      ko: 'STAGE 04 / 04 · 완주 기념품',
    },
    title: {
      'zh-TW': '關卡四：數位君子御守',
      en: 'Stage 4: Digital Scholar Omamori',
      ja: '第四関：デジタル君子御守',
      ko: '4단계: 디지털 군자 부적',
    },
    steps: {
      'zh-TW': ['① 沿用或重拍美照', '② 合成專屬御守', '③ 掃 QR 帶回家'],
      en: ['① Keep or Retake Photo', '② Mint Digital Omamori', '③ Scan QR to Save'],
      ja: ['① 写真を選ぶ／再撮影', '② 専用御守を合成', '③ QRで持ち帰る'],
      ko: ['① 사진 선택 또는 재촬영', '② 나만의 부적 합성', '③ QR 스캔 저장'],
    },
  },
};

export function renderHelpPillHtml(lang = appState.lang) {
  const ui = BRIEFING_UI[lang] || BRIEFING_UI['zh-TW'];
  return `<button type="button" class="t2-help-pill" id="btn-t2-stage-help">${ui.helpPill}</button>`;
}

export function bindHelpPill(container, stageKey) {
  const btn = container.querySelector('#btn-t2-stage-help');
  if (!btn) return;
  btn.addEventListener('click', () => {
    playBronzeBell(587.33, 0.8, 0.1);
    lihoVoice.stop();
    appState.stageBriefed = { ...(appState.stageBriefed || {}), [stageKey]: false };
    setState({ stageBriefed: appState.stageBriefed });
  });
}

export function renderStageBriefing(container, stageKey) {
  const lang = appState.lang;
  const ui = BRIEFING_UI[lang] || BRIEFING_UI['zh-TW'];
  const spec = STAGE_SPECS[stageKey] || STAGE_SPECS.s1;
  const scriptObj = LIHO_SCRIPT[spec.voiceId] || {};
  const copyText = scriptObj[lang] || scriptObj['zh-TW'] || '';
  const steps = spec.steps[lang] || spec.steps['zh-TW'];

  container.innerHTML = `
    <div class="t2-screen t2-briefing-screen" data-brief-stage="${stageKey}">
      <div class="t2-stage-header">
        <span class="t2-stage-kicker">${spec.kicker[lang] || spec.kicker['zh-TW']}</span>
        <h2 class="t2-stage-title">${spec.title[lang] || spec.title['zh-TW']}</h2>
      </div>

      <div class="t2-briefing-stage">
        <div class="t2-briefing-liho-wrap">
          ${renderLihoMotionHtml({
            id: `t2-brief-video-${stageKey}`,
            clip: spec.clip,
            loop: true,
            sfx: false,
            className: 't2-briefing-video',
          })}
        </div>

        <div class="glass-card-gold t2-briefing-card">
          <div class="t2-briefing-card-top">
            <span class="t2-briefing-badge">✦ ${ui.badge}</span>
            <button type="button" class="bldg-listen-btn" id="btn-t2-brief-voice">${ui.listen}</button>
          </div>
          <p class="t2-briefing-copy">${copyText}</p>
          <div class="t2-briefing-steps">
            ${steps
              .map(
                (s, i) => `
              <span class="t2-briefing-step">${s}</span>
              ${i < steps.length - 1 ? '<span class="t2-briefing-arrow" aria-hidden="true">→</span>' : ''}
            `
              )
              .join('')}
          </div>
        </div>

        <button type="button" class="cta-btn cta-gold t2-briefing-start-btn" id="btn-t2-brief-start">
          ${spec.isFinal ? ui.startFinal : ui.start}
        </button>
      </div>

      ${renderTrack2FooterHtml()}
    </div>
  `;

  activateLihoMotion(container);

  const voiceBtn = container.querySelector('#btn-t2-brief-voice');
  const startBtn = container.querySelector('#btn-t2-brief-start');
  let started = false;

  const syncVoiceBtn = () => {
    const snap = lihoVoice.getStatus();
    const isThis = snap.speaking && snap.lineId === spec.voiceId;
    if (isThis) {
      voiceBtn.textContent = snap.paused ? ui.resume : ui.pause;
      voiceBtn.classList.add('speaking');
    } else {
      voiceBtn.textContent = ui.listen;
      voiceBtn.classList.remove('speaking');
    }
  };
  const unsubVoice = lihoVoice.subscribe((snap, eventType) => {
    if (eventType === 'progress') return;
    syncVoiceBtn();
  });
  syncVoiceBtn();

  // Auto-narrate Li-Ho's brief stage mission intro cleanly on entry
  const speakTimer = setTimeout(() => {
    if (started) return;
    lihoVoice.unlockAudio();
    lihoVoice.speakLine(spec.voiceId, null, { lang });
  }, 180);

  voiceBtn.addEventListener('click', () => {
    lihoVoice.unlockAudio();
    lihoVoice.toggleLine(spec.voiceId, null, { lang });
  });

  startBtn.addEventListener('click', () => {
    if (started) return;
    started = true;
    clearTimeout(speakTimer);
    lihoVoice.stop();
    playBronzeBell(659.25, 0.9, 0.14);
    appState.stageBriefed = { ...(appState.stageBriefed || {}), [stageKey]: true };
    setState({ stageBriefed: appState.stageBriefed });
  });

  return () => {
    clearTimeout(speakTimer);
    unsubVoice();
    lihoVoice.stop();
  };
}
