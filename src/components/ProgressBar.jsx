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
