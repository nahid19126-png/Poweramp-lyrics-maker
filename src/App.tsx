import React, { useEffect } from 'react';
import { Header } from './components/Header';
import { AudioTimerSection } from './components/AudioTimerSection';
import { LyricsEditor } from './components/LyricsEditor';
import { LrcPreview } from './components/LrcPreview';
import { ActionBar } from './components/ActionBar';
import { PwaPrompt } from './components/PwaPrompt';
import { useLrcStore } from './store/useLrcStore';

export default function App() {
  const { loadFromStorage, togglePlayPause, undo, redo } = useLrcStore();

  // Load stored project on mount
  useEffect(() => {
    loadFromStorage();
  }, [loadFromStorage]);

  // Global Keyboard Shortcuts (Space for Play/Pause, Ctrl+Z for Undo)
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement;
      const isInputActive =
        activeEl &&
        (activeEl.tagName === 'INPUT' ||
          activeEl.tagName === 'TEXTAREA' ||
          (activeEl as HTMLElement).isContentEditable);

      // Space key for Play / Pause when not typing in text boxes
      if (e.code === 'Space' && !isInputActive) {
        e.preventDefault();
        togglePlayPause();
      }

      // Ctrl + Z or Cmd + Z for Undo
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
      }

      // Ctrl + Y or Cmd + Shift + Z for Redo
      if (
        ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') ||
        ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'z')
      ) {
        e.preventDefault();
        redo();
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => {
      window.removeEventListener('keydown', handleGlobalKeyDown);
    };
  }, [togglePlayPause, undo, redo]);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex justify-center selection:bg-green-500/30 selection:text-green-400">
      {/* Android Mobile Frame Wrapper (Max width 430px centered) */}
      <div className="w-full max-w-[430px] min-h-screen bg-zinc-950 flex flex-col border-x border-zinc-900 shadow-2xl relative">
        <Header />

        <main className="flex-1 p-3.5 space-y-4 pb-12 overflow-y-auto">
          <AudioTimerSection />
          <LyricsEditor />
          <LrcPreview />
          <ActionBar />
        </main>

        <PwaPrompt />
      </div>
    </div>
  );
}
