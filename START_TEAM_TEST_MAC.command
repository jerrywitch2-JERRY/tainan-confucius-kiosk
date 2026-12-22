#!/bin/zsh
# ==============================================================================
#  全臺首學・臺南孔廟 55" 透明 OLED 智慧導覽 — 明日同事全功能實測一鍵啟動器 (Mac M4 Pro)
#  功能：同時啟動「單一埠網頁伺服器 (0.0.0.0:8766 + /api/* 反向代理)」與
#        「M4 Pro 本機大語言模型 Qwen2.5-7B + 1:1 禮虎即時原音 Qwen3-TTS (127.0.0.1:8767)」
# ==============================================================================

set -u
cd "$(dirname "$0")"
PROJECT_DIR="$(pwd)"
WEB_PORT="${1:-8766}"
AI_PORT="${LIHO_AI_PORT:-8767}"

# 優先使用永久環境 ~/.liho-mlx-venv（跨重開機保留），若無則退回 /tmp
if [[ -x "$HOME/.liho-mlx-venv/bin/python" ]]; then
  AI_PYTHON="$HOME/.liho-mlx-venv/bin/python"
elif [[ -x "/tmp/liho-mlx-venv/bin/python" ]]; then
  AI_PYTHON="/tmp/liho-mlx-venv/bin/python"
else
  AI_PYTHON=""
fi

clear
echo "========================================================================="
echo "  全臺首學・臺南孔廟 55\" 透明 OLED 互動原型 — 同事全功能實測伺服器"
echo "========================================================================="
echo "  專案路徑：$PROJECT_DIR"
echo ""

# 清理先前殘留同埠進程（避免埠口衝突）
for p in "$WEB_PORT" "$AI_PORT"; do
  EXISTING_PIDS=$(lsof -tiTCP:"$p" -sTCP:LISTEN 2>/dev/null || true)
  if [[ -n "$EXISTING_PIDS" ]]; then
    echo "[資訊] 偵測到埠口 $p 已有舊行程，正在先清理..."
    echo "$EXISTING_PIDS" | xargs kill 2>/dev/null || true
    sleep 1
  fi
done

AI_PID=""
WEB_PID=""

cleanup() {
  echo ""
  echo "[關閉中] 正在安全停止網頁伺服器與 M4 Pro AI 大腦..."
  [[ -n "$WEB_PID" ]] && kill "$WEB_PID" 2>/dev/null || true
  [[ -n "$AI_PID" ]] && kill "$AI_PID" 2>/dev/null || true
  wait 2>/dev/null || true
  echo "[完成] 所有測試服務已安全關閉，您可以安心關機或退出外接硬碟。"
}
trap cleanup INT TERM EXIT

# 1. 啟動 M4 Pro 邊緣大語言模型 + 1:1 禮虎即時原音伺服器
if [[ -n "$AI_PYTHON" ]]; then
  echo "[1/2] 正在載入 Apple Silicon 邊緣大語言模型 (Qwen2.5-7B) + 1:1 禮虎原音 (Qwen3-TTS)..."
  echo "      Python 環境：$AI_PYTHON"
  "$AI_PYTHON" "$PROJECT_DIR/tools/liho_ai_server.py" --port "$AI_PORT" &
  AI_PID=$!
else
  echo "[警告] 找不到 ~/.liho-mlx-venv，將僅啟動網頁伺服器（仍可使用離線 168 支原音與知識圖譜）。"
fi

# 2. 啟動單一入口網頁伺服器（內建 /api/* 反向代理）
echo "[2/2] 正在啟動單一入口網頁伺服器 (0.0.0.0:$WEB_PORT)..."
LIHO_AI_PORT="$AI_PORT" /usr/bin/ruby "$PROJECT_DIR/serve.rb" "$WEB_PORT" &
WEB_PID=$!

# 3. 等待雙模型就緒（最多 60 秒）
if [[ -n "$AI_PID" ]]; then
  echo ""
  echo "⏳ 等待 M4 Pro GPU 載入雙模型就緒（通常約 3~8 秒）..."
  for i in {1..60}; do
    if curl -fsS "http://127.0.0.1:${WEB_PORT}/api/health" 2>/dev/null | grep -q '"ready": true'; then
      echo "✅ M4 Pro 邊緣大語言模型＋1:1 禮虎即時原音已全面就緒！"
      break
    fi
    sleep 1
  done
fi

# 4. 取得公司 Wi-Fi 區網 IP 並印出分享資訊
LAN_IP=$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null || true)

echo ""
echo "========================================================================="
echo "  🚀 全部功能已啟動！請把以下網址貼給同事打開即可開始測試："
echo ""
echo "  ▶ 您本機測試網址 ： http://localhost:${WEB_PORT}"
if [[ -n "$LAN_IP" ]]; then
  echo "  ▶ 同公司 Wi-Fi 同事網址 ： http://${LAN_IP}:${WEB_PORT}"
else
  echo "  ▶ 同公司 Wi-Fi 同事網址 ： 請看上方 LAN Share 欄位"
fi
echo ""
echo "  💡 需要「遠端分享」或讓同事在手機/筆電測試「🎙語音麥克風＋📷作揖鏡頭」？"
echo "     → 保持此視窗開著，直接再雙擊同資料夾的："
echo "       START_PUBLIC_TUNNEL_MAC.command"
echo "     → 3 秒就會產出一條加密 https://xxxx.trycloudflare.com 公開測試網址！"
echo ""
echo "  ⚠️  測試期間請勿關閉此視窗（按 Ctrl+C 或關閉視窗即結束分享）。"
echo "========================================================================="
echo ""

# 自動為您本機開啟瀏覽器預覽
open "http://localhost:${WEB_PORT}" 2>/dev/null || true

# 持續保持前景運行，直到使用者關閉視窗或按下 Ctrl+C
wait "$WEB_PID"
