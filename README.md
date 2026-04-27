# AI 辦公室（Terminal Edition）

在終端機裡看一群 AI 同事幫你工作：emoji 切換、進度條前進、訊息 feed 滾動。

## Quick Start

```bash
npm install
npm start
```

按 `q` 離開。

## 目前陣容

8 人 2 欄並排：

```
產品  |  設計
前端  |  後端
品質  |  iOS
打雜  |  數據
```

## 自訂角色

編輯 `team.json`，加 / 減 / 改 `members` 即可，不用動 code。

### Schema

| 欄位 | 必填 | 說明 |
|---|---|---|
| `title` | ✓ | 最上方標題 |
| `tickRateMs` |  | 進度條 tick 毫秒數（預設 1000） |
| `members[].name` | ✓ | 顯示名稱 |
| `members[].color` |  | Ink 顏色名。深色終端建議：`white` `whiteBright` `cyan` `cyanBright` `yellow` `yellowBright` `green` `greenBright` `red` `redBright` `magenta` `magentaBright` `blue` `blueBright`。**避開 `gray` 和 `black`（黑底看不到）**。 |
| `members[].avatars` | ✓ | 頭像 emoji 陣列，隨機切換。**避開帶變體選擇符的 emoji**（例如 `✏️` `🖼️` `⚙️` `🗄️` `🗺️` `🛠️`），它們在不同終端機寬度計算不一致會跑版。用純 emoji 例如 `🖌` `🖍` `🔨` `💾` `🧭`。 |
| `members[].statuses` | ✓ | 狀態陣列：`{ "emoji": "...", "label": "..." }` |
| `members[].quotes` | ✓ | 台詞陣列，切狀態時隨機挑一句 |
| `members[].progressStyle` |  | `bar`（▓▓░░）或 `dots`（●●○），預設 `bar` |

### 角色互動：`triggers` + `@mention`

**1. `@mention`（最簡單）**：直接在 quote 裡寫 `@角色名`，被點到的人會：
- 在 feed 訊息裡顯示成那個人的顏色 + 粗體
- 立刻切換狀態並回一句話

```json
"quotes": [
  "@設計 mockup 來得及嗎",
  "@後端 這 bug 來看"
]
```

**2. `triggers`（精準控制）**：在 `members` 後加一個 `triggers` 陣列。

```json
"triggers": [
  { "from": "前端", "quote": "PR 送出了", "to": "品質", "becomes": "測試", "says": "我來測" },
  { "from": "品質", "status": "重現 bug", "to": "後端", "becomes": "救火" },
  { "from": "後端", "quote": "prod 在燒", "to": "打雜", "becomes": "救火" }
]
```

| 欄位 | 必填 | 說明 |
|---|---|---|
| `from` | ✓ | 來源角色名（必須在 members 裡） |
| `to` | ✓ | 目標角色名（必須在 members 裡，且 ≠ from） |
| `status` |  | 來源切到這 status label 時觸發（與 quote 至少擇一） |
| `quote` |  | 來源講這句 quote 時觸發 |
| `becomes` |  | 目標切到的 status label（必須在目標的 statuses 裡）；省略則隨機 |
| `says` |  | 目標的回應台詞；省略則從目標 quotes 隨機挑 |

**連鎖深度上限 3 層**，避免 A→B→A 無限迴圈。

### 範例：加一個「老闆」

```json
{
  "name": "老闆",
  "color": "redBright",
  "avatars": ["👔", "💼", "💰", "☕"],
  "statuses": [
    { "emoji": "📞", "label": "講電話" },
    { "emoji": "💰", "label": "看報表" },
    { "emoji": "🪑", "label": "坐大位" }
  ],
  "quotes": [
    "這個 KPI 達標了嗎",
    "下季 plan 呢",
    "成本再壓一下"
  ],
  "progressStyle": "dots"
}
```

## 調整欄數

`src/app.jsx` 最上面：

```js
const COLUMNS = 2;   // 改 3 變三欄、改 1 變回直排
```

## 調整動畫節奏

- 狀態切換間隔：`src/hooks/useMemberState.js` 裡的 `randomInt(2000, 5000)`
- 進度條推進：同檔案的 `randomInt(1, 3)`
- 時鐘更新：`src/app.jsx` 裡的 `30000`
- Feed 最大行數：`src/app.jsx` 裡的 `MAX_FEED`

## 需求

- Node.js >= 18
- 支援 emoji 的終端機（iTerm2 / Alacritty / WezTerm / Terminal.app）
- 視窗建議寬度 90 欄以上

## 技術棧

Node + [Ink 5](https://github.com/vadimdemedes/ink) + React 18 + [tsx](https://github.com/privatenumber/tsx)

## 文件

- Spec：`docs/superpowers/specs/2026-04-24-ai-office-terminal-design.md`
- Implementation plan：`docs/superpowers/plans/2026-04-24-ai-office-terminal.md`
