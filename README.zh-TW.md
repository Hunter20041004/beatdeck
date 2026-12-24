# Beatdeck

**像拍片一樣做簡報，一份 HTML 直接打通現場演講、講稿、分鏡 PDF 與 60fps 影片。**  
這是一套開源的 Agent Skill 與無頭瀏覽器（Headless Chromium）工具組，教 AI 用「單一視覺世界＋無框卡片構圖＋高完成度主視覺製作＋節拍（Beat）敘事」打造電影感 HTML 簡報，徹底告別千篇一律的投影片卡片套版。

---

## 跟傳統簡報、影片工具有什麼不同？

| | 傳統投影片（PPT / 簡報生成器） | 程式化影片框架（Remotion） | Beatdeck |
| :--- | :--- | :--- | :--- |
| **視覺結構** | 一頁頁割裂的方框與條列式清單 | React 時間軸元件與建置流程 | 每個主題自創一個 `1920×1080` 連續視覺舞台與無卡片構圖 |
| **製作單位** | 靜態頁面排版 | 逐幀撰寫 JSX 動畫 | 敘事節拍（`BEATS`）搭配 `at()` 節拍內動態編排 |
| **風格與主視覺** | 制式套版主題與預設轉場 | 手動刻寫元件動畫 | **從主題本身找出一個視覺方向** ＋ **主視覺精雕關卡** ＋ 動態基調與 2–3 個招牌時刻 |
| **單一資料來源** | 投影片與講稿分開寫，改完就不同步 | 只能輸出影片，無法直接上台簡報 | 同一份 HTML 同時產出現場簡報、備忘錄、講稿、PDF、分享檔與 MP4 |
| **執行環境** | 辦公軟體或雲端簡報服務 | Node + 打包器 + React 生態系 | 純原生 HTML/CSS/JS ＋ Playwright Chromium（輸出 MP4 時另需 `ffmpeg`） |

### v2.3 新增亮點：給建議的分析報告

- **多了一種專業簡報。** 個股報告、產業報告、原物料報告、行銷提案、商業競賽，都是看完就要做決定的簡報。封面後面先用一頁把建議、數字和理由講完，接著每個理由一頁，再來是同業比較、數字怎麼算、好壞三種情況和風險。做法寫在 `references/deep-decks.md` 第 6 節，`new-deck.mjs` 認得這些頁，會先放好每一頁該有什麼。
- **圖表工具多了五種。** `table` 做比較表和財務表，選中的那一欄和估計的年份會標出來；`rating` 是看壞到看好的量尺；`stack` 是堆疊長條；`forecast` 畫預測和可能的範圍；`lanes` 把幾家公司的時程放在同一條時間軸上。還沒發生的一律畫成虛線或空心，不會跟已經發生的混在一起。
- **一份用真實資料做的示範：** `examples/foundry-report/deck.html`，2027 年晶圓代工展望，11 頁加 2 頁附錄，算市占的那頁可以自己拉成長率。
- **報告的用字也有規則了**（`references/ai-tells.md` 第 4 節）：數字後面講發生了什麼，動詞用平常講話的，算法只留會影響結論的那一句。
- **Lint 改了兩個地方。** 表格的字變多、往下長到蓋住別的字時會提醒；「先進製程」「請假天數」開頭的標題不再被當成句子。

### v2.2 新增亮點：動得更快、內容更深、頁面可以操作

- **一按就到位。** 演員移動從 1.4 秒縮短到 0.6 秒，文字和數字直接站好，要離開的東西 0.15 秒就消失，屬於一起的東西一起出現。只有順序本身就是重點的那一頁，才讓東西一個接一個出來；如果整份簡報一直讓觀眾等，lint `motion-one-by-one` 會提醒。每份簡報都帶著自己的引擎，所以你手上的舊簡報不會變。
- **內容更深的簡報。** 研究、課程和營運檢討用 `new-deck.mjs --format deep`，讓人自己讀的報告用 `--format read`。這兩種有專屬指引（`references/deep-decks.md`）、加資料時座標軸不會跑掉的圖表工具（`runtime/beatdeck-figures.js`）、附錄頁，列印時一頁一張紙。
- **頁面可以操作。** 一拍可以帶 `values`：觀眾拉滑桿或點選項，頁面上的發現、圖表和資料點會跟著變。Lint 會把每個控制項推到兩端，看哪裡會壞。
- **用數字畫圖。** `Beatdeck.figure` 用幾個數字畫出一張圖，每一拍給新的數字，圖就從原本的樣子動到新的樣子。
- **標題寫這頁有什麼，發現寫在頁面裡。** Lint 用 `sentence-title`、`no-claim`、`same-build`、`number-crowd` 取代 `headline-length`。一頁放多少東西，看觀眾怎麼看這份簡報，每份各自決定。
- **只問製作者一次，** 而且只問事實和決定。畫面怎麼做由 AI 從主題裡找：兩三樣有意義的東西，照真實資料畫出來。
- **上台當天用得到的：** 按 `P` 開講者視窗（講稿和計時），手機可以左右滑動換頁，`fonts.mjs` 給字型名稱就能從 Google Fonts 抓，分享檔裡附上每一頁的圖片，在不執行程式的預覽畫面也看得到內容。
- **場景簡報：** 內建換頁不會再把舊頁留在新頁上面。
- **`evals/`** 收錄用 skill 和不用 skill 的盲測比較，每次結果都寫下來，輸的也寫。

### v2.1 新增亮點：主角可有可無、先問再給方向、預設動態更順

- **不一定每份簡報都有主角。** 報告、方法、論點這類主題可以沒有主角，由論點本身撐起整份簡報；有主角的簡報，主角也只在有戲的那幾拍出場，不用前三拍就登場、不用出現在三分之一的拍子，也不用一直留在台上。lint `protagonist` 只在兩種情況提醒：骨架寫了主角卻沒有任何元素標記，或標了主角卻從頭到尾沒出現。
- **視覺方向分兩輪對齊。** 先一題只問一件事、每題附選項（底色深淺、色彩、畫面靠什麼撐、怎麼動、一頁放多少、文字口吻），被否決時才知道是哪一項不對；答完之後給一個大方向，裡面留兩三個選項讓製作者挑，不再一次丟兩三套整包的方向。
- **預設動態順暢、乾淨俐落**，像一台一直往前走的鏡頭：全場同一條減速曲線，文字整塊進場後就停住，舊內容離開的同時新內容進來（章節之間的 `cut` 是唯一例外），不回彈、不逐字進場、不放裝飾用的待機循環。製作者可以改選更沉穩或更活潑。

### v2.0 新增亮點：一個舞台，演員不下台

拿 Beatdeck 的簡報和它當初參考的那幾份手工簡報比對，發現 1.x 版一直缺一件事：那幾份簡報從頭到尾只有一個舞台、一組演員，每按一下只是讓同一批東西移動。43 個點隨著流失一個個變灰，47 張商品方塊收斂成 3 張，水位線往上漲。每按一下就換一張畫面的簡報，不管轉場設計得多好，看起來還是在換投影片。v2.0 把演員變成預設：

- **演員引擎（cast runtime）**（`runtime/beatdeck-stage.js`、`new-deck.mjs --engine cast`，現在是預設）
  - 演員都在 `#world` 這同一個舞台上，每一拍只寫它們的狀態（`{ x, y, s, r, o, cls, w, h, d, vars }`），中間的移動由引擎補上，約 1.4 秒、慢慢停下。
  - 文字放在獨立的分層，沒變的字留著，數字從上一拍的值接著滾。
  - `data-stay` 讓演員在沒被提到的拍子裡留在原位（例如角色和它收集到的道具，在它們還有戲的那段）。
  - 每拍狀態都從第 1 拍推算過來，往回翻、跳頁、定格和 PDF 都一致。
  - 內建完整的 `window.__beatdeck` v1.0 規格，所有工具、lint 和匯出照常可用。
- **真實數量就是演員**：43 位報名者是 43 個點，流失就是點變灰。寫法與實例在 craft-and-direction §2.9（角色收集道具、手電筒光圈照出遊戲畫面、真實截圖在手機框裡擦換）。
- **場景骨架保留**（`--engine scenes`），給章節之間真的是不同地方的簡報，搭配 v1.8–v1.12 的轉場設計。
- **新示範**：`examples/cast-intro/deck.html`，22 拍，用演員引擎製作。

### v1.12 新增亮點：轉場不再是選單裡挑的

用社團簡報實際播放檢查後，發現靜態截圖看不到的問題：頁與頁之間淡入淡出、緞帶和 logo 質感不合、內容晚到讓畫面半空、標題左緣差幾像素、標題寫成冗長的 AI 句子。v1.12 把每一項都變成規則和檢查：

- **不用選單式轉場。** 淡入淡出、推移、擦除、縮放、模糊是 PowerPoint 和 Canva 一鍵就有的效果；骨架預設改為看不見的 `cut`。每種故事關係（新章節、下一頁、看細節）配一種從題材本身做出來的轉場，寫在 `MOTION.relations`。執行環境內建三種實際播放驗證過的機制（`{ kit: "brush" | "card" | "dive" }`），以及轉場時保持不動的 `data-persist` 介面。Lint 新增 `transition-fade`、`transition-monotone`、`transition-relation`。
- **實速檢查。** `realtime.mjs` 以正常速度錄下每次換頁（往前與往回），每 100 ms 一格排成一張圖，並標出 `empty-frame`、`flat-frame`、`late-settle`。交付前以它取代慢動作膠捲。
- **標題簡潔、邊緣對齊。** Lint 新增 `headline-length`（超過約 14 個中文字或 10 個英文字，v2.2 已拿掉）、`edge-drift`（左緣差幾像素）、`anchor-jump`（主角在兩拍間跳動）。口號節奏檢查只抓句號結尾的對句，短名詞標題不再被誤判。
- **品牌是轉譯，不是貼上。** 已有品牌時第一個方向就是它，從真實檔案取色取材質；`META.brand` 讓品牌自己的漸層或玻璃通過 lint。
- **動態樣本關卡**：全面套用前先給樣本，被退兩輪就改問參考，不再瞎猜。`META.targetMinutes` 讓講稿匯出在時間超出或不足時提醒。

### v1.11 新增亮點：追問時直接附上選項

skill 每次需要問簡報製作者，例如誰會在台下、簡報用在哪裡、缺的數字、骨架、視覺方向、逐頁大綱，或意思不明確的修改要求，都會先根據已經讀到的資料整理出 2 到 4 個具體選項，標出推薦的那一個並附上依據，最後留一句「或告訴我你的想法」。缺的資料只會列出在資料裡找到的候選值和出處，或是處理缺口的方式，不會把自己編的數字當成選項。所有問題合成一則編號訊息，製作者一行就能回覆（例如 `1A 2C`）。等待回覆時，Claude 會先照推薦選項往下做。詳見 [`SKILL.md`](SKILL.md) 的 *Asking the Deck Maker*。

### v1.10 新增亮點：先確認故事骨架，再決定視覺

v1.8 的大綱確認是給簡報製作者看一頁一頁的清單，但最重要的問題在更高一層：論點對不對、順序對不對。架構對了，換什麼視覺都撐得住；架構錯了，頁面和動態都救不回來。v1.10 把架構拉成獨立的一步：

- **新的第 2 步：確認骨架**（craft-and-direction §0.3）。決定視覺之前，先給簡報製作者看一段簡短的骨架：承諾與主角、觀眾的**起點 → 終點**（進場時怎麼想、離場時該怎麼想或做什麼）、整體走法（情境 → 衝突 → 解決、問題 → 答案、任務 → 完成…），以及三到六個段落。每段寫一句主張、主角在這段做什麼、佔多少時間，還有**為什麼接在上一段後面**，用明確的關係說：*但是*、*所以*、*因為*、*例如*、*相較於*、*接下來時間推進*。「另外」不算關係，那是功能導覽的寫法。接著問製作者：開頭是不是觀眾現在的處境、這是不是你會用的論證順序、有沒有漏掉或可以跳過的段落。
- **骨架決定後面的一切。** 視覺方向（改為第 3 步）是同一個論點的不同場景；段落之間的關係決定換頁方式（*但是* → 硬切、*因為* → 拉近、*所以* → 主角出手）；轉折和佐證那兩段放招牌時刻。逐頁大綱（第 4 步）依段落分組，放不進任何段落的頁面，要嘛回頭問製作者，要嘛刪掉。
- **`META.spine`** 把確認過的骨架存在簡報裡。`script-export.mjs` 會在講稿最前面印出骨架，附上每段的頁數、時間和佔比，講者練的是整個論點，也看得到時間花在哪裡。
- **lint `spine`**（6 頁以上）：骨架缺少、沒有承諾或終點、某段沒有主張或沒寫為什麼接在後面、理由只有「另外」，或頁面用了骨架沒有的章節、跳過某段、走回前面的段落時，都會警告。

### v1.9 新增亮點：先找主角、轉場跟著劇情、舞台有物理感

用 v1.8 做出的簡報再檢查一次，發現三個缺口。它們不是少了幾條規則，而是 skill 少了三個觀念：

- **先找核心**（craft-and-direction §0）：決定視覺之前，先讀主題自己的介紹，用一句話寫出它的承諾，並點名**主角**，也就是這個承諾所依靠的角色、機制、物件或發現。視覺世界、招牌時刻和轉場都圍繞主角來做，最後用「遮住主角」檢查這份簡報是不是只剩功能導覽。lint `protagonist` 當時會要求用 `data-protagonist` 標出主角，並且在前三頁內出場、至少出現在三分之一的頁面（之後已放寬，見上方尚未發版的說明）。
- **轉場跟著劇情**（§2.7）：每次換頁都在說兩頁之間的關係，例如同一個物件的下一個狀態、拉近、前後對比、時間流逝、主角出手、新章節。每份簡報依自己有的關係做 2 到 4 種轉場，不再一種效果用到底。lint `transition-repeat` 會抓同一個轉場連續使用，或用在大部分換頁上。
- **舞台有物理感**（§2.8）：物件維持各自的前後層次，從開口進入手機或頁面，不會穿過邊框或彼此。lint 會在動畫進行中取樣，抓出 `frame-crossing`，也就是物件在動畫途中畫在容器邊框上、卻不在容器裡面。容器是標了 `data-frame` 的元素，或任何有 6px 以上邊框的元素。

### v1.8 新增亮點：有設計感的換頁與更清楚的流程

- **章節轉場（bridge）**：每次換頁都只是淡入淡出，看起來就像沒做選擇。現在每份簡報要從自己的視覺元素設計一種轉場，例如課表的時間線掃過、檔案翻頁、路線畫過去。在 `MOTION.bridges` 寫一次，每章開頭使用。見 [`references/craft-and-direction.md`](references/craft-and-direction.md) §2.7。
- **lint `transition-monotone`**：整份簡報的換頁全是淡入淡出時發出警告。這條不要求花樣變多，加一個章節轉場、`match` 或 `camera` 就能解除。章節轉場不算進 `transition-variety` 的「花俏轉場」次數。
- **大綱確認（新的第 3 步）**：動工前先列出每頁重點、講稿初稿，以及招牌時刻和章節轉場放在哪幾頁。
- **第 1 步改用一般說法問用途**（現場講、寄給別人看、列印、錄影），缺的資料一次問完。
- **修改步驟**：交付後只改簡報原檔，只重跑受影響的檢查，並更新之前交付過的所有匯出檔。
- **手機直放**時會提示轉成橫向。

### v1.7 新增亮點：冷測後的修正

只照這份文件從零做一份新簡報（一個選課工具的提案，用真實截圖），找到十個不順的地方，v1.7 一次修掉：

- **`fonts.mjs` 把字型嵌進簡報**：依簡報實際用到的字做子集化，並在簡報裡連結 `fonts/fonts.css`。lint、快照、分享檔和手機看到的會是同一套字。lint 另外會在文字落到簡報沒附的字型時給 `font-fallback` 提示（不會讓檢查失敗）。
- **招牌時刻的數量全文統一**：兩到三個「內容本身會動」的時刻。移除殘留的「Motion Intensity Tier」說法。
- **`carry(..., { size: true })`**：改動寬高，文字會重新排版，不會被拉扁；`scale` 仍保留給「縮進總結」的場合，文件寫明各自適用的情況。
- **lint**：舞台上沒補的 `[missing: …]` 算 `placeholder` 警告（`--strict` 會擋）；`text-density` 不計 `aria-hidden` 的裝飾；`small-capture` 會讀 `data-capture-dpr`，精準判斷 2x 截圖的字夠不夠大。
- **文件**：Route A 允許用真實資料在 DOM 忠實重建「招牌時刻要動的那一個產品元件」；方向提案那一步補上使用者不在線時怎麼做。
- **`filmstrip.mjs --frames`** 另存每個時間點的全尺寸 PNG；觸控螢幕上自動隱藏 HUD。

### v1.6 新增亮點：適合內容的動態

- **預設克制**：v1.5 加了很多特效，結果簡報把每一種都用上，看起來很廉價。現在先依簡報的**用途**決定動態基調（提案、研究報告、產品展示、故事、教學、遊戲發表），大部分頁面保持安靜，特效只留給一兩個「招牌時刻」。見 [`references/craft-and-direction.md`](references/craft-and-direction.md) §2。
- **安靜的新動作**：`rise`（小幅上移加淡入，長而柔的減速）、`unveil`（文字從自己的遮罩裡升起）、`focus`（其他內容淡下去，只留重點）。大部分頁面應該用這些。
- **只有程式做得到的招牌時刻**：新增 `carry()`，讓好幾頁變成同一個「活的物件」（排程自己重排、表格依規則重新排序、前面的細節飛進總結）。指引 §2.5 整理了六種做法：活的物件、把規則演出來、讓時間推動畫面、主題自己的物理（手電筒、墨水、撕日曆）、把歷史收進總結、同一張圖只變不同處。
- **新換頁 `dip`**：先淡出再淡入，中間經過背景色，兩頁內容不會疊在一起。
- **高級感的預設值**：換頁預設為 720 毫秒的 `dip`、柔和的減速曲線、不會彈跳的預設彈簧，`stamp` 與 `shake` 也變得更收斂。
- **檢查工具改抓「用太多」**：`motion-accent-overuse`（太多頁用重點特效）、`motion-busy`（一頁裡特效互相打架）、`motion-bounce`（到處彈跳）、`motion-travel`（元素從很遠飛進來）、`transition-variety`（花俏換頁太多種），另外 `motion-no-signature` 提醒長簡報至少要有一個亮點。v1.5 那四個鼓勵「更多變化」的警告已移除。
- **`upgrade-runtime.mjs`**：把舊簡報升級到新版執行環境，不動到設計。

### v1.5 新增亮點：動態設計更多元

- **換頁不再只有淡入淡出**：骨架內建 11 種換頁方式（硬切、淡入、推移、覆蓋、揭開、擦除、光圈、穿越放大、模糊對焦、共用元素接續、鏡頭平移），每一拍可用 `transition` 指定，倒退時自動反向播放，舊頁會帶著最後畫面離場。
- **新增動畫工具**：彈簧回彈 `spring`、多種錯開順序 `stagger`（由中心、兩端、可重現的隨機）、逐字拆分 `splitText`、遮罩擦除 `wipe`、光圈 `iris`、蓋章 `stamp`＋震動 `shake`、劃線 `strike`、沿路徑移動 `followPath`、路徑變形 `morph`、游標點擊 `cursor`、待機循環 `ambient`，以及 `data-depth` 景深視差與 `data-match` 共用元素。全部在 `?still` 下直接定格，PDF 與錄影照常運作。
- **「動態性格」納入視覺方向提案**：依主題材質決定怎麼動（紙本用擦除與蓋章、機械用硬彈簧、電影用對焦與硬切），每份簡報挑 2–3 種換頁加一個招牌動作。見 [`references/craft-and-direction.md`](references/craft-and-direction.md) §2。
- **看得到動態**：新增 `filmstrip.mjs`，把每一拍在不同時間點的畫面排成膠捲，審查時第一次能真的看到動畫本身，不只是最後定格。
- **lint 抓動態單調**：新增 `motion-flat`（幾乎每拍都只是淡入上浮）、`motion-repeat`（連續多拍同一種動作）、`motion-one-ease`（全部同一條緩動曲線）、`transition-monotony`（換頁方式幾乎都一樣）四種警告；`ai-tells.md` 也補上動態版的 AI 通病清單。
- **新示範簡報**：[`examples/motion-gallery/deck.html`](examples/motion-gallery/deck.html) 用 12 拍各示範一種換頁和一個動作，以及適合的時機。
- **修正錄影中 `draw`、`countUp`、`typewriter` 等逐幀動畫變得極慢的問題**（慢動作時鐘把時間縮放算了兩次）。

### v1.4 新增亮點：AI 痕跡防護

- **整理成冊的「AI 簡報通病」清單**：[`references/ai-tells.md`](references/ai-tells.md) 涵蓋：
  - **視覺**：紫藍漸層、毛玻璃、emoji 圖示、文字牆、「議程／謝謝聆聽」頁
  - **內容結構**：查無出處的數字、虛構人物、講稿照念投影片
  - **英文用字**：套話與「not X, but Y」句型
  - **中文用字**：賦能、助力、打造極致體驗等套話，以及「不是…而是…」對比腔
  - **台灣在地化**：簡體字混入、大陸用語、全形標點

  每一條都附上「改成怎麼做」。
- **lint 直接把關**：新增 15 種警告，同時檢查畫面文字與每一拍的 `say` 講稿；示範簡報本身也已修到能通過 `--strict`。
- **「文字口吻」納入視覺方向提案**：提案時要說明由誰來講、用什麼語氣、哪些詞絕對不說；審查最後還有 5 題人工檢查（替換、出處、講者、一眼、主張），補上 lint 判斷不了的部分。

### v1.3 新增亮點

- **做完要「看得到」**：新增 `snapshot.mjs`，把每一拍輸出成 PNG 並拼成附標籤的 `contact-sheet.png` 總覽圖；`--raw` 可單獨渲染主視覺頁面，讓「主視覺獨立檢查」與「觀眾視角審查」真的有圖可看，不再靠想像。
- **懂設計的 lint**：`lint.mjs` 新增設計警告：卡片外殼（邊框盒過密）、卡片套卡片、emoji 當圖示、**文字互相重疊**、連續兩拍版型重複，以及骨架佔位場景未替換。`--strict` 讓警告直接判定失敗，`--json` 輸出給 agent 解析，刻意的例外可用 `data-lint-allow="<type>"` 標記。
- **只含介面規範的骨架**：`new-deck.mjs` 產生不帶任何視覺風格、但已完整串好 `window.__beatdeck` v1.0（鏡頭、講者備忘、PiP 安全區、快捷鍵，以及會在 `?still` 自動定格的 `at`/`animate`/`draw`/`countUp`/`typewriter` 輔助函式）的簡報檔，力氣留給視覺世界，不必每次重寫介面規範。
- **更穩健的 CLI**：Chromium 依序使用 `BEATDECK_CHROMIUM` → Playwright 內建版本 → 同一 Playwright 快取中的其他版本，版本不符時給清楚提示，不再直接失敗。
- **更精簡的 `SKILL.md`**：主檔只留原則與分關卡的工作流程，細節移到 `references/`，並擴充觸發詞（含「簡報」「投影片」）。

### v1.2 新增亮點

- **徹底禁用「預設 AI 卡片簡報外殼」與 5 種無卡片構圖原型**：明確禁止每頁都套用「頂部圓點小標＋全寬橫線＋四角裁切線＋邊框卡片網格」的套版外殼，改以 **5 種無卡片結構構圖**靈活切換——留白畫布＋單一主角、滿版場景／建築剖面、真實產品視窗＋細線標註、實體印刷跨頁／底片接觸表，以及無框大字非對稱排版。
- **強制新增「主視覺精雕關卡（Hero Asset Craft Pass）」**：在視覺提案確認後、組裝整份簡報前，先獨立完成並於 `1920×1080` 檢視主視覺，杜絕一邊寫兩千行程式一邊草率畫方塊充數：
  - **Route A（真實產品、遊戲與硬體）**：先收集或擷取真實高畫質畫面／渲染圖／照片，放大佔滿舞台 `65–85%` 並搭配極細 SVG 引線標註，絕不用簡陋 CSS/SVG 線框圖取代真實畫面。
  - **Route B（無截圖的概念提案、課堂報告與研究簡報）**：從 4 種高工藝無截圖路線擇一製作——建築／實體剖面插畫、多漸層動態角色、擬真實體印刷檔案（公文／帳冊／票券），或滿版編輯型資料視覺化，並須通過 **3 層質感門檻**（準確輪廓結構、網點／斜線／漸層／紙張肌理著色、環境與刻度微細節）。
- **承襲 v1.1 核心工作流與時間軸編排**：製作前提出 **2–3 個專屬視覺世界方向**、3 階動態強度（`Measured` / `Choreographed` / `Kinetic`），以及支援 `?still` 即時定格與 `record-video.mjs` 虛擬時鐘縮放的 `at(ms, fn, { liveOnly })` 節拍內動態編排。

---

## 作品集

每個連結都是可以直接操作的簡報：先點一下畫面，再用方向鍵換拍。

**用 Beatdeck 做的**

| 簡報 | 一直留在台上的東西 |
| :--- | :--- |
| [Beatdeck 介紹簡報（英文）](https://claude.ai/artifact/7ihb5pWd7B5vUdq5aVGXUN) | 大字自己演出每一句話；兩份示範簡報只在講到它們的地方出現 |
| [政大金融科技創新實驗室 社團介紹](https://claude.ai/artifact/3PVPyhcDqQB24CWDDYWrhA) | 一位同學，十六週裡一路拿到筆記、原型和專案 |
| [怪談救援 遊戲介紹](https://claude.ai/artifact/UdKgKK4GYyHgAjLg3HMn3X) | 手電筒的光圈，照到哪裡，真實的 3D 遊戲畫面才看得見 |

**這套方法當初參考的手工簡報**

| 簡報 | 一直留在台上的東西 |
| :--- | :--- |
| [Relwise 創業提案](https://claude.ai/artifact/N1wimumXcUE94PiDfzT891) | 43 個點，每個點是一位真實報名者，隨著流失一個個變灰 |
| [Earwise 產品介紹](https://claude.ai/artifact/RBaZQWzZMsakeZMtSTpW3Z) | 47 張商品方塊，最後收斂成 3 張 |
| [AI 超強，只是很呆萌（給 AI 新手的分享）](https://claude.ai/artifact/Y8j8LitmuicZZVeHDy7gqk) | 一個角色，每學會一件事，身上就多一個道具 |

---

## 快速安裝

下載 `beatdeck`、在本機安裝 Playwright Chromium，再建立符號連結到你的 AI Coding Agent 技能目錄：

```bash
git clone https://github.com/Hunter20041004/beatdeck.git
cd beatdeck
npm install
npx playwright install chromium
```

> **提醒：** 請務必在每台要執行工具的電腦上於技能目錄內執行 `npm install && npx playwright install chromium`；切勿直接跨機複製 `node_modules/` 或漏裝套件，否則 CLI 工具將無法啟動 Chromium。若環境已內建 Chromium，可用 `BEATDECK_CHROMIUM=/path/to/chrome` 指定。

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

> 裝好後，只要請 AI 幫你做簡報、Demo 導覽、產品介紹或技術分享，它就會依照 `SKILL.md` 先釐清受眾與真實素材、對齊無卡片視覺方向、先過關主視覺精雕再撰寫 `BEATS`，並用無頭瀏覽器 Chromium 檢查排版後才交件。

---

## 預覽示範簡報

直接用瀏覽器打開內附的示範簡報，或執行 CLI 工具實測：

```bash
# macOS 直接開啟：一份 22 拍的演講，一份用公開資料做的 10 頁深度簡報，一份產業報告
open examples/cast-intro/deck.html
open examples/evidence/deck.html
open examples/foundry-report/deck.html

# 或啟動本地靜態伺服器
npx serve .
# 開啟 http://localhost:3000/examples/cast-intro/deck.html
```

### 現場簡報快捷鍵

- `ArrowRight` / `Space` / `PageDown` / 點擊畫面右側 75%：下一拍
- `ArrowLeft` / `PageUp` / `Backspace` / 點擊畫面左側 25%：上一拍
- `Home` / `End`：跳至第一拍 / 最後一拍
- 手機：左右滑動換拍（演員引擎，也就是預設）
- `P`：開講者視窗（講稿、下一拍、計時），投影畫面保持乾淨（演員引擎）
- `N`：開關講者備忘錄（顯示章節、`say` 講稿、預估秒數）
- `B`：畫面全黑，再按一次回來（演員引擎）
- `C`：開關右下角 `400×300` 講者視訊子母畫面安全區（PiP Safe Zone）
- `F`：切換全螢幕

### 網址模式參數

- `?p=N`：直接跳至第 `N` 拍（從 1 開始）
- `?still`：關閉所有過場動畫並隱藏操作介面與字幕，直接定格截圖
- `?video`：錄影模式，隱藏操作介面但保留 `#stage` 與 `#subtitle` 字幕層
- `?bare`：純舞台模式（連 `#subtitle` 一併隱藏；搭配 `?still&bare` 可產出乾淨分鏡縮圖）

---

## CLI 工具指令總覽

從任意專案工作目錄執行時，請將 `<skill-dir>` 換成放置 `SKILL.md` 的資料夾路徑（需 Node.js >= 20）：

```bash
# 0. 產生已串好完整介面規範、不含視覺風格的簡報骨架
node <skill-dir>/scripts/new-deck.mjs <path/to/deck.html> [--format talk|deep|read] [--engine cast|scenes] [--title "簡報標題"] [--lang zh-Hant] [--beats 6 | --ids a,b,c] [--force]

# 0b. 把字型子集化後嵌進簡報（改完文案要重跑）
node <skill-dir>/scripts/fonts.mjs <path/to/deck.html> --font "Noto Serif TC:900" [--font "字型名稱:字重=/path/font.ttf"] [--out dir]

# 1. 版面與介面規範檢查（零 console error、零破圖、零超框、零中英文意外斷行）＋設計警告
node <skill-dir>/scripts/lint.mjs <path/to/deck.html> [--strict] [--json] [--motion=false]

# 1b. 輸出每拍 PNG 與總覽圖（加 --raw 則單獨渲染主視覺頁面）
node <skill-dir>/scripts/snapshot.mjs <path/to/deck.html> [--beats 1,3-5] [--cols 4] [--bare] [--out dir]
node <skill-dir>/scripts/snapshot.mjs <path/to/hero.html> --raw [--out dir]

# 1c. 實速換頁檢查：每次換頁一張接觸表，往前與往回
node <skill-dir>/scripts/realtime.mjs <path/to/deck.html> [--beats 2-5] [--back] [--width 844] [--hold 2000] [--strict] [--out dir]

# 1c'. 慢動作膠捲：每一拍在 0～2.6 秒間的多個時間點各截一張
node <skill-dir>/scripts/filmstrip.mjs <path/to/deck.html> [--beats 2-4] [--times 0,120,280,500,900,1500,2600] [--slow 4] [--frames] [--out dir]

# 1d. 把舊簡報升級到新版執行環境（不動設計）
node <skill-dir>/scripts/upgrade-runtime.mjs <path/to/deck.html> [--out new.html]

# 2. 從 BEATS 匯出含時間軸與講者統計的 Markdown 講稿（未指定 --out 時直接輸出至 stdout）
node <skill-dir>/scripts/script-export.mjs <path/to/deck.html> [--out script.md] [--rate 3.6]

# 3. 匯出 1920x1080 簡報 PDF 或多欄分鏡表（Storyboard）PDF（預設輸出 ./deck.pdf 或 ./storyboard.pdf）
node <skill-dir>/scripts/pdf-export.mjs <path/to/deck.html> [--mode slides|storyboard] [--out deck.pdf] [--cols 2]

# 4. 將本機 CSS、JS、字型與圖片內嵌為單一可離線分享的 HTML 檔（預設輸出 <deckDir>/<name>-share.html）
node <skill-dir>/scripts/bundle-share.mjs <path/to/deck.html> [--out deck-share.html] [--pictures=false]

# 5. 以虛擬慢動作時鐘錄製不掉幀的 60fps H.264 MP4（未加 --frames-only 時需安裝 ffmpeg）
node <skill-dir>/scripts/record-video.mjs <path/to/deck.html> [--out deck.mp4] [--plan plan.json] [--fps 60] [--slow 3] [--audio track.wav] [--frames-only]
```

在 `beatdeck` 目錄內直接用示範檔試跑：

```bash
node ./scripts/lint.mjs examples/cast-intro/deck.html --strict
node ./scripts/snapshot.mjs examples/cast-intro/deck.html --out /tmp/beatdeck-snaps
node ./scripts/realtime.mjs examples/cast-intro/deck.html --beats 2-5 --out /tmp/beatdeck-motion
node ./scripts/new-deck.mjs /tmp/my-talk/deck.html --title "我的簡報" --lang zh-Hant --ids opening,shift,proof
node ./scripts/new-deck.mjs /tmp/my-report/deck.html --format read --title "我的報告" --lang zh-Hant
node ./scripts/script-export.mjs examples/cast-intro/deck.html --out /tmp/beatdeck-script.md
node ./scripts/pdf-export.mjs examples/cast-intro/deck.html --mode storyboard --cols 2 --out /tmp/beatdeck-storyboard.pdf
node ./scripts/bundle-share.mjs examples/cast-intro/deck.html --out /tmp/beatdeck-share.html
```

---

## 安全性

簡報檔本身是一個網頁，打開、檢查或輸出它都會執行裡面的 HTML 和 JavaScript，所以來路不明的簡報檔要當成一般陌生檔案看待。工具另外加了一道限制：只讀簡報自己資料夾裡的檔案，簡報沒辦法把你電腦上其他檔案帶進截圖、PDF、影片或分享檔。自己的簡報如果把素材放在上層資料夾，把素材搬到簡報旁邊，或執行時加上 `BEATDECK_ALLOW_OUTSIDE_FILES=1`。回報漏洞請看 [SECURITY.md](SECURITY.md)。

## 專案結構

- `SKILL.md` — AI Agent Skill 核心指引與工作流程
- `references/craft-and-direction.md` — 無卡片視覺構圖、主視覺精雕關卡、節拍敘事、字體斷行控制與三視角審查規範
- `references/deep-decks.md` — 深度簡報、給建議的報告和自己讀的報告專屬指引
- `references/ai-tells.md` — 視覺與用字的 AI 痕跡清單（英文＋繁體中文）、改寫範例與人工檢查清單
- `references/stage-contract.md` — `window.__beatdeck` v1.0 執行期介面規範
- `references/export-and-recording.md` — CLI 參數細節與自訂 `--plan` 時間表格式
- `scripts/` — 骨架產生器、Chromium 檢查器、快照與總覽圖、實速錄影檢查、字型嵌入、講稿匯出、PDF 匯出、單檔打包與 60fps 錄影工具
- `runtime/beatdeck-stage.js` — 演員引擎（演員常駐台上），`new-deck.mjs` 的預設
- `runtime/beatdeck-figures.js` — 圖表工具：座標圖、堆疊長條、預測範圍、時程、排名、差額拆解、表格和看法量尺
- `templates/cast.html` — `new-deck.mjs --engine cast` 使用的演員簡報骨架
- `templates/evidence.html` — `--format deep` 和 `--format read` 使用的骨架
- `templates/skeleton.html` — `new-deck.mjs --engine scenes` 使用的無風格場景骨架
- `examples/cast-intro/deck.html` — 用演員引擎做的 22 拍示範簡報
- `examples/evidence/deck.html` — 用公開資料做的 10 頁深度簡報，其中兩頁可以操作
- `examples/foundry-report/deck.html` — 給建議的產業報告，11 頁加 2 頁附錄
- `examples/beatdeck-intro/deck.html` — 早期做的簡報，測試還會用到，所以留著
- `examples/motion-gallery/deck.html` — 動態目錄：每拍示範一種換頁和一個動作，以骨架製作
- `tests/e2e.test.mjs` — 端對端測試套件（`npm test`）
- `evals/` — 用 skill 和不用 skill 的盲測比較，以及到目前為止的每次結果

---

## 授權條款

[MIT](LICENSE) — Copyright (c) 2026 Hunter Tseng
