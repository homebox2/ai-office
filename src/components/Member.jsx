import React from 'react';
import { Box, Text } from 'ink';
import { ProgressBar } from './ProgressBar.jsx';
import { useMemberState } from '../hooks/useMemberState.js';

export function Member({ member, onStatusChange, command }) {
  const { avatar, status, quote, progress } = useMemberState(member, onStatusChange, command);
  const color = member.color || 'white';
  const style = member.progressStyle || 'bar';

  return (
    <Box flexDirection="column" marginBottom={1}>
      <Text>
        <Text color={color} bold>{avatar}  {member.name}</Text>
        <Text>{'       '}</Text>
        <Text>{status.emoji}  {status.label}</Text>
      </Text>
      <Text>
        <ProgressBar value={progress} style={style} color={color} />
        <Text dimColor>{'  '}&quot;{quote}&quot;</Text>
      </Text>
    </Box>
  );
}
