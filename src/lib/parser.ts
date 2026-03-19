export interface ParsedCall {
  command: string;
  args: string;
  raw: string;
}

export function parseCalls(text: string): ParsedCall[] {
  const calls: ParsedCall[] = [];
  const regex = /\[\[([^\]]+)\]\]/g;
  let match;

  while ((match = regex.exec(text)) !== null) {
    const content = match[1].trim();
    const spaceIdx = content.indexOf(' ');
    if (spaceIdx === -1) {
      calls.push({ command: content, args: '', raw: match[0] });
    } else {
      calls.push({
        command: content.slice(0, spaceIdx),
        args: content.slice(spaceIdx + 1),
        raw: match[0],
      });
    }
  }

  return calls;
}

export function extractQuizAsk(text: string): string | null {
  const match = text.match(/\[\[__quiz_ask\s+"([^"]+)"\]\]/);
  return match ? match[1] : null;
}

export function removeCallsFromText(text: string): string {
  return text.replace(/\[\[[^\]]+\]\]/g, '').trim();
}
