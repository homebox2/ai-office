---
title: AI 辦公室（Terminal Edition）原型 v0.1
date: 2026-04-24
status: draft
author: sean
---

# AI 辦公室（Terminal Edition）原型 v0.1

## 1. Goal

在終端機跑一個動畫介面，畫面上有多個「AI 同事」在工作：emoji 會切、進度條會動、訊息 feed 會滾，營造「有一群人在幫你幹活」的氛圍。

**這是一個純視覺玩具，v0.1 不接真實資料源。**

## 2. Scope

### In scope (v0.1)
- Node.js + Ink 的 TUI app，`npm start` 就能跑
- 預設 4 個角色：PM、前端、後端、QE
- 角色數量、名稱、顏色、emoji、台詞全部由 `team.json` 驅動
- 自動排版：`team.json` 寫幾個就長幾個
- 角色獨立自言自語（不互相 @、不接話）
- 每 2–5 秒隨機切狀態；進度條每秒推進
- 底下 feed 最多 5 行，舊的往上推
- 按 `q` 或 `Ctrl+C` 離開

### Out of scope (留給 v0.2+)
- 接真實資料（git、Sentry、PR、Slack）
- 角色間互動 / 對話泡泡
- 做成 Claude Code statusline 或 hook
- 自訂主題 / 佈景
- 存檔、歷史紀錄
- 多視窗 / 分頁

## 3. Tech Stack

| 選擇 | 理由 |
|---|---|
| **Node.js + [Ink](https://github.com/vadimdemedes/ink)** | Claude Code 同一套，未來整合最順；React 式寫法好擴充 |
| **JavaScript (JSX)**，不用 TS | 原型優先，減少 build 步驟 |
| **ink-progress-bar** / 自幹 | 進度條用 Unicode block 自幹，少一個依賴 |

**Node 版本要求：** >= 18（Ink 5 要求）

## 4. Layout（視覺參考）

```
╔═══════════════════════════════════════════╗
║         🏢  Sean 的 AI 辦公室  ─ 10:42    ║
╠═══════════════════════════════════════════╣
║                                           ║
║   👩‍💼  PM         📋  開會中              ║
║   ●●●  meeting    "對齊需求..."           ║
║                                           ║
║   👨‍💻  前端       💻  寫 code             ║
║   ▓▓▓▓▓▓░░░░ 62%  "刻 UI..."              ║
║                                           ║
║   🧑‍💻  後端       ⚙️   debug              ║
║   ▓▓▓░░░░░░░ 30%  "查 SQL..."             ║
║                                           ║
║   🧑‍🔬  QE         🐛  測試               ║
║   ▓▓▓▓▓▓▓▓░░ 83%  "跑 regression..."      ║
║                                           ║
╠═══════════════════════════════════════════╣
║ 💬 10:41  前端 → PR #234 送出了           ║
║ 💬 10:42  QE   → 又找到一個 bug           ║
║ 💬 10:42  PM   → 晚點開會討論             ║
╚═══════════════════════════════════════════╝
                                   q: quit
```

角色區塊每格兩行：
- 第一行：`<emoji> <name>   <status-emoji> <status-label>`
- 第二行：`<progress>  "<quote>"`

## 5. Data Model：`team.json`

```json
{
  "title": "Sean 的 AI 辦公室",
  "tickRateMs": 1000,
  "members": [
    {
      "name": "PM",
      "color": "magenta",
      "avatars": ["👩‍💼", "🧑‍💼", "☕"],
      "statuses": [
        { "emoji": "📋", "label": "開會中" },
        { "emoji": "📝", "label": "寫規格" },
        { "emoji": "💭", "label": "發呆" }
      ],
      "quotes": [
        "對齊一下需求",
        "這個要排 priority",
        "下週 demo 準備好了嗎"
      ],
      "progressStyle": "dots"
    },
    {
      "name": "前端",
      "color": "cyan",
      "avatars": ["👨‍💻", "💻"],
      "statuses": [
        { "emoji": "💻", "label": "寫 code" },
        { "emoji": "🎨", "label": "調 CSS" },
        { "emoji": "🐛", "label": "抓 bug" }
      ],
      "quotes": ["刻 UI 中...", "這 padding 怎麼喬", "Safari 又出事了"],
      "progressStyle": "bar"
    },
    {
      "name": "後端",
      "color": "yellow",
      "avatars": ["🧑‍💻", "⚙️"],
      "statuses": [
        { "emoji": "⚙️", "label": "寫 API" },
        { "emoji": "🗄️", "label": "查 SQL" },
        { "emoji": "🔥", "label": "救火" }
      ],
      "quotes": ["查 SQL...", "這個要加 index", "DB 又慢了"],
      "progressStyle": "bar"
    },
    {
      "name": "QE",
      "color": "green",
      "avatars": ["🧑‍🔬", "🔬"],
      "statuses": [
        { "emoji": "🐛", "label": "測試" },
        { "emoji": "📊", "label": "寫報告" },
        { "emoji": "✅", "label": "驗收" }
      ],
      "quotes": ["跑 regression...", "又找到一個 bug", "這不是 edge case"],
      "progressStyle": "bar"
    }
  ]
}
```

### Schema 說明
| 欄位 | 必填 | 說明 |
|---|---|---|
| `title` | ✓ | 最上面的標題 |
| `tickRateMs` |  | 每格 tick 的毫秒數（預設 1000） |
| `members[].name` | ✓ | 顯示名稱 |
| `members[].color` |  | Ink 支援的顏色名（預設 white） |
| `members[].avatars` | ✓ | emoji 陣列，每次 tick 隨機挑一個 |
| `members[].statuses` | ✓ | 狀態陣列，每 2–5 秒切一個 |
| `members[].quotes` | ✓ | 台詞陣列，每次換狀態時隨機挑一句 |
| `members[].progressStyle` |  | `bar`（進度條）或 `dots`（●●● 呼吸燈）預設 bar |

## 6. Animation Behavior

| 事件 | 頻率 | 行為 |
|---|---|---|
| Tick | 每 1 秒 | 所有進度條 +1~3%；滿 100 歸零 |
| 狀態切換 | 每 2–5 秒（每角色獨立） | 隨機換 status + quote + avatar |
| Feed 新訊息 | 角色切狀態時 | push 一則 `<time> <name> → <quote>` |
| Feed 最大長度 | — | 保留 5 則，舊的捲掉 |
| 時鐘 | 每 30 秒 | 更新標題列時間 |

隨機挑選用 `Math.random()` 即可；不需要 seed。

## 7. Component Breakdown

```
src/
├── app.jsx              # 頂層 Ink App；載入 team.json、跑 tick loop、退出處理
├── components/
│   ├── Header.jsx       # 標題 + 時鐘
│   ├── Member.jsx       # 單一角色兩行顯示
│   ├── ProgressBar.jsx  # 進度條（bar / dots 兩種樣式）
│   └── Feed.jsx         # 底下訊息 feed
├── hooks/
│   └── useTick.js       # setInterval 包成 hook
└── lib/
    ├── loadConfig.js    # 讀 team.json + schema 驗證
    └── randomPick.js    # 陣列隨機
```

## 8. File Structure（專案根目錄）

```
/Users/seanhsu/Documents/ai-office/
├── package.json
├── team.json                      ← 使用者主要改這個
├── README.md
├── src/                           ← 上一節的檔案
└── docs/superpowers/specs/
    └── 2026-04-24-ai-office-terminal-design.md  ← 本文件
```

## 9. How to Run

```bash
cd /Users/seanhsu/Documents/ai-office
npm install
npm start
# 按 q 離開
```

客製化：編輯 `team.json` 後重跑即可。

## 10. Error Handling / Edge Cases

| 情境 | 行為 |
|---|---|
| `team.json` 不存在 | 印錯誤訊息 + 退出（不用預設 team，避免使用者改了錯檔沒發現） |
| `team.json` JSON 解析失敗 | 印行號錯誤 + 退出 |
| `members` 為空 | 印「至少要一個成員」+ 退出 |
| 欄位缺漏 | 印出缺了哪個欄位 + 退出 |
| 終端機太窄（< 50 cols） | 印警告但仍然跑，顯示可能會爛 |
| 不支援 emoji 的終端 | 照印；使用者自行換成 ASCII |

## 11. Testing（v0.1 手動驗收，不寫自動測）

手動驗收清單：
- [ ] `npm start` 能跑起來
- [ ] 4 個角色都顯示
- [ ] 進度條會動
- [ ] 狀態會切
- [ ] Feed 會 push 訊息、超過 5 則會捲掉
- [ ] 按 `q` 能乾淨離開（還原 cursor）
- [ ] 改 `team.json` 加第 5 個角色，重跑會多一格
- [ ] 改 `team.json` 刪掉一個角色，重跑剩 3 格
- [ ] 故意打壞 `team.json`，會看到錯誤訊息

原型不寫單元測試。如果 v0.2 要擴充到接真實資料，再補。

## 12. Future Work（非本次 scope，僅紀錄）

- v0.2：接 Claude Code hooks，tool use 時觸發對應角色動作
- v0.3：做成 statusline，壓縮成單行版
- v0.4：角色互動（QE 發現 bug → 後端狀態變「救火」）
- v0.5：存檔 + 歷史回放
