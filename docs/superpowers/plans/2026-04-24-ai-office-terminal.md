# AI Office Terminal Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在終端機建立一個 Ink 驅動的 TUI 動畫，顯示多個由 `team.json` 定義的 AI 同事角色在「工作」（emoji 切換、進度條、訊息 feed）。

**Architecture:** 單一 Node.js ESM 套件；Ink (React for CLI) 渲染；每個 `Member` component 用自己的 `useMemberState` hook 管獨立計時器；App 層集中管理時鐘與訊息 feed；`team.json` 驅動所有內容，改 JSON 就能換角色。

**Tech Stack:** Node.js >= 18, Ink 5, React 18, tsx (runtime JSX loader)。無測試框架（原型階段手動驗收）。

**Spec:** `docs/superpowers/specs/2026-04-24-ai-office-terminal-design.md`

**Working directory:** `/Users/seanhsu/Documents/ai-office/`

---

## Task 0: Project Scaffold

**Files:**
- Create: `/Users/seanhsu/Documents/ai-office/.gitignore`
- Create: `/Users/seanhsu/Documents/ai-office/package.json`
- Create: directory `/Users/seanhsu/Documents/ai-office/src/components/`
- Create: directory `/Users/seanhsu/Documents/ai-office/src/hooks/`
- Create: directory `/Users/seanhsu/Documents/ai-office/src/lib/`

- [ ] **Step 1: Init git repo**

```bash
cd /Users/seanhsu/Documents/ai-office
git init
```

Expected: `Initialized empty Git repository in /Users/seanhsu/Documents/ai-office/.git/`

- [ ] **Step 2: Create `.gitignore`**

File: `/Users/seanhsu/Documents/ai-office/.gitignore`

```
node_modules/
.DS_Store
*.log
```

- [ ] **Step 3: Create `package.json`**

File: `/Users/seanhsu/Documents/ai-office/package.json`

```json
{
  "name": "ai-office",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "description": "Terminal AI office animation",
  "scripts": {
    "start": "tsx src/index.jsx"
  },
  "dependencies": {
    "ink": "^5.0.1",
    "react": "^18.3.1"
  },
  "devDependencies": {
    "tsx": "^4.19.0"
  },
  "engines": {
    "node": ">=18"
  }
}
```

- [ ] **Step 4: Create source directories**

```bash
mkdir -p /Users/seanhsu/Documents/ai-office/src/components /Users/seanhsu/Documents/ai-office/src/hooks /Users/seanhsu/Documents/ai-office/src/lib
```

- [ ] **Step 5: Install dependencies**

```bash
cd /Users/seanhsu/Documents/ai-office && npm install
```

Expected: exits 0; creates `node_modules/` and `package-lock.json`; no peer-dep warnings for react 18 + ink 5.

- [ ] **Step 6: Commit**

```bash
cd /Users/seanhsu/Documents/ai-office
git add .gitignore package.json package-lock.json docs/
git commit -m "chore: scaffold ai-office project with Ink + React"
```

---

## Task 1: Default `team.json`

**Files:**
- Create: `/Users/seanhsu/Documents/ai-office/team.json`

- [ ] **Step 1: Write `team.json` with 4 default members**

File: `/Users/seanhsu/Documents/ai-office/team.json`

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
        "下週 demo 準備好了嗎",
        "讓我問一下老闆"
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
      "quotes": [
        "刻 UI 中...",
        "這 padding 怎麼喬",
        "Safari 又出事了",
        "PR 送出了"
      ],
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
      "quotes": [
        "查 SQL...",
        "這個要加 index",
        "DB 又慢了",
        "migration 寫好了"
      ],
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
      "quotes": [
        "跑 regression...",
        "又找到一個 bug",
        "這不是 edge case",
        "測完了"
      ],
      "progressStyle": "bar"
    }
  ]
}
```

- [ ] **Step 2: Validate JSON syntax**

```bash
cd /Users/seanhsu/Documents/ai-office && node -e "JSON.parse(require('fs').readFileSync('team.json', 'utf8'))"
```

Expected: exits 0, no output.

- [ ] **Step 3: Commit**

```bash
git add team.json
git commit -m "feat: add default team.json with PM/前端/後端/QE"
```

---

## Task 2: `lib/randomPick.js`

**Files:**
- Create: `/Users/seanhsu/Documents/ai-office/src/lib/randomPick.js`

- [ ] **Step 1: Write utility**

File: `/Users/seanhsu/Documents/ai-office/src/lib/randomPick.js`

```js
export function randomPick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
```

- [ ] **Step 2: Syntax check**

```bash
cd /Users/seanhsu/Documents/ai-office && node --check src/lib/randomPick.js
```

Expected: exits 0, no output.

- [ ] **Step 3: Smoke test behavior**

```bash
cd /Users/seanhsu/Documents/ai-office && node -e "
import('./src/lib/randomPick.js').then(({ randomPick, randomInt }) => {
  console.log('pick:', randomPick(['a', 'b', 'c']));
  const n = randomInt(2, 5);
  console.log('int in [2,5]:', n, n >= 2 && n <= 5 ? 'OK' : 'FAIL');
});
"
```

Expected: prints one of `a/b/c` and a number between 2–5 with `OK`.

- [ ] **Step 4: Commit**

```bash
git add src/lib/randomPick.js
git commit -m "feat: add randomPick and randomInt utilities"
```

---

## Task 3: `lib/loadConfig.js`

**Files:**
- Create: `/Users/seanhsu/Documents/ai-office/src/lib/loadConfig.js`

- [ ] **Step 1: Write config loader with validation**

File: `/Users/seanhsu/Documents/ai-office/src/lib/loadConfig.js`

```js
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const REQUIRED_MEMBER_FIELDS = ['name', 'avatars', 'statuses', 'quotes'];

export function loadConfig(path = './team.json') {
  const absolute = resolve(process.cwd(), path);

  let raw;
  try {
    raw = readFileSync(absolute, 'utf8');
  } catch (err) {
    if (err.code === 'ENOENT') {
      throw new Error(`team.json not found at ${absolute}`);
    }
    throw err;
  }

  let config;
  try {
    config = JSON.parse(raw);
  } catch (err) {
    throw new Error(`team.json has invalid JSON: ${err.message}`);
  }

  if (!config.title) {
    throw new Error('team.json: "title" is required');
  }
  if (!Array.isArray(config.members) || config.members.length === 0) {
    throw new Error('team.json: "members" must be a non-empty array');
  }

  config.members.forEach((m, i) => {
    for (const field of REQUIRED_MEMBER_FIELDS) {
      const val = m[field];
      const missing = val === undefined || val === null ||
        (Array.isArray(val) && val.length === 0) ||
        (typeof val === 'string' && val.length === 0);
      if (missing) {
        throw new Error(`team.json: members[${i}].${field} is required and non-empty`);
      }
    }
    m.statuses.forEach((s, j) => {
      if (!s.emoji || !s.label) {
        throw new Error(`team.json: members[${i}].statuses[${j}] must have "emoji" and "label"`);
      }
    });
  });

  return {
    tickRateMs: 1000,
    ...config,
  };
}
```

- [ ] **Step 2: Syntax check**

```bash
cd /Users/seanhsu/Documents/ai-office && node --check src/lib/loadConfig.js
```

Expected: exits 0.

- [ ] **Step 3: Smoke test valid config**

```bash
cd /Users/seanhsu/Documents/ai-office && node -e "
import('./src/lib/loadConfig.js').then(({ loadConfig }) => {
  const c = loadConfig();
  console.log('title:', c.title);
  console.log('members:', c.members.length);
});
"
```

Expected: prints `title: Sean 的 AI 辦公室` and `members: 4`.

- [ ] **Step 4: Smoke test missing file**

```bash
cd /Users/seanhsu/Documents/ai-office && node -e "
import('./src/lib/loadConfig.js').then(({ loadConfig }) => {
  try { loadConfig('./nope.json'); } catch (e) { console.log('caught:', e.message); }
});
"
```

Expected: prints `caught: team.json not found at ...nope.json`.

- [ ] **Step 5: Commit**

```bash
git add src/lib/loadConfig.js
git commit -m "feat: add loadConfig with validation for team.json"
```

---

## Task 4: `hooks/useMemberState.js`

**Files:**
- Create: `/Users/seanhsu/Documents/ai-office/src/hooks/useMemberState.js`

This hook owns per-member animation state: progress ticks every 1s; avatar/status/quote rerolls every 2–5s (each member independent). When it rerolls, it notifies parent via `onStatusChange` so Feed can update.

- [ ] **Step 1: Write the hook**

File: `/Users/seanhsu/Documents/ai-office/src/hooks/useMemberState.js`

```js
import { useEffect, useRef, useState } from 'react';
import { randomInt, randomPick } from '../lib/randomPick.js';

export function useMemberState(member, onStatusChange) {
  const [avatar, setAvatar] = useState(() => member.avatars[0]);
  const [status, setStatus] = useState(() => member.statuses[0]);
  const [quote, setQuote] = useState(() => member.quotes[0]);
  const [progress, setProgress] = useState(0);

  const callbackRef = useRef(onStatusChange);
  useEffect(() => {
    callbackRef.current = onStatusChange;
  }, [onStatusChange]);

  // progress bar tick every 1s
  useEffect(() => {
    const id = setInterval(() => {
      setProgress((p) => {
        const next = p + randomInt(1, 3);
        return next >= 100 ? 0 : next;
      });
    }, 1000);
    return () => clearInterval(id);
  }, []);

  // status reroll every 2-5s (independent per member)
  useEffect(() => {
    let timer;
    const roll = () => {
      const newAvatar = randomPick(member.avatars);
      const newStatus = randomPick(member.statuses);
      const newQuote = randomPick(member.quotes);
      setAvatar(newAvatar);
      setStatus(newStatus);
      setQuote(newQuote);
      if (callbackRef.current) {
        callbackRef.current({
          name: member.name,
          quote: newQuote,
          time: new Date(),
        });
      }
      timer = setTimeout(roll, randomInt(2000, 5000));
    };
    timer = setTimeout(roll, randomInt(2000, 5000));
    return () => clearTimeout(timer);
  }, [member]);

  return { avatar, status, quote, progress };
}
```

- [ ] **Step 2: Syntax check**

```bash
cd /Users/seanhsu/Documents/ai-office && node --check src/hooks/useMemberState.js
```

Expected: exits 0.

- [ ] **Step 3: Commit**

```bash
git add src/hooks/useMemberState.js
git commit -m "feat: add useMemberState hook for per-member timers"
```

---

## Task 5: `components/ProgressBar.jsx`

**Files:**
- Create: `/Users/seanhsu/Documents/ai-office/src/components/ProgressBar.jsx`

- [ ] **Step 1: Write component**

File: `/Users/seanhsu/Documents/ai-office/src/components/ProgressBar.jsx`

```jsx
import React from 'react';
import { Text } from 'ink';

const BAR_WIDTH = 10;

export function ProgressBar({ value, style = 'bar', color = 'white' }) {
  if (style === 'dots') {
    const filled = Math.min(3, Math.floor(value / 33));
    const dots = '●'.repeat(filled) + '○'.repeat(3 - filled);
    return <Text color={color}>{dots}</Text>;
  }
  const filled = Math.max(0, Math.min(BAR_WIDTH, Math.round((value / 100) * BAR_WIDTH)));
  const bar = '▓'.repeat(filled) + '░'.repeat(BAR_WIDTH - filled);
  return (
    <Text color={color}>
      {bar} {String(value).padStart(3)}%
    </Text>
  );
}
```

- [ ] **Step 2: Syntax check via tsx**

```bash
cd /Users/seanhsu/Documents/ai-office && npx tsx --eval "import('./src/components/ProgressBar.jsx').then(m => console.log('loaded:', Object.keys(m)))"
```

Expected: prints `loaded: [ 'ProgressBar' ]`.

- [ ] **Step 3: Commit**

```bash
git add src/components/ProgressBar.jsx
git commit -m "feat: add ProgressBar component with bar/dots styles"
```

---

## Task 6: `components/Header.jsx`

**Files:**
- Create: `/Users/seanhsu/Documents/ai-office/src/components/Header.jsx`

- [ ] **Step 1: Write component**

File: `/Users/seanhsu/Documents/ai-office/src/components/Header.jsx`

```jsx
import React from 'react';
import { Box, Text } from 'ink';

function formatTime(d) {
  const h = String(d.getHours()).padStart(2, '0');
  const m = String(d.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

export function Header({ title, now }) {
  return (
    <Box borderStyle="double" paddingX={1}>
      <Text bold>🏢  {title}</Text>
      <Text>   ─   {formatTime(now)}</Text>
    </Box>
  );
}
```

- [ ] **Step 2: Syntax check via tsx**

```bash
cd /Users/seanhsu/Documents/ai-office && npx tsx --eval "import('./src/components/Header.jsx').then(m => console.log('loaded:', Object.keys(m)))"
```

Expected: prints `loaded: [ 'Header' ]`.

- [ ] **Step 3: Commit**

```bash
git add src/components/Header.jsx
git commit -m "feat: add Header component with title and clock"
```

---

## Task 7: `components/Feed.jsx`

**Files:**
- Create: `/Users/seanhsu/Documents/ai-office/src/components/Feed.jsx`

- [ ] **Step 1: Write component**

File: `/Users/seanhsu/Documents/ai-office/src/components/Feed.jsx`

```jsx
import React from 'react';
import { Box, Text } from 'ink';

function formatTime(d) {
  const h = String(d.getHours()).padStart(2, '0');
  const m = String(d.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

export function Feed({ entries }) {
  return (
    <Box borderStyle="single" flexDirection="column" paddingX={1}>
      {entries.length === 0 ? (
        <Text dimColor>（等待訊息...）</Text>
      ) : (
        entries.map((e, i) => (
          <Text key={`${e.time.getTime()}-${i}`}>
            💬 {formatTime(e.time)}  {e.name} → {e.quote}
          </Text>
        ))
      )}
    </Box>
  );
}
```

- [ ] **Step 2: Syntax check via tsx**

```bash
cd /Users/seanhsu/Documents/ai-office && npx tsx --eval "import('./src/components/Feed.jsx').then(m => console.log('loaded:', Object.keys(m)))"
```

Expected: prints `loaded: [ 'Feed' ]`.

- [ ] **Step 3: Commit**

```bash
git add src/components/Feed.jsx
git commit -m "feat: add Feed component for scrolling messages"
```

---

## Task 8: `components/Member.jsx`

**Files:**
- Create: `/Users/seanhsu/Documents/ai-office/src/components/Member.jsx`

- [ ] **Step 1: Write component**

File: `/Users/seanhsu/Documents/ai-office/src/components/Member.jsx`

```jsx
import React from 'react';
import { Box, Text } from 'ink';
import { ProgressBar } from './ProgressBar.jsx';
import { useMemberState } from '../hooks/useMemberState.js';

export function Member({ member, onStatusChange }) {
  const { avatar, status, quote, progress } = useMemberState(member, onStatusChange);
  const color = member.color || 'white';
  const style = member.progressStyle || 'bar';

  return (
    <Box flexDirection="column" marginBottom={1}>
      <Box>
        <Text color={color} bold>
          {avatar}  {member.name}
        </Text>
        <Text>       </Text>
        <Text>
          {status.emoji}  {status.label}
        </Text>
      </Box>
      <Box>
        <ProgressBar value={progress} style={style} color={color} />
        <Text dimColor>  &quot;{quote}&quot;</Text>
      </Box>
    </Box>
  );
}
```

- [ ] **Step 2: Syntax check via tsx**

```bash
cd /Users/seanhsu/Documents/ai-office && npx tsx --eval "import('./src/components/Member.jsx').then(m => console.log('loaded:', Object.keys(m)))"
```

Expected: prints `loaded: [ 'Member' ]`.

- [ ] **Step 3: Commit**

```bash
git add src/components/Member.jsx
git commit -m "feat: add Member component wiring state to presentation"
```

---

## Task 9: `app.jsx`

**Files:**
- Create: `/Users/seanhsu/Documents/ai-office/src/app.jsx`

- [ ] **Step 1: Write App component**

File: `/Users/seanhsu/Documents/ai-office/src/app.jsx`

```jsx
import React, { useCallback, useEffect, useState } from 'react';
import { Box, Text, useApp, useInput } from 'ink';
import { Header } from './components/Header.jsx';
import { Member } from './components/Member.jsx';
import { Feed } from './components/Feed.jsx';

const MAX_FEED = 5;

export function App({ config }) {
  const { exit } = useApp();
  const [now, setNow] = useState(new Date());
  const [feed, setFeed] = useState([]);

  useInput((input) => {
    if (input === 'q') exit();
  });

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);

  const pushFeed = useCallback((entry) => {
    setFeed((prev) => [...prev.slice(-(MAX_FEED - 1)), entry]);
  }, []);

  return (
    <Box flexDirection="column">
      <Header title={config.title} now={now} />
      <Box flexDirection="column" paddingX={2} paddingY={1}>
        {config.members.map((m) => (
          <Member key={m.name} member={m} onStatusChange={pushFeed} />
        ))}
      </Box>
      <Feed entries={feed} />
      <Box paddingLeft={2}>
        <Text dimColor>q: quit</Text>
      </Box>
    </Box>
  );
}
```

- [ ] **Step 2: Syntax check via tsx**

```bash
cd /Users/seanhsu/Documents/ai-office && npx tsx --eval "import('./src/app.jsx').then(m => console.log('loaded:', Object.keys(m)))"
```

Expected: prints `loaded: [ 'App' ]`.

- [ ] **Step 3: Commit**

```bash
git add src/app.jsx
git commit -m "feat: add App component composing Header/Member/Feed"
```

---

## Task 10: `index.jsx` entry point

**Files:**
- Create: `/Users/seanhsu/Documents/ai-office/src/index.jsx`

- [ ] **Step 1: Write entry**

File: `/Users/seanhsu/Documents/ai-office/src/index.jsx`

```jsx
#!/usr/bin/env node
import React from 'react';
import { render } from 'ink';
import { App } from './app.jsx';
import { loadConfig } from './lib/loadConfig.js';

try {
  const config = loadConfig();
  render(<App config={config} />);
} catch (err) {
  console.error(`\n❌ ${err.message}\n`);
  process.exit(1);
}
```

- [ ] **Step 2: Smoke run (5 seconds then kill)**

```bash
cd /Users/seanhsu/Documents/ai-office && ( npm start & ) && SPID=$! ; sleep 5 ; pkill -f "tsx src/index.jsx" || true
```

Expected: you see the animated office render for ~5 seconds (progress bars advancing, status changes, Feed filling) then terminal returns.

> If the render looks broken, stop and debug. Common issues: missing Ink peer dep, emoji width in your terminal, React version mismatch.

- [ ] **Step 3: Commit**

```bash
git add src/index.jsx
git commit -m "feat: add entry point wiring loadConfig + Ink render"
```

---

## Task 11: `README.md`

**Files:**
- Create: `/Users/seanhsu/Documents/ai-office/README.md`

- [ ] **Step 1: Write README**

File: `/Users/seanhsu/Documents/ai-office/README.md`

```markdown
# AI 辦公室（Terminal Edition）

在終端機裡看一群 AI 同事幫你工作：emoji 切換、進度條前進、訊息 feed 滾動。

## Quick Start

```bash
npm install
npm start
```

按 `q` 離開。

## 自訂角色

編輯 `team.json`，加 / 減 / 改 `members` 即可。完整 schema 見 `docs/superpowers/specs/2026-04-24-ai-office-terminal-design.md`。

範例：加一個「老闆」角色

```json
{
  "name": "老闆",
  "color": "red",
  "avatars": ["👔", "💼"],
  "statuses": [
    { "emoji": "📞", "label": "講電話" },
    { "emoji": "💰", "label": "看報表" }
  ],
  "quotes": ["這個 KPI 達標了嗎", "下季 plan 呢"],
  "progressStyle": "dots"
}
```

## 需求

- Node.js >= 18
- 支援 emoji 的終端機（iTerm2 / Alacritty / WezTerm / Terminal.app）

## 技術棧

Node + Ink 5 + React 18 + tsx。
```

- [ ] **Step 2: Commit**

```bash
git add README.md
git commit -m "docs: add README with quick start and customization"
```

---

## Task 12: Final Manual Verification

**Files:** (no new files)

Work through the spec's verification checklist (Section 11) end-to-end.

- [ ] **Step 1: Full run**

```bash
cd /Users/seanhsu/Documents/ai-office && npm start
```

Watch for **at least 30 seconds** and verify:

- [ ] 4 角色都顯示（PM / 前端 / 後端 / QE）
- [ ] 每個角色進度條會動（bar 或 dots）
- [ ] 每個角色的 emoji / status / quote 會不定時切換
- [ ] 底下 feed 會開始出現訊息
- [ ] Feed 超過 5 則會把最舊的捲掉
- [ ] 按 `q` 能乾淨離開，terminal cursor 正常恢復

- [ ] **Step 2: Test adding a 5th member**

Edit `team.json` to add a 5th member (copy one existing, rename to "老闆"). Re-run:

```bash
npm start
```

Verify: 5 個格子都顯示，排版沒爆。按 `q` 離開。然後改回 4 個成員。

- [ ] **Step 3: Test error path — missing `team.json`**

```bash
mv team.json team.json.bak
npm start
```

Expected: prints `❌ team.json not found at /Users/seanhsu/Documents/ai-office/team.json` and exits with code 1.

```bash
mv team.json.bak team.json
```

- [ ] **Step 4: Test error path — bad JSON**

```bash
echo "{ not json" > team.json.bad
node -e "process.chdir('.'); import('./src/lib/loadConfig.js').then(({ loadConfig }) => { try { loadConfig('./team.json.bad'); } catch (e) { console.log(e.message); process.exit(1); } })"
```

Expected: prints `team.json has invalid JSON: ...` and exits 1.

```bash
rm team.json.bad
```

- [ ] **Step 5: Final commit if any tweaks were made**

```bash
git status
# if anything changed during verification:
git add -A
git commit -m "chore: post-verification tweaks"
```

- [ ] **Step 6: Tag v0.1**

```bash
git tag v0.1
git log --oneline
```

Expected: see all commits from Task 0 through Task 12 in order.

---

## Self-Review (completed before user handoff)

- ✅ Spec coverage: every spec section maps to a task
  - §2 Scope → Task 0–12
  - §3 Tech Stack → Task 0 (package.json)
  - §4 Layout → Tasks 5–9 (components + app)
  - §5 `team.json` schema → Task 1 (default) + Task 3 (validation)
  - §6 Animation behavior → Task 4 (hook) + Task 9 (feed cap + clock)
  - §7 Components → Tasks 5–10
  - §8 File structure → all tasks
  - §9 How to Run → Task 11 README
  - §10 Error handling → Task 3 (loadConfig validation) + Task 12 (verify error paths)
  - §11 Testing → Task 12 (manual verification)
- ✅ No placeholders — all code blocks complete
- ✅ Type / name consistency — `pushFeed`, `onStatusChange`, `progressStyle`, `bar`/`dots` used consistently
