export function parseMentionSegments(text, memberNames) {
  if (!text) return [];
  const sorted = [...memberNames].sort((a, b) => b.length - a.length);
  const segments = [];
  let i = 0;

  const pushText = (ch) => {
    const last = segments[segments.length - 1];
    if (last && last.type === 'text') {
      last.text += ch;
    } else {
      segments.push({ type: 'text', text: ch });
    }
  };

  while (i < text.length) {
    if (text[i] === '@') {
      const matched = sorted.find((name) => text.startsWith(name, i + 1));
      if (matched) {
        segments.push({ type: 'mention', name: matched });
        i += 1 + matched.length;
        continue;
      }
    }
    pushText(text[i]);
    i++;
  }
  return segments;
}

export function extractMentionedNames(text, memberNames) {
  return parseMentionSegments(text, memberNames)
    .filter((s) => s.type === 'mention')
    .map((s) => s.name);
}
