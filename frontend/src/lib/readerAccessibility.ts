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
