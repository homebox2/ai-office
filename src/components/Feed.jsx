import React from 'react';
import { Box, Text } from 'ink';
import { parseMentionSegments } from '../lib/mentions.js';

function formatTime(d) {
  const h = String(d.getHours()).padStart(2, '0');
  const m = String(d.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

export function Feed({ entries, members }) {
  const memberNames = members.map((m) => m.name);
  const colorByName = Object.fromEntries(members.map((m) => [m.name, m.color || 'white']));

  return (
    <Box borderStyle="single" flexDirection="column" paddingX={1}>
      {entries.length === 0 ? (
        <Text dimColor>（等待訊息...）</Text>
      ) : (
        entries.map((e, i) => {
          const segments = parseMentionSegments(e.quote, memberNames);
          return (
            <Text key={`${e.time.getTime()}-${i}`}>
              💬 {formatTime(e.time)}{'  '}
              <Text color={colorByName[e.name] || 'white'} bold>{e.name}</Text>
              {' → '}
              {segments.map((s, j) =>
                s.type === 'mention' ? (
                  <Text key={j} color={colorByName[s.name] || 'white'} bold>
                    @{s.name}
                  </Text>
                ) : (
                  <Text key={j}>{s.text}</Text>
                )
              )}
            </Text>
          );
        })
      )}
    </Box>
  );
}
