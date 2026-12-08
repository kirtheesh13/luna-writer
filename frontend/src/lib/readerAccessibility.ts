export interface ReaderWordToken {
  key: string;
  rawToken: string;
  cleanWord: string;
  interactive: boolean;
}

export interface TokenizedReaderContent {
  paragraphs: ReaderWordToken[][];
  interactiveKeys: string[];
}

export function cleanInteractiveWord(rawToken: string): string {
  return rawToken.replace(/[.,/#!$%^&*;:{}=\-_`~()?"'’“”—]/g, '').trim();
}

export function isInteractiveWordToken(rawToken: string): boolean {
  return cleanInteractiveWord(rawToken).length > 1;
}

export function tokenizeParagraphsForReader(content: string): TokenizedReaderContent {
  const interactiveKeys: string[] = [];
  const paragraphs = (content || '').split('\n\n').map((paragraph, pIdx) =>
    paragraph.split(' ').map((rawToken, wIdx) => {
      const key = `${pIdx}:${wIdx}`;
      const cleanWord = cleanInteractiveWord(rawToken);
      const interactive = cleanWord.length > 1;
      if (interactive) {
        interactiveKeys.push(key);
      }
      return {
        key,
        rawToken,
        cleanWord,
        interactive,
      };
    })
  );

  return { paragraphs, interactiveKeys };
}

export function getNextInteractiveWordKey(
  interactiveKeys: string[],
  currentKey: string | null,
  direction: 'next' | 'prev' | 'first' | 'last'
): string | null {
  if (interactiveKeys.length === 0) return null;
  if (direction === 'first') return interactiveKeys[0];
  if (direction === 'last') return interactiveKeys[interactiveKeys.length - 1];

  const currentIdx = currentKey ? interactiveKeys.indexOf(currentKey) : -1;
  if (currentIdx === -1) return interactiveKeys[0];

  if (direction === 'next') {
    return interactiveKeys[Math.min(interactiveKeys.length - 1, currentIdx + 1)];
  }
  return interactiveKeys[Math.max(0, currentIdx - 1)];
}

export function formatWordAnnouncement(
  action: 'open' | 'speak' | 'speak-unsupported' | 'saved' | 'save-error' | 'close',
  word: string,
  sourceTitle?: string
): string {
  switch (action) {
    case 'open':
      return `Word helper opened for ${word}. Listen to pronunciation or save to Word Bank.`;
    case 'speak':
      return `Pronouncing ${word}.`;
    case 'speak-unsupported':
      return `Audio pronunciation for ${word} is unavailable in this browser.`;
    case 'saved':
      return sourceTitle
        ? `Saved ${word} from ${sourceTitle} to your Word Bank.`
        : `Saved ${word} to your Word Bank.`;
    case 'save-error':
      return `Could not save ${word} to your Word Bank. Please try again.`;
    case 'close':
      return `Closed word helper for ${word}.`;
  }
}

export interface WordAnchorRect {
  top: number;
  bottom?: number;
  left: number;
}

export function computeWordPopupPosition(
  anchor: WordAnchorRect,
  viewport: { width: number; height: number }
): { top: number; left: number; placement: 'above' | 'below' } {
  const placeBelow = anchor.top < 130;
  const rawTop = placeBelow
    ? Math.min(viewport.height - 68, (anchor.bottom ?? anchor.top + 26) + 10)
    : Math.min(viewport.height - 68, Math.max(76, anchor.top - 52));
  const top = Math.max(12, rawTop);
  const left = Math.max(12, Math.min(viewport.width - 320, anchor.left - 24));
  return { top, left, placement: placeBelow ? 'below' : 'above' };
}
