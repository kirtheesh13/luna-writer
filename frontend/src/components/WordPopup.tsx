import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { Bookmark, Check, Volume2, X } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { computeWordPopupPosition, formatWordAnnouncement } from '@/lib/readerAccessibility';

interface WordPopupProps {
  word: string;
  position: { top: number; bottom?: number; left: number } | null;
  onClose: (restoreFocus?: boolean) => void;
  sourceTitle?: string;
  onWordAdded?: (word: string) => void;
  onAnnounce?: (message: string) => void;
}

export const WordPopup: React.FC<WordPopupProps> = ({
  word,
  position,
  onClose,
  sourceTitle,
  onWordAdded,
  onAnnounce,
}) => {
  const queryClient = useQueryClient();
  const dialogRef = useRef<HTMLDivElement>(null);
  const [savedWordKey, setSavedWordKey] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [feedbackNote, setFeedbackNote] = useState<{ word: string; text: string } | null>(null);

  const isSaved = savedWordKey === word;
  const activeFeedback = feedbackNote?.word === word ? feedbackNote.text : null;

  useEffect(() => {
    if (position && word) {
      dialogRef.current?.focus({ preventScroll: true });
    }
  }, [position, word]);

  if (!position || !word) return null;

  const handleSpeak = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(word);
      utterance.lang = 'en-GB';
      window.speechSynthesis.speak(utterance);
      const msg = formatWordAnnouncement('speak', word);
      setFeedbackNote({ word, text: 'Pronouncing' });
      onAnnounce?.(msg);
      return;
    }
    const msg = formatWordAnnouncement('speak-unsupported', word);
    setFeedbackNote({ word, text: 'Audio unavailable' });
    onAnnounce?.(msg);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await api.addVocabulary({
        word,
        definition: 'Saved directly while reading ' + (sourceTitle ? `"${sourceTitle}"` : ''),
        source_title: sourceTitle,
      });
      setSavedWordKey(word);
      queryClient.invalidateQueries({ queryKey: ['my_vocabulary'] });
      queryClient.invalidateQueries({ queryKey: ['vocabulary_usage'] });
      setFeedbackNote({ word, text: 'Saved to Word Bank' });
      onAnnounce?.(formatWordAnnouncement('saved', word, sourceTitle));
      if (onWordAdded) onWordAdded(word);
    } catch (e) {
      console.error(e);
      setFeedbackNote({ word, text: 'Save failed' });
      onAnnounce?.(formatWordAnnouncement('save-error', word));
    } finally {
      setIsSaving(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      onAnnounce?.(formatWordAnnouncement('close', word));
      onClose(true);
    }
  };

  const { top: computedTop, left: computedLeft } = computeWordPopupPosition(position, {
    width: typeof window !== 'undefined' ? window.innerWidth : 1024,
    height: typeof window !== 'undefined' ? window.innerHeight : 768,
  });

  const popupContent = (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="false"
      aria-label={`Word options for ${word}`}
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      style={{
        top: `${computedTop}px`,
        left: `${computedLeft}px`,
      }}
      className="fixed z-50 max-w-[calc(100vw-24px)] flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card/95 px-2.5 py-2 shadow-2xl backdrop-blur-md animate-popover-spring focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary"
    >
      <div className="flex items-center gap-1.5 pl-2 pr-1">
        <span className="font-serif font-bold text-sm text-foreground">{word}</span>
        <button
          type="button"
          onClick={handleSpeak}
          aria-label={`Listen to pronunciation of ${word}`}
          className="rounded p-1 text-muted-foreground hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"
          title="Listen to pronunciation"
        >
          <Volume2 className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="h-4 w-px bg-border" />

      <button
        type="button"
        onClick={handleSave}
        disabled={isSaved || isSaving}
        aria-label={isSaved ? `${word} saved to Word Bank` : `Save ${word} to Word Bank`}
        className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-all focus-visible:outline-2 focus-visible:outline-primary ${
          isSaved
            ? 'bg-emerald-500/15 text-emerald-500'
            : 'bg-primary text-primary-foreground hover:bg-primary-hover shadow-xs'
        }`}
      >
        {isSaved ? <Check className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
        <span>{isSaved ? 'Saved' : isSaving ? 'Saving...' : 'Save Word'}</span>
      </button>

      {isSaved && (
        <Link
          to="/vocabulary"
          onClick={() => onClose(false)}
          className="rounded-lg px-2 py-1 text-[11px] font-bold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary"
        >
          Bank →
        </Link>
      )}

      {activeFeedback && (
        <span className="text-[11px] font-medium text-primary px-1">
          {activeFeedback}
        </span>
      )}

      <button
        type="button"
        onClick={() => {
          onAnnounce?.(formatWordAnnouncement('close', word));
          onClose(true);
        }}
        aria-label="Close word helper"
        className="rounded p-1 text-muted-foreground hover:bg-secondary hover:text-foreground active:scale-90 transition-all focus-visible:outline-2 focus-visible:outline-primary"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );

  if (typeof document !== 'undefined') {
    return createPortal(popupContent, document.body);
  }
  return popupContent;
};
