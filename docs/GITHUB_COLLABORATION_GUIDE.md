# GitHub 上架、邀請同事與團隊協作操作指南

本指南專為「全臺首學・臺南孔廟 55 吋透明 OLED 互動原型（`tainan-confucius-kiosk/`）」編寫，提供**免終端機（GitHub Desktop）**與**終端機（Git CLI）**兩種方式，讓你在 3 分鐘內安全分享給同事共同修改。

> ⚠️ **最重要安全守則**：建立儲存庫時請**務必勾選 Private（私人儲存庫）**，保護商業字體、臺南孔廟官方「禮虎 Li-Ho」IP 與內部視覺原稿。

---

## 一、將專案首次上傳到 GitHub（二選一）

### 路線 A：使用 GitHub Desktop（最簡單、免敲任何指令，推薦！）

1. 前往 [desktop.github.com](https://desktop.github.com/) 下載安裝 **GitHub Desktop**（Mac / Windows 皆支援）並登入你的 GitHub 帳號。
2. 開啟 GitHub Desktop，點選上方選單 **File → Add Local Repository...**。
3. 選擇專案資料夾：`tainan-confucius-kiosk`（外接硬碟或已複製到電腦中的資料夾皆可）。
4. 若系統提示「This directory does not appear to be a Git repository」，點擊藍字 **create a repository**，確認 Name 為 `tainan-confucius-kiosk` 後按 **Create Repository**（`.gitignore` 與 `.gitattributes` 已備妥，會自動排除垃圾檔）。
5. 點擊右上角藍色按鈕 **Publish repository**：
   - ✅ **務必勾選 `Keep this code private`**（私人儲存庫！）
   - 點擊 **Publish Repository**，等待約 15–30 秒上傳完成（全專案約 83 MB，最大單檔 12 MB，無須 Git LFS）。

---

### 路線 B：使用終端機 Git 指令（適用於 Windows PC 或已安裝 Xcode 工具的 Mac）

> 若在 Mac 上看到 `xcode-select: error: No developer tools were found`，請先在終端機執行 `xcode-select --install` 完成安裝（或直接在已裝 Git for Windows 的 PC 上執行）。

1. 先到 [github.com/new](https://github.com/new) 建立一個新的 **Private（私人）** 儲存庫，命名為 `tainan-confucius-kiosk`（**不要**勾選 Add a README 或 .gitignore，保持全空）。
2. 在終端機（Mac Terminal / Windows PowerShell）進入 `tainan-confucius-kiosk` 資料夾後依序執行：

```bash
git init -b main
git add .
git commit -m "feat: initial Tainan Confucius Temple 55-inch Transparent OLED v4.0 prototype"
git remote add origin https://github.com/<你的GitHub帳號>/tainan-confucius-kiosk.git
git push -u origin main
```

---

## 二、邀請其他同事加入修改

1. 在瀏覽器開啟剛剛建立的 GitHub 儲存庫頁面。
2. 點選上方分頁 **Settings（設定）** → 左側欄 **Collaborators（協作者）**。
3. 點選綠色按鈕 **Add people**，輸入同事的 **GitHub 帳號名稱** 或 **註冊 Email**。
4. 同事到信箱點擊 **Accept invitation（接受邀請）** 後，即擁有拉取與推送修改的權限。

---

## 三、同事拿到連結後如何下載、預覽與修改？

### 步驟 1：下載專案到同事電腦
- **用 GitHub Desktop**：點擊 **File → Clone Repository** → 選 `tainan-confucius-kiosk` → 按 **Clone**。
- **用終端機指令**：
  ```bash
  git clone https://github.com/<你的GitHub帳號>/tainan-confucius-kiosk.git
  cd tainan-confucius-kiosk
  ```

### 步驟 2：開新分支再改（避免多人覆蓋衝突）
- **GitHub Desktop**：點上方 `Current Branch` → **New Branch**（例如命名 `feat/update-copy` 或 `fix/map-style`）。
- **終端機指令**：
  ```bash
  git checkout -b feat/update-copy
  ```

### 步驟 3：本機即時預覽與修改
- Windows 同事直接雙擊 **`START_WINDOWS.bat`**；Mac 同事雙擊 **`START_MAC.command`**，瀏覽器會開啟 `http://localhost:8765`。
- 改完任何 HTML / CSS / JS 後按 `Ctrl + Shift + R`（Mac 為 `Cmd + Shift + R`）即可立即看到效果。
- 若同事也使用 Antigravity / AI 協作工具，直接將資料夾設為工作區並貼上 `HANDOFF_FOR_PC.md` 中的交接提示詞即可快速上手。

### 步驟 4：送出修改並請你審核合併（Pull Request）
- **GitHub Desktop**：左下角填寫修改摘要 → 點 **Commit to feat/update-copy** → 點上方 **Publish branch** → 點 **Create Pull Request**。
- **終端機指令**：
  ```bash
  git add .
  git commit -m "chore: update plaque narration and button spacing"
  git push -u origin feat/update-copy
  ```
  接著在 GitHub 網頁點選 **Compare & pull request**。
- 你在 GitHub 網頁檢視差異（Files changed）確認無誤後按 **Merge pull request**，所有同事再按一次 **Fetch / Pull** 就能同步到最新版！

---

## 四、常見問題排解

| 問題 | 解決方法 |
| :--- | :--- |
| Windows 同事雙擊 `START_WINDOWS.bat` 出現亂碼或閃退 | 本專案 `.gitattributes` 已強制鎖定 `.bat` 與 `.ps1` 為 CRLF；若曾手動轉檔，請確認檔尾為 CRLF 或改右鍵以「系統管理員／PowerShell」執行。 |
| 上傳時出現 `._*` 檔案 | `.gitignore` 已自動忽略 `._*` 與 `.DS_Store`，不會被加入版本控制。 |
| 想同步替換原廠 `Neo_子墨_穩健` 語音檔 | 將錄製好的 `.mp3` 依 `docs/LIHO_VOICE_SCRIPT.md` 檔名放入 `assets/audio/lines/` 並更新 `manifest.json` 後推送，所有同事 `git pull` 後即同步擁有新原聲。 |
