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
