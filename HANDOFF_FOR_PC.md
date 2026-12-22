# 臺南孔廟 55 吋透明 OLED 互動原型 — Windows PC 跨機交接與續作指南

本專案已完整打包於外接硬碟 `tainan-confucius-kiosk/` 資料夾中，**全站採用相對路徑、零建置依賴（免安裝 Node.js）**，插上另一台 Windows PC 即可直接運行並繼續修改。

---

## 一、明天在 Windows PC 上 3 步驟立即運行

1. 將外接硬碟接上 Windows PC，進入資料夾：
   `<外接硬碟代號>:\２０２６new works\20261102孔廟專案\20261214孔廟互動屏幕\tainan-confucius-kiosk\`
2. 直接**雙擊 `START_WINDOWS.bat`**。
   - 若 PC 有安裝 Python，會自動以 `python -m http.server 8765` 啟動；
   - 若 PC **完全未安裝 Python / Node / Ruby**，會自動啟動 Windows 10/11 內建的 PowerShell 零依賴伺服器（`serve_win.ps1`）。
3. 系統會自動以預設瀏覽器開啟 **`http://localhost:8765`**（建議使用 **Chrome** 或 **Microsoft Edge** 測試攝影機、麥克風與語音效果）。
4. 測試完畢或要拔除外接硬碟前，請在啟動的黑色命令視窗按 `Ctrl + C` 並關閉視窗，再安全退出硬碟。

*(日後換回 Mac 時，雙擊 `START_MAC.command` 或於終端機執行 `ruby serve.rb` 即可。)*

---

## 二、在 Windows PC 上用 Antigravity / AI 繼續修改

1. 在 Windows PC 開啟 **Antigravity**（或 VS Code / Cursor），點擊「Open Folder / 開啟工作區」，直接選擇外接硬碟裡的 **`tainan-confucius-kiosk`** 資料夾。
2. 開啟新對話時，**直接複製貼上下方這段交接提示詞**，新電腦上的 AI 就會瞬間接手我們今天完成的全部設計脈絡：

```text
請先閱讀工作區內的 HANDOFF_FOR_PC.md、docs/SYSTEM_ARCHITECTURE_SPEC.md 與 docs/LIHO_VOICE_SCRIPT.md，快速掌握本專案「全臺首學・臺南孔廟 55 吋透明 OLED 多模態智慧導覽與儒學互動系統（v4.0）」。

已定案的設計鐵則（請務必遵守）：
1. 預設為 100% 純黑 #000000 透明 OLED 實機輸出（bg-mode-pure），絕不繪製假石碑背景（現場透過透明螢幕直接看見背後真實石碑）。
2. 第一幕與軌道一全部美術使用 assets/track1/ 內的 10 張官方 1512×2688 原圖，搭配 mix-blend-mode: screen 與分層裁切；State 1「有朋自遠方來 不亦樂乎」為雙行由上而下毛筆手寫揭露動畫。
3. 文化史實用語統一為臺南孔廟「六佾舞」、「雅樂十三音」、「PANTONE 179C」（原圖 5 藍鈕已無縫校正為「觀看六佾舞」）。
4. 軌道二「君子養成記」統一為純黑透明 OLED 風格，關卡一採「情境三揖題＋對準禮虎天揖剪影 3 秒拍照」（關卡四可沿用或 3 秒重拍合成 9:16 數位君子御守＋5 分鐘效期離線 QR）。
5. 語音採「喚醒短同步（State 1 朗誦 + State 2 精簡自我介紹 + 關卡一原廠 Neo_子墨_穩健 MP3）＋ 導覽按需點選聆聽（🔊 聽禮虎解說）」模式，底部迷你播放器支援暫停／繼續／重聽／關閉，並內建「🎙 問問禮虎」AI 導覽與開源本地 TTS 轉接器。
6. 專案為零建置原生 ES Modules（HTML5 / CSS3 / ES2022），可透過 START_WINDOWS.bat 在 http://localhost:8765 運行。

接下來我想修改的部分是：
（在這裡填入你明天想調整的需求）
```

---

## 三、若 Windows PC 有 Python / NVIDIA GPU：一鍵用 GitHub 開源模型復刻原廠禮虎原聲

本專案已於 `assets/audio/lines/t2_s1_award.mp3` 保留原廠 7 秒 `Neo_子墨_穩健` 參考音檔，並備妥 `tools/generate_liho_voices.py`：

### 方案 A（最推薦・商用友善 Apache 2.0）：FunAudioLLM / CosyVoice 2 / 3
1. 於 Windows PC 部署並啟動 `FunAudioLLM/CosyVoice` FastAPI 伺服器（預設 `http://localhost:50000`）。
2. 兩種用法任選其一：
   - **即時串流測試**：在瀏覽器右側模擬器的「開源本地 TTS API」選 `CosyVoice 2/3` 並填入 `http://localhost:50000`。
   - **一鍵離線產出全套 19 支禮虎原聲檔**（推薦給孔廟正式機台，零延遲零顯卡負擔）：
     ```bash
     pip install requests
     python tools/generate_liho_voices.py --engine cosyvoice --api http://localhost:50000
     ```
     腳本會自動用 `t2_s1_award.mp3` 做 1:1 零樣本聲音復刻並更新 `assets/audio/lines/manifest.json`，**無須改任何網頁程式碼即全面生效**！

### 方案 B：RVC-Boss / GPT-SoVITS（MIT）
```bash
python tools/generate_liho_voices.py --engine gptsovits --api http://127.0.0.1:9880
```

### 方案 C（免 GPU 快速試聽最新版 `rany2/edge-tts` 雲哲臺灣男聲）
```bash
pip install --upgrade edge-tts
python tools/generate_liho_voices.py --engine edge-tts --voice zh-TW-YunJheNeural
```

---

## 四、專案核心檔案地圖

| 路徑 | 說明 |
| :--- | :--- |
| `START_WINDOWS.bat` / `serve_win.ps1` | Windows PC 免安裝一鍵雙擊啟動器 |
| `START_MAC.command` / `serve.rb` | Mac 一鍵啟動器與二進位安全 HTTP 伺服器 |
| `index.html` | 9:16 透明 OLED 主舞台、全域頂部列、迷你語音控制器與 AI 問答視窗 |
| `styles/tokens.css`, `oled-layout.css`, `animations.css` | 官方 CIS 色票、10 張原圖分層裁切、毛筆手寫與儒雅動效庫 |
| `js/core/state.js`, `i18n.js`, `temple-data.js` | 狀態機、4 語系（各 81 鍵）字典、20 景點／御匾／六佾舞／論語資料庫 |
| `js/core/liho-voice.js`, `audio-engine.js`, `media-privacy.js`, `qrcode.js` | 禮虎語音暫停＋開源 TTS 引擎、青銅編鐘合成、零儲存相機、離線 QR |
| `js/screens/onboarding.js`, `track1-*.js`, `track2-*.js` | 第一幕（State 0–4）、軌道一（地圖／匾額／六佾舞）、軌道二（4 關卡） |
| `js/components/ai-concierge.js`, `simulator-bar.js` | 「🎙 問問禮虎」AI 知識圖譜問答與右側硬體／語音模擬器 |
| `assets/track1/` | 全部 10 張官方 `1512 × 2688` 原圖 |
| `assets/liho/`, `assets/brand/`, `assets/fonts/`, `assets/audio/` | 官方禮虎去背圖、反白標誌、上海宋體、原廠 `Neo_子墨_穩健` 音檔 |
| `docs/SYSTEM_ARCHITECTURE_SPEC.md`, `docs/LIHO_VOICE_SCRIPT.md` | 完整系統設計架構書與 22 句禮虎語音劇本 |
