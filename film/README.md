# Beatdeck 介紹影片

這個資料夾是介紹影片的場景和程式，不是技能的一部分。安裝或使用 Beatdeck 都不需要它。

影片長 77.5 秒，每秒 24 格，節拍是每分鐘 96 拍。六段依序是：

| 段落 | 秒數 | 內容 | 檔案 |
|---|---|---|---|
| 1 | 0–7.5 | 台北 101 風阻尼器，創意版 | `shot1.py`、`storm100.py` |
| 2 | 7.5–15 | 台北 101 風阻尼器，專業版 | `steel.py`、`record_t.html` |
| 3 | 15–25 | 12 強冠軍賽，創意版 | `shot5.py`、`baseball.py` |
| 4 | 25–32.5 | 學生近視，專業版 | `shot6.py`、`lens2.py`、`eye_t.html` |
| 5 | 32.5–40 | 手搖飲，創意版 | `shot3.py`、`tea.py` |
| 6 | 40–77.5 | 晶圓代工報告、所有頁面、片名 | `rep/report.py`、`rep/scene.py` |

第 6 段的頁面直接取自 `examples/foundry-report`。其他題目的頁面目前是另外畫的（`pages/`），正式版會換成用 Beatdeck 做的簡報。

## 重做一次

需要 Node、ffmpeg 和 [uv](https://docs.astral.sh/uv/)。3D 用 Blender 5.3.1 的 Python 套件算，不必另外安裝 Blender。

```bash
./make.sh setup      # 安裝 Blender 的 Python 套件和其他工具
./make.sh textures   # 頁面、杯蓋、球上的字、視力表
./make.sh shots      # 前五段的 3D
./make.sh report     # 第 6 段的 3D
./make.sh pages      # 疊上字幕和頁面文字，一格一張圖
./make.sh film       # 接起來，存成 out/film.mp4
```

`film` 接完會印出檢查結果：畫面有沒有忽明忽暗（`flashes`）、邊緣有沒有露出桌面（`line along the border`）。`flashes` 列出 776–779 是正常的，那是鏡頭穿過視力表黑色筆畫的轉場。

`shots` 和 `report` 會跳過已經算好的格子，中途停掉可以接著算。1280×720 的 `report` 用 4 核心的電腦算，大約一個半小時。

正式版要 1920×1080，畫質也調高。換尺寸之前先把 `rough` 資料夾改名，不然會沿用舊的格子：

```bash
W=1920 H=1080 SPP=64 ./make.sh shots
W=1920 H=1080 SPP=64 ./make.sh report
SCALE=1 ./make.sh pages
```

聲音只有數拍子用的點擊聲（`click2.py`），配樂還沒加。字型的授權在 `fonts/LICENSE-fonts.txt`。

## 新的樣片（`box/`）

16 秒的樣片，試另一種拍法：整支片只有一個寫著「你要報告什麼？」的輸入框，打什麼題目，框就變成那個題目的樣子。

| 檔案 | 秒數 | 內容 |
|---|---|---|
| `box/x1.py` | 0–6.5 | 手搖飲市場：吸管戳進框，框變成杯蓋，按一下拉遠到 43 杯 |
| `box/x2.py` | 6.5–12.1 | 12 強冠軍賽：紅線把框縫一圈，拉緊變成棒球 |
| `box/x4.py` | 12.1–16.6 | 頁面排在桌上，框裡打出 Beatdeck |

先跑過上面的 `setup` 和 `textures`，再依序執行：

```bash
./box/make.sh pictures   # 杯蓋、頁角的小字、音效
./box/make.sh pages      # 會變成卡片的那幾頁
./box/make.sh shots      # 三段 3D
./box/make.sh film       # 接起來，存成 out/box.mp4
```

1280×720 用 4 核心的電腦算，大約一個半小時。音效來自 npm 的 `@fastmotion/sfx`（CC0），執行 `pictures` 時才下載。手搖飲的數字是經濟部的統計，引自[數位時代 2021 年的報導](https://www.bnext.com.tw/article/64772/shaking-drinking-2021-market)：一年 10.2 億杯，平均每人 43.3 杯。
