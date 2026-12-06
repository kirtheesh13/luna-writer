export function getWordVariants(word: string): Set<string> {
  const w = (word || '').trim().toLowerCase();
  if (!w || w.includes(' ')) {
    return w ? new Set([w]) : new Set();
  }
  const variants = new Set([
    w,
    `${w}s`,
    `${w}es`,
    `${w}ed`,
    `${w}d`,
    `${w}ing`,
    `${w}ly`,
    `${w}er`,
    `${w}est`,
    `${w}ness`,
  ]);
  if (w.endsWith('e') && w.length > 3) {
    const stem = w.slice(0, -1);
    variants.add(`${stem}ed`);
    variants.add(`${stem}ing`);
    variants.add(`${stem}er`);
    variants.add(`${stem}est`);
    variants.add(`${stem}y`);
  }
  if (w.endsWith('y') && w.length > 3) {
    const stem = w.slice(0, -1);
    variants.add(`${stem}ies`);
    variants.add(`${stem}ied`);
    variants.add(`${stem}ily`);
    variants.add(`${stem}ier`);
    variants.add(`${stem}iest`);
  }
  if (w.endsWith('ic') && w.length > 3) {
    variants.add(`${w}ally`);
  }
  return variants;
}

export function matchVocabWordInText(savedWord: string, content: string): string | null {
  const w = (savedWord || '').trim().toLowerCase();
  if (!w || !content) return null;
  if (w.includes(' ')) {
    const escaped = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const match = content.match(new RegExp(`\\b${escaped}\\b`, 'i'));
    return match ? match[0] : null;
  }
  const variants = getWordVariants(w);
  const tokens = content.match(/\b[a-zA-Z']+\b/g) || [];
  for (const tok of tokens) {
    if (variants.has(tok.toLowerCase())) {
      return tok;
    }
  }
  return null;
}
