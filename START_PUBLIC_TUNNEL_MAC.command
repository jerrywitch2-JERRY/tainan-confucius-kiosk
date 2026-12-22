#!/bin/zsh
# ==============================================================================
#  全臺首學・臺南孔廟 — 免費加密 HTTPS 公開分享通道 (Cloudflare Quick Tunnel)
#  用途：讓遠端同事、或想在手機/筆電測試「🎙 語音提問」與「📷 作揖鏡頭」的同事，
#        透過安全 HTTPS 網址直連您 Mac 上的 8766 伺服器（含 M4 Pro 大語言模型＋禮虎即時原音）！
#  安全：免註冊帳號，臨時隨機網址只在您開啟此視窗期間有效，關閉視窗即立刻下線。
# ==============================================================================

set -u
WEB_PORT="${1:-8766}"
BIN_DIR="$HOME/.local/bin"
CF_BIN="$BIN_DIR/cloudflared"

clear
echo "========================================================================="
echo "  🌐 全臺首學・臺南孔廟 — 加密 HTTPS 團隊測試分享通道"
echo "========================================================================="

# 確認 8766 伺服器已啟動
if ! curl -fsS "http://127.0.0.1:${WEB_PORT}/" >/dev/null 2>&1; then
  echo ""
  echo "❌ 偵測到本機伺服器 (http://localhost:${WEB_PORT}) 尚未啟動！"
  echo "   請先雙擊同資料夾的：START_TEAM_TEST_MAC.command"
  echo "   等畫面顯示「全部功能已啟動」後，再重新雙擊本檔案即可。"
  echo ""
  read -r "?按 Enter 鍵關閉視窗..."
  exit 1
fi

# 檢查 cloudflared（系統已裝或 ~/.local/bin/cloudflared）
if command -v cloudflared >/dev/null 2>&1; then
  CF_BIN="$(command -v cloudflared)"
elif [[ ! -x "$CF_BIN" ]]; then
  echo ""
  echo "⬇️  首次使用正在下載官方免費單檔 cloudflared (Apple Silicon arm64)..."
  mkdir -p "$BIN_DIR"
  ARCH="$(uname -m)"
  if [[ "$ARCH" == "arm64" ]]; then
    DL_URL="https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-darwin-arm64.tgz"
  else
    DL_URL="https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-darwin-amd64.tgz"
  fi
  TMP_TGZ="/tmp/cloudflared-mac.tgz"
  if curl -fL --progress-bar "$DL_URL" -o "$TMP_TGZ" && tar -xzf "$TMP_TGZ" -C "$BIN_DIR" && chmod +x "$CF_BIN"; then
    rm -f "$TMP_TGZ"
    echo "✅ cloudflared 安裝完成（已保存至 $CF_BIN，日後免重載）！"
  else
    echo "❌ 下載 cloudflared 失敗，請確認網路連線（或改用 Homebrew：brew install cloudflared）。"
    read -r "?按 Enter 鍵關閉視窗..."
    exit 1
  fi
fi

echo ""
echo "🚀 正在建立免費 HTTPS 加密分享網址（轉發至 http://127.0.0.1:${WEB_PORT}）..."
echo "   下方出現 https://xxxxxx.trycloudflare.com 後："
echo "   ① 直接貼該網址給同事 → 即可體驗完整功能＋大語言模型＋麥克風／作揖鏡頭"
echo "   ② 或貼 GitHub Pages 橋接網址：https://jerrywitch2-JERRY.github.io/tainan-confucius-kiosk/?ai=https://xxxxxx.trycloudflare.com"
echo "   ⚠️  測試結束後按 Ctrl+C 或直接關閉本視窗，網址即刻失效下線。"
echo "========================================================================="
echo ""

exec "$CF_BIN" tunnel --url "http://127.0.0.1:${WEB_PORT}"
