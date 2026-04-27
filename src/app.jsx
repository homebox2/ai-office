import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Box, Text, useApp, useInput } from 'ink';
import { Header } from './components/Header.jsx';
import { Member } from './components/Member.jsx';
import { Feed } from './components/Feed.jsx';
import { extractMentionedNames } from './lib/mentions.js';

const MAX_FEED = 5;
const COLUMNS = 2;
const MAX_CHAIN_DEPTH = 3;

function chunk(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) {
    out.push(arr.slice(i, i + size));
  }
  return out;
}

export function App({ config }) {
  const { exit } = useApp();
  const [now, setNow] = useState(new Date());
  const [feed, setFeed] = useState([]);
  const [commands, setCommands] = useState({});

  const memberNames = useMemo(() => config.members.map((m) => m.name), [config]);
  const triggers = config.triggers || [];

  useInput((input) => {
    if (input === 'q') exit();
  });

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);

  const dispatchCommand = useCallback((target, override, depth) => {
    if (depth > MAX_CHAIN_DEPTH) return;
    if (!memberNames.includes(target)) return;
    setCommands((prev) => ({
      ...prev,
      [target]: {
        id: (prev[target]?.id ?? 0) + 1,
        chainDepth: depth,
        ...override,
      },
    }));
  }, [memberNames]);

  const handleStatusChange = useCallback((entry) => {
    setFeed((prev) => [...prev.slice(-(MAX_FEED - 1)), entry]);

    const nextDepth = (entry.chainDepth ?? 0) + 1;

    for (const t of triggers) {
      if (t.from !== entry.name) continue;
      const matchStatus = t.status ? t.status === entry.statusLabel : true;
      const matchQuote = t.quote ? t.quote === entry.quote : true;
      if (!t.status && !t.quote) continue;
      if (matchStatus && matchQuote) {
        dispatchCommand(t.to, { status: t.becomes, quote: t.says }, nextDepth);
      }
    }

    const mentioned = extractMentionedNames(entry.quote, memberNames);
    for (const target of mentioned) {
      if (target === entry.name) continue;
      dispatchCommand(target, {}, nextDepth);
    }
  }, [triggers, memberNames, dispatchCommand]);

  const rows = chunk(config.members, COLUMNS);
  const cellWidth = `${Math.floor(100 / COLUMNS)}%`;

  return (
    <Box flexDirection="column">
      <Header title={config.title} now={now} />
      <Box flexDirection="column" paddingX={2} paddingY={1}>
        {rows.map((row, i) => (
          <Box key={i} flexDirection="row">
            {row.map((m) => (
              <Box key={m.name} width={cellWidth}>
                <Member
                  member={m}
                  onStatusChange={handleStatusChange}
                  command={commands[m.name]}
                />
              </Box>
            ))}
          </Box>
        ))}
      </Box>
      <Feed entries={feed} members={config.members} />
      <Box paddingLeft={2}>
        <Text dimColor>q: quit</Text>
      </Box>
    </Box>
  );
}
