/* ==========================================================================
   Kiosk Hardware, Transparent OLED Optical & Edge AI Simulator Drawer
   - Lives outside the 9:16 screen; collapsible for full-screen kiosk demo
   ========================================================================== */

import {
  SCREENS,
  appState,
  navigate,
  setState,
  wipeRamBuffer,
  fullIdleReset,
  resetTrack2Progress,
} from '../core/state.js';
import { lihoVoice } from '../core/liho-voice.js';

export function mountSimulatorBar(panelEl, openBtnEl, { showToast, triggerIdleWarningNow, openAiConcierge }) {
  const render = () => {
    const ram = appState.ramBuffer;
    const hasPhoto = Boolean(ram.stage1PhotoUrl || ram.retakePhotoUrl || ram.omamoriDataUrl);
    const remSec = ram.expiresAt ? Math.max(0, Math.floor((ram.expiresAt - Date.now()) / 1000)) : null;
    const voiceSnap = lihoVoice.getStatus();
    const voiceLabelMap = {
      OFFICIAL_MP3: '原廠 Neo_子墨_穩健（原音 MP3）',
      CLONED_NEO_ZIMO: '1:1 復刻原廠 Neo_子墨_穩健（離線 AI）',
      LOCAL_EDGE_TTS: '1:1 禮虎即時邊緣語音 (M4 Pro MLX)',
      GEMINI_TTS: `Gemini 3.8 Flash TTS（${voiceSnap.geminiTtsVoice} 男中低音）`,
      BARITONE_LOCAL_M4A: '離線男聲 M4A',
      EDGE_NEURAL_MP3: 'GitHub 開源神經網路臺灣男聲 MP3',
      OPENSOURCE_TTS: `開源本地 TTS (${voiceSnap.openTtsEngine})`,
      BROWSER_VOICE: '瀏覽器語音備援',
      MUTED: '已靜音（字幕模式）',
      READY: '原廠 1:1 復刻語音就緒',
    };

    panelEl.innerHTML = `
      <div class="sim-header">
        <h2>⚙ 55" 透明 OLED 硬體模擬器</h2>
        <button type="button" class="sim-close-btn" id="btn-sim-hide">收合</button>
      </div>

      <div class="sim-section">
        <h3>透明 OLED 光學顯示模式</h3>
        <div class="sim-btn-grid">
          <button type="button" class="sim-btn ${appState.bgMode === 'pure' ? 'active' : ''} full" data-bg="pure">
            純黑 #000000 透明實機（預設）
          </button>
          <button type="button" class="sim-btn ${appState.bgMode === 'dacheng' ? 'active' : ''} full" data-bg="dacheng">
            簡報預覽：大成殿實景穿透
          </button>
        </div>
        <button type="button" class="sim-btn ${appState.showErgoOverlay ? 'active' : ''}" id="btn-toggle-ergo">
          ${appState.showErgoOverlay ? '✓ 隱藏人因分區標尺' : '顯示人因分區 (651/900/1400mm)'}
        </button>
      </div>

      <div class="sim-section">
        <h3>邊緣感測與多模態模擬</h3>
        <div class="sim-btn-grid">
          <button type="button" class="sim-btn" id="btn-sim-wake">重播 1.5m 書法手寫</button>
          <button type="button" class="sim-btn" id="btn-sim-idle0">重置 State 0</button>
          <button type="button" class="sim-btn ${appState.simHighNoise ? 'active' : ''}" id="btn-sim-noise">
            ${appState.simHighNoise ? '高噪音：開啟' : '模擬現場高噪音'}
          </button>
          <button type="button" class="sim-btn" id="btn-sim-watchdog">45s 閒置倒數</button>
        </div>
      </div>

      <div class="sim-section">
        <h3>禮虎開源 AI 語音 & 問答引擎</h3>
        <div class="sim-status-box">
          <div><span id="sim-voice-dot" class="sim-status-dot ${voiceSnap.speaking ? 'ram-live' : ''}"></span>音源：<strong id="sim-voice-source">${voiceLabelMap[voiceSnap.sourceType] || voiceSnap.sourceType}</strong></div>
          <div>音色：<span id="sim-voice-name">${voiceSnap.activeVoiceName || '待觸發'}</span></div>
          <div>台詞：<span id="sim-voice-line">${voiceSnap.lineId || '—'} · ${voiceSnap.paused ? '已暫停' : voiceSnap.speaking ? `朗讀中 (${voiceSnap.progress}%)` : '待機'}</span></div>
        </div>
        <div class="sim-btn-grid">
          <button type="button" class="sim-btn" id="btn-sim-test-voice">🔊 試聽 1:1 復刻旁白</button>
          <button type="button" class="sim-btn" id="btn-sim-official-mp3">🎵 試聽原廠原音</button>
          <button type="button" class="sim-btn ${voiceSnap.autoNarrate ? 'active' : ''} full" id="btn-sim-auto-narrate">
            ${voiceSnap.autoNarrate ? '主動旁白：全自動解說（開）' : '主動旁白：按需點選（推薦）'}
          </button>
          <button type="button" class="sim-btn" id="btn-sim-ask-liho">🎙 問問禮虎 AI</button>
          <button type="button" class="sim-btn ${voiceSnap.muted ? 'active' : ''}" id="btn-sim-mute">
            ${voiceSnap.muted ? '🔇 解除靜音' : '🔊 靜音切換'}
          </button>
        </div>
        <select id="sim-gemini-tts-voice" class="sim-input" aria-label="Gemini 3.8 TTS 男子中低音聲線">
          <option value="Charon" ${voiceSnap.geminiTtsVoice === 'Charon' ? 'selected' : ''}>Gemini TTS：Charon（沉穩男中低音・推薦）</option>
          <option value="Orus" ${voiceSnap.geminiTtsVoice === 'Orus' ? 'selected' : ''}>Gemini TTS：Orus（溫厚敘事男低音）</option>
          <option value="Enceladus" ${voiceSnap.geminiTtsVoice === 'Enceladus' ? 'selected' : ''}>Gemini TTS：Enceladus（柔和磁性男中低音）</option>
          <option value="Alnilam" ${voiceSnap.geminiTtsVoice === 'Alnilam' ? 'selected' : ''}>Gemini TTS：Alnilam（儒雅穩健男中音）</option>
        </select>
        <select id="sim-browser-voice" class="sim-input" aria-label="瀏覽器備援中文男聲選擇">
          <option value="">自動推薦臺灣男聲 (Rocko / Reed 中低音)</option>
          ${lihoVoice
            .getAvailableChineseVoices()
            .map(
              (v) =>
                `<option value="${v.name}" ${voiceSnap.preferredVoiceName === v.name ? 'selected' : ''}>${v.name} (${v.lang})</option>`
            )
            .join('')}
        </select>
        <select id="sim-open-tts-engine" class="sim-input" aria-label="開源本地語音模型">
          <option value="cosyvoice" ${voiceSnap.openTtsEngine === 'cosyvoice' ? 'selected' : ''}>CosyVoice 2/3 (FunAudioLLM)</option>
          <option value="gptsovits" ${voiceSnap.openTtsEngine === 'gptsovits' ? 'selected' : ''}>GPT-SoVITS (RVC-Boss)</option>
          <option value="fishspeech" ${voiceSnap.openTtsEngine === 'fishspeech' ? 'selected' : ''}>Fish Speech (Fish Audio)</option>
          <option value="openai" ${voiceSnap.openTtsEngine === 'openai' ? 'selected' : ''}>Kokoro / OpenAI-TTS API</option>
        </select>
        <input
          type="text"
          id="sim-open-tts-url"
          class="sim-input"
          placeholder="開源本地 TTS API（如 http://localhost:50000）"
          value="${voiceSnap.openTtsUrl || ''}"
        />
        <input
          type="password"
          id="sim-gemini-key"
          class="sim-input"
          placeholder="填入 Gemini API Key（即啟用 3.8 TTS 男中低音＋AI問答）"
          value="${lihoVoice.geminiApiKey || ''}"
        />
      </div>

      <div class="sim-section">
        <h3>Zero-Storage 記憶體隱私監控</h3>
        <div class="sim-status-box">
          <div><span class="sim-status-dot ${hasPhoto ? 'ram-live' : ''}"></span>RAM 暫存：<strong>${hasPhoto ? '暫存中 (不落盤)' : '空閒 (0 Bytes)'}</strong></div>
          <div>TTL 倒數：${remSec !== null ? `${remSec} 秒後銷毀` : '無效期物件'}</div>
          <div>上次清除：${ram.lastWipedAt || '尚未寫入'}</div>
          <div>當前狀態：${appState.screen}</div>
        </div>
        <button type="button" class="sim-btn" id="btn-sim-wipe">立即清除 RAM 暫存影像</button>
      </div>

      <div class="sim-section">
        <h3>第一幕 & 軌道一快速跳轉</h3>
        <div class="sim-btn-grid">
          <button type="button" class="sim-btn ${appState.screen === SCREENS.S1_CALLIGRAPHY ? 'active' : ''}" data-jump="${SCREENS.S1_CALLIGRAPHY}">S1 書法喚醒</button>
          <button type="button" class="sim-btn ${appState.screen === SCREENS.S2_LIHO_WELCOME ? 'active' : ''}" data-jump="${SCREENS.S2_LIHO_WELCOME}">S2 禮虎迎賓</button>
          <button type="button" class="sim-btn ${appState.screen === SCREENS.S3_LANG_SELECT ? 'active' : ''}" data-jump="${SCREENS.S3_LANG_SELECT}">S3 語系選擇</button>
          <button type="button" class="sim-btn ${appState.screen === SCREENS.S4_TRACK_HUB ? 'active' : ''}" data-jump="${SCREENS.S4_TRACK_HUB}">S4 雙軌大廳</button>
          <button type="button" class="sim-btn ${appState.screen === SCREENS.T1_MAP ? 'active' : ''}" data-jump="${SCREENS.T1_MAP}">3D 鳥瞰地圖</button>
          <button type="button" class="sim-btn ${appState.screen === SCREENS.T1_BUILDING_DETAIL && appState.activeBuildingId === 'dacheng' ? 'active' : ''}" data-building-jump="dacheng">#9 大成殿特色頁</button>
          <button type="button" class="sim-btn ${appState.screen === SCREENS.T1_BUILDING_DETAIL && appState.activeBuildingId === 'minglun' ? 'active' : ''}" data-building-jump="minglun">#4 明倫堂特色頁</button>
          <button type="button" class="sim-btn ${appState.screen === SCREENS.T1_PLAQUES ? 'active' : ''}" data-jump="${SCREENS.T1_PLAQUES}">御匾巡禮</button>
          <button type="button" class="sim-btn ${appState.screen === SCREENS.T1_LIUYI ? 'active' : ''} full" data-jump="${SCREENS.T1_LIUYI}">六佾舞影音典藏</button>
        </div>
      </div>

      <div class="sim-section">
        <h3>軌道二「君子養成記」快速跳轉</h3>
        <div class="sim-btn-grid">
          <button type="button" class="sim-btn ${appState.screen === SCREENS.T2_S1_ETIQUETTE ? 'active' : ''}" data-jump="${SCREENS.T2_S1_ETIQUETTE}">關卡1 古禮作揖</button>
          <button type="button" class="sim-btn ${appState.screen === SCREENS.T2_S2_BIANCHONG ? 'active' : ''}" data-jump="${SCREENS.T2_S2_BIANCHONG}">關卡2 青銅編鐘</button>
          <button type="button" class="sim-btn ${appState.screen === SCREENS.T2_S3_ANALECTS ? 'active' : ''}" data-jump="${SCREENS.T2_S3_ANALECTS}">關卡3 論語接龍</button>
          <button type="button" class="sim-btn ${appState.screen === SCREENS.T2_S4_OMAMORI ? 'active' : ''}" data-jump="${SCREENS.T2_S4_OMAMORI}">關卡4 數位御守</button>
        </div>
      </div>
    `;

    panelEl.querySelector('#btn-sim-hide').addEventListener('click', () => {
      panelEl.classList.add('hidden');
      openBtnEl.classList.remove('hidden');
    });

    panelEl.querySelectorAll('[data-bg]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.bg;
        document.body.classList.remove('bg-mode-pure', 'bg-mode-stele', 'bg-mode-dacheng');
        document.body.classList.add(`bg-mode-${mode}`);
        setState({ bgMode: mode }, 'sim-ui');
      });
    });

    panelEl.querySelector('#btn-toggle-ergo').addEventListener('click', () => {
      const next = !appState.showErgoOverlay;
      document.querySelector('#ergonomic-overlay').classList.toggle('hidden', !next);
      setState({ showErgoOverlay: next }, 'sim-ui');
    });

    panelEl.querySelector('#btn-sim-wake').addEventListener('click', () => {
      navigate(SCREENS.S1_CALLIGRAPHY);
    });

    panelEl.querySelector('#btn-sim-idle0').addEventListener('click', () => {
      fullIdleReset();
    });

    panelEl.querySelector('#btn-sim-noise').addEventListener('click', () => {
      setState({ simHighNoise: !appState.simHighNoise });
      showToast(appState.simHighNoise ? '已模擬高噪音場域：關卡三自動開啟觸控保底' : '已恢復正常收音環境');
    });

    panelEl.querySelector('#btn-sim-watchdog').addEventListener('click', () => {
      triggerIdleWarningNow();
    });

    panelEl.querySelector('#btn-sim-wipe').addEventListener('click', () => {
      wipeRamBuffer('simulator-manual');
      showToast('Zero-Storage：RAM 暫存影像已徹底清除');
    });

    panelEl.querySelector('#btn-sim-test-voice').addEventListener('click', () => {
      lihoVoice.unlockAudio();
      lihoVoice.speakLine('s2_intro', null, { lang: appState.lang });
    });

    panelEl.querySelector('#btn-sim-official-mp3').addEventListener('click', () => {
      lihoVoice.unlockAudio();
      lihoVoice.playOfficialSample();
    });

    panelEl.querySelector('#sim-gemini-tts-voice').addEventListener('change', (e) => {
      lihoVoice.setGeminiTtsVoice(e.target.value);
      showToast(`Gemini 3.8 TTS 男聲已切換為：${e.target.value}`);
      if (lihoVoice.geminiApiKey) {
        lihoVoice.speakLine('s1_wake', null, { lang: appState.lang });
      }
    });

    panelEl.querySelector('#btn-sim-auto-narrate').addEventListener('click', () => {
      const on = lihoVoice.toggleAutoNarrate();
      showToast(on ? '已開啟全自動導覽旁白' : '已切回按需點選聆聽模式');
    });

    panelEl.querySelector('#sim-browser-voice').addEventListener('change', (e) => {
      lihoVoice.setPreferredVoice(e.target.value);
      lihoVoice.speakLine('s1_wake', null, { lang: 'zh-TW' });
    });

    panelEl.querySelector('#btn-sim-ask-liho').addEventListener('click', () => {
      if (openAiConcierge) openAiConcierge();
    });

    panelEl.querySelector('#btn-sim-mute').addEventListener('click', () => {
      const muted = lihoVoice.toggleMute();
      showToast(muted ? '禮虎語音已靜音（保留即時字幕）' : '禮虎語音旁白已開啟');
    });

    panelEl.querySelector('#sim-open-tts-url').addEventListener('change', (e) => {
      const eng = panelEl.querySelector('#sim-open-tts-engine').value;
      lihoVoice.setOpenTtsConfig(e.target.value, eng);
      showToast(e.target.value.trim() ? `已連接開源 TTS：${eng}` : '已切換回離線音檔／瀏覽器語音');
    });

    panelEl.querySelector('#sim-open-tts-engine').addEventListener('change', (e) => {
      const url = panelEl.querySelector('#sim-open-tts-url').value;
      lihoVoice.setOpenTtsConfig(url, e.target.value);
    });

    panelEl.querySelector('#sim-gemini-key').addEventListener('change', (e) => {
      lihoVoice.setGeminiApiKey(e.target.value);
      showToast(
        e.target.value.trim()
          ? `已啟用 Gemini 3.8 TTS 男中低音（${lihoVoice.geminiTtsVoice}）與 AI 問答`
          : '已切回離線男子中低音模式'
      );
    });

    panelEl.querySelectorAll('[data-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.jump;
        if (target === SCREENS.T2_S1_ETIQUETTE) {
          resetTrack2Progress();
        }
        navigate(target);
      });
    });

    panelEl.querySelectorAll('[data-building-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bId = btn.dataset.buildingJump;
        navigate(SCREENS.T1_BUILDING_DETAIL, {
          activeBuildingId: bId,
          activeFeatureId: bId === 'dacheng' ? 'tongtian' : 'plaque',
          selectedLandmarkId: bId === 'dacheng' ? 9 : 4,
          yayueBarOpen: false,
          t1ReturnScreen: SCREENS.T1_MAP,
        });
      });
    });
  };

  openBtnEl.addEventListener('click', () => {
    panelEl.classList.remove('hidden');
    openBtnEl.classList.add('hidden');
  });

  const updateVoiceStatus = (voiceSnap) => {
    const dot = panelEl.querySelector('#sim-voice-dot');
    const srcEl = panelEl.querySelector('#sim-voice-source');
    const nameEl = panelEl.querySelector('#sim-voice-name');
    const lineEl = panelEl.querySelector('#sim-voice-line');
    if (!dot || !srcEl || !nameEl || !lineEl) return;
    const voiceLabelMap = {
      OFFICIAL_MP3: '原廠 Neo_子墨_穩健（原音 MP3）',
      CLONED_NEO_ZIMO: '1:1 復刻原廠 Neo_子墨_穩健（離線 AI）',
      LOCAL_EDGE_TTS: '1:1 禮虎即時邊緣語音 (M4 Pro MLX)',
      GEMINI_TTS: `Gemini 3.8 Flash TTS（${voiceSnap.geminiTtsVoice} 男中低音）`,
      BARITONE_LOCAL_M4A: '離線男聲 M4A',
      EDGE_NEURAL_MP3: 'GitHub 開源神經網路臺灣男聲 MP3',
      OPENSOURCE_TTS: `開源本地 TTS (${voiceSnap.openTtsEngine})`,
      BROWSER_VOICE: '瀏覽器語音備援',
      MUTED: '已靜音（字幕模式）',
      READY: '原廠 1:1 復刻語音就緒',
    };
    dot.classList.toggle('ram-live', Boolean(voiceSnap.speaking));
    srcEl.textContent = voiceLabelMap[voiceSnap.sourceType] || voiceSnap.sourceType;
    nameEl.textContent = voiceSnap.activeVoiceName || '待觸發';
    lineEl.textContent = `${voiceSnap.lineId || '—'} · ${
      voiceSnap.paused ? '已暫停' : voiceSnap.speaking ? `朗讀中 (${voiceSnap.progress}%)` : '待機'
    }`;
  };

  render.updateVoiceStatus = updateVoiceStatus;
  render();
  return render;
}
