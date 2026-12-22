#!/bin/bash
cd "$(dirname "$0")"
echo "啟動臺南孔廟 55 吋透明 OLED 互動原型：http://localhost:8765"
(sleep 1 && open "http://localhost:8765") &
ruby serve.rb 8765
