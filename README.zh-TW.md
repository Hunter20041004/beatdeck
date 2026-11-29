# Beatdeck

**別再換投影片，讓舞台動起來。**
Beatdeck 是一套開源的 Agent Skill，包含舞台執行引擎和無頭瀏覽器（Headless Chromium）工具組，用來做「像動態影片、由講者一下一下按著前進」的 HTML 簡報；同一份 HTML 就能當現場簡報、講者備忘錄、講稿、PDF、分享檔，也能錄成 60fps 影片

---

## 核心想法

投影片每按一下就把整張畫面丟掉；Beatdeck 的簡報從頭到尾只有**一個舞台、一組演員**，每按一下只說「大家下一步站哪」，演員自己走過去，觀眾看到的是「什麼變了」：

- 43 位報名者剩 37、再剩 14、最後只有一對真的見到面
- 12 款商品收斂成 3 款
- 水位線往上漲
- 灰色小點長成品牌標誌

| | 投影片工具 | 程式化影片框架（Remotion） | Beatdeck |
| :--- | :--- | :--- | :--- |
| **按一下會發生什麼** | 整張畫面換掉 | （只能播放，不能手動按） | 同一批演員移到新位置 |
| **製作單位** | 一頁頁 | 逐格寫元件動畫 | `BEATS`：一按一變化，寫成演員的站位 |
| **數字怎麼呈現** | 寫在文字框裡 | 手刻動畫 | 真實數量就是演員（43 位使用者＝43 個點） |
| **輸出** | 講稿另外寫，容易對不上 | 只有影片 | 同一份檔案產出現場簡報、講稿、PDF、分享檔、MP4 |
| **執行環境** | 辦公軟體或雲端服務 | Node、打包器、React | 純 HTML/CSS/JS ＋ Playwright Chromium（輸出 MP4 另需 `ffmpeg`） |

### v2.0 新增

- **常駐演員舞台引擎**（`runtime/beatdeck-stage.js`）
  - 用 `data-cast`／`data-group` 標出演員，每一拍只寫演員狀態（`{ x, y, s, o, cls, w, h }`），中間的移動由引擎補上
  - 文字放在獨立的分層：同一句不變就留著，數字從上一拍的值接著滾
  - 每拍的狀態都從第 1 拍一路推算過來，所以往回翻、跳頁、靜態截圖和 PDF 都會一樣
  - 內建完整的 `window.__beatdeck` v1.0 規格
- **換拍連續畫面工具**（`scripts/filmstrip.mjs`）：拍下每次按完後 0–2.2 秒的連續畫面，用眼睛確認有東西延續、在移動
- **方法改以演員為核心**
  - 1.x 是每拍重建一整張畫面，所以每份簡報換拍的手感都一樣；v2 把「誰在台上」當成第一個決定
  - 整張畫面淡出再淡入只留給章節轉換
  - 構圖原型改成整份選一種
  - 精細度的力氣放在常駐的演員上
- **全新 22 拍示範簡報**，以新引擎製作

## 快速安裝

下載 `beatdeck`、在本機安裝 Playwright Chromium，再建立符號連結到你的 AI Coding Agent 技能目錄：

```bash
git clone https://github.com/Hunter20041004/beatdeck.git
cd beatdeck
npm install
npx playwright install chromium
```

> **提醒：** 請務必在每台要執行工具的電腦上於技能目錄內執行 `npm install && npx playwright install chromium`；切勿直接跨機複製 `node_modules/` 或漏裝套件，否則 CLI 工具將無法啟動 Chromium。

### 各工具安裝路徑

- **Antigravity**：
  ```bash
  mkdir -p ~/.gemini/config/skills
  ln -s "$(pwd)" ~/.gemini/config/skills/beatdeck
  ```
- **Claude Code**：
  ```bash
  mkdir -p ~/.claude/skills
  ln -s "$(pwd)" ~/.claude/skills/beatdeck
  ```
- **Codex / 共用 Agent Skills 目錄**：
  ```bash
  mkdir -p ~/.agents/skills ~/.codex/skills
  ln -s "$(pwd)" ~/.agents/skills/beatdeck
  ln -s "$(pwd)" ~/.codex/skills/beatdeck
  ```
- **Cursor**：
  ```bash
  # 全域安裝
  mkdir -p ~/.cursor/skills
  ln -s "$(pwd)" ~/.cursor/skills/beatdeck

  # 或單一專案安裝（在專案根目錄執行）
  mkdir -p .cursor/skills
  ln -s /path/to/beatdeck .cursor/skills/beatdeck
  ```

> 裝好後，只要請 AI 幫你做簡報、Demo 導覽、產品介紹或技術分享，它就會照 `SKILL.md` 做：先釐清受眾和真實素材，跟你對齊演員和視覺方向，先做出演員再寫 `BEATS`，再用無頭瀏覽器 Chromium 檢查排版和換拍，最後才交件

---

## 預覽示範簡報

直接用瀏覽器打開內附的 22 拍示範簡報 `examples/beatdeck-intro/deck.html`，或執行 CLI 工具實測：

```bash
# macOS 直接開啟
open examples/beatdeck-intro/deck.html

# 或啟動本地靜態伺服器
npx serve .
# 開啟 http://localhost:3000/examples/beatdeck-intro/deck.html
```

### 現場簡報快捷鍵

- `ArrowRight` / `Space` / `PageDown` / 點擊畫面右側 75%：下一拍
- `ArrowLeft` / `PageUp` / `Backspace` / 點擊畫面左側 25%：上一拍
- `Home` / `End`：跳至第一拍 / 最後一拍
- `N`：開關講者備忘錄（顯示章節、`say` 講稿、預估秒數）
- `C`：開關右下角 `400×300` 講者視訊子母畫面安全區（PiP Safe Zone）
- `F`：切換全螢幕
- `B`：黑幕（再按一次回來）

### 網址模式參數

- `?p=N`：直接跳至第 `N` 拍（從 1 開始）
- `?still`：關閉所有過場動畫並隱藏操作介面與字幕，直接定格截圖
- `?video`：錄影模式，隱藏操作介面但保留 `#stage` 與 `#subtitle` 字幕層
- `?bare`：純舞台模式（連 `#subtitle` 一併隱藏；搭配 `?still&bare` 可產出乾淨分鏡縮圖）

---

## CLI 工具指令總覽

從任意專案工作目錄執行時，請將 `<skill-dir>` 換成放置 `SKILL.md` 的資料夾路徑（需 Node.js >= 20）：

```bash
# 1. 版面與介面規範檢查（零 console error、零破圖、零超框、零中英文意外斷行）
node <skill-dir>/scripts/lint.mjs <path/to/deck.html>

# 2a. 每一拍定格畫面的總覽圖
node <skill-dir>/scripts/stills.mjs <path/to/deck.html> [--cols 4] [--out stills.png]

# 2b. 看每次按完後發生什麼（選定換拍的 0–2.2 秒連續畫面）
node <skill-dir>/scripts/filmstrip.mjs <path/to/deck.html> [--beats 3,7,12 | --all] [--out strip.png]

# 3. 從 BEATS 匯出含時間軸與講者統計的 Markdown 講稿（未指定 --out 時直接輸出至 stdout）
node <skill-dir>/scripts/script-export.mjs <path/to/deck.html> [--out script.md] [--rate 3.6]

# 4. 匯出 1920x1080 簡報 PDF 或多欄分鏡表（Storyboard）PDF（預設輸出 ./deck.pdf 或 ./storyboard.pdf）
node <skill-dir>/scripts/pdf-export.mjs <path/to/deck.html> [--mode slides|storyboard] [--out deck.pdf] [--cols 2]

# 5. 將本機 CSS、JS、字型與圖片內嵌為單一可離線分享的 HTML 檔（預設輸出 <deckDir>/<name>-share.html）
node <skill-dir>/scripts/bundle-share.mjs <path/to/deck.html> [--out deck-share.html]

# 6. 以虛擬慢動作時鐘錄製不掉幀的 60fps H.264 MP4（未加 --frames-only 時需安裝 ffmpeg）
node <skill-dir>/scripts/record-video.mjs <path/to/deck.html> [--out deck.mp4] [--plan plan.json] [--fps 60] [--slow 3] [--audio track.wav] [--frames-only]
```

在 `beatdeck` 目錄內直接用示範檔試跑：

```bash
node ./scripts/lint.mjs examples/beatdeck-intro/deck.html
node ./scripts/filmstrip.mjs examples/beatdeck-intro/deck.html --out /tmp/beatdeck-filmstrip.png
node ./scripts/script-export.mjs examples/beatdeck-intro/deck.html --out /tmp/beatdeck-script.md
node ./scripts/pdf-export.mjs examples/beatdeck-intro/deck.html --mode storyboard --cols 2 --out /tmp/beatdeck-storyboard.pdf
node ./scripts/bundle-share.mjs examples/beatdeck-intro/deck.html --out /tmp/beatdeck-share.html
```

---

## 專案結構

- `SKILL.md` — AI Agent Skill 核心指引與工作流程
- `runtime/beatdeck-stage.js` — 常駐演員舞台引擎，內建 `window.__beatdeck` v1.0 規格
- `references/craft-and-direction.md` — 挑演員、視覺方向提案、動態強度、拍的寫法、演員精細度關卡與交付前審查
- `references/stage-contract.md` — `window.__beatdeck` v1.0 規格與引擎的拍欄位說明
- `references/export-and-recording.md` — CLI 參數細節與自訂 `--plan` 時間表格式
- `scripts/` — Chromium 檢查器、逐拍總覽圖、換拍連續畫面、講稿匯出、PDF 匯出、單檔打包與 60fps 錄影工具
- `examples/beatdeck-intro/` — 用新引擎做的 22 拍示範簡報（`deck.html` 和一份 `beatdeck-stage.js`）
- `tests/e2e.test.mjs` — 端對端測試套件（`npm test`）

---

## 授權條款

[MIT](LICENSE) — Copyright (c) 2026 Hunter Tseng
