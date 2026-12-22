# 全臺首學・臺南孔廟「看見古禮的透明視界」
### 55 吋透明 OLED 多模態智慧導覽與儒學互動系統（v4.0）

> ⚠️ **版權與隱私聲明**：本儲存庫為**內部私人專案（Private Repository）**，內含商業授權字體（文鼎上海宋）、臺南孔廟官方「禮虎 Li-Ho」IP 圖檔與官方視覺原稿，僅供授權團隊成員開發協作，**請勿轉為公開（Public）或對外散播**。

---

## 1. 30 秒本機快速啟動（免安裝 Node.js / 免編譯）

本專案採用**零建置原生 ES Modules（HTML5 / CSS3 / ES2022）**，相容 Chrome / Edge / Safari 與未來 NVIDIA Jetson Chromium Kiosk 全螢幕部署：

- **Windows PC**：直接雙擊 **`START_WINDOWS.bat`**（自動使用 Python 或 Windows 內建 PowerShell 伺服器開啟 `http://localhost:8765`）。
- **macOS**：直接雙擊 **`START_MAC.command`**，或於終端機執行 `ruby serve.rb`。

---

## 2. 核心功能與設計鐵則（修改前必讀）

1. **100% 純黑 `#000000` 透明 OLED 實機預設（`bg-mode-pure`）**：
   - 在 55 吋透明 OLED 機台上，純黑像素即物理透明穿透，訪客可直接透過螢幕看見現場背後的真實古蹟石碑與大成殿紅牆。**請勿在畫面底層繪製假石碑或滿版淺色不透明背景**（右側模擬器另提供簡報選配之「大成殿實景穿透預覽」）。
2. **官方 10 張原圖全實裝＋毛筆書法手寫喚醒**：
   - 第一幕（State 0–4）與軌道一（地圖、大成殿建築彩蛋、4 面御匾與下馬碑、六佾舞影片與籥／翟舞器解構）100% 採用 `assets/track1/` 內之官方 `1512 × 2688` 原圖。
   - State 1「有朋自遠方來／不亦樂乎」以雙行 `clip-path` 由上而下逐筆手寫揭露（含筆尖淡金微光）。
3. **文化史實與官方 CIS 規範**：
   - 全系統統一為臺南孔廟史實**「六佾舞」**、**「雅樂十三音」**、孔廟紅 **`PANTONE 179C` (`#C8102E`)**、儒學靛 **`PANTONE 2728C` (`#0047BA`)**。
4. **語音同步策略與開源 AI 聲優整合**：
   - 喚醒 State 1、精簡版 State 2 自我介紹與關卡一原廠 `Neo_子墨_穩健` 通關祝賀維持聲畫同步；其餘地圖／彩蛋／匾額／六佾舞解說改為參觀者按需點選「`🔊 聽禮虎解說`」，底部迷你播放器完整支援 **⏸ 暫停 / ▶ 繼續 / ↻ 重聽 / ✕ 關閉**。
   - 內建「**🎙 問問禮虎**」離線孔廟知識圖譜問答（附一鍵導航按鈕）與 **GitHub 開源本地 TTS 轉接器**（支援 `FunAudioLLM/CosyVoice 2/3`、`GPT-SoVITS`、`Fish Speech`）。
5. **軌道二「君子養成記」＋ Zero-Storage 零儲存隱私**：
   - 關卡一三揖題＋對準禮虎作揖剪影 3 秒拍照 → 關卡二雙層青銅編鐘 Web Audio 合奏 → 關卡三論語語音接龍（含 8 秒高噪音字卡保底）→ 關卡四 Canvas 2D 合成 9:16 數位君子御守＋5 分鐘效期離線 QR Code（影像僅暫存 RAM，絕不落盤）。

---

## 3. 同事快速修改入口地圖

| 想修改的內容 | 對應檔案路徑 |
| :--- | :--- |
| 四語系按鈕與介面文案（中／EN／日／韓） | `js/core/i18n.js` |
| 20 景點介紹、建築彩蛋、4 面御匾、六佾舞與論語題庫 | `js/core/temple-data.js` |
| 禮虎語音台詞與開源 TTS / 暫停引擎 | `js/core/liho-voice.js`、`docs/LIHO_VOICE_SCRIPT.md` |
| 替換為原廠 `Neo_子墨_穩健` 實錄 MP3 音檔 | `assets/audio/lines/` + `assets/audio/lines/manifest.json` |
| 「問問禮虎」離線知識庫與跳轉邏輯 | `js/components/ai-concierge.js` |
| 第一幕迎賓與軌道一／二各畫面邏輯 | `js/screens/onboarding.js`、`track1-*.js`、`track2-*.js` |
| 透明 OLED 色彩權杖、原圖裁切座標與動效曲線 | `styles/tokens.css`、`styles/oled-layout.css`、`styles/animations.css` |
| 完整系統設計架構書與 GitHub 協作指南 | `docs/SYSTEM_ARCHITECTURE_SPEC.md`、`docs/GITHUB_COLLABORATION_GUIDE.md` |

---

## 4. 團隊 GitHub 協作規範

詳細上架與同事操作步驟請見 **`docs/GITHUB_COLLABORATION_GUIDE.md`**；若使用 Antigravity / AI 編輯器接續開發，可直接參考 **`HANDOFF_FOR_PC.md`** 內的交接提示詞。

1. **禁止直接推送未測試修改至 `main`**：修改前請先建立功能分支（如 `git checkout -b feat/your-change`）。
2. 本機雙擊啟動器實測確認無 Console 錯誤與破版後，提交並發起 **Pull Request (PR)** 合併回 `main`。
