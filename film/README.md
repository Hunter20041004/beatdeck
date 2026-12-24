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
