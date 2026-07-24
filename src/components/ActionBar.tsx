import React from 'react';
import { Undo2, Redo2, Download, RotateCcw, Keyboard, FileText } from 'lucide-react';
import { useLrcStore } from '../store/useLrcStore';
import { generateLrcOutput, downloadLrcFile } from '../utils/lrcUtils';

export const ActionBar: React.FC = () => {
  const {
    lines,
    songTitle,
    artist,
    setSongTitle,
    setArtist,
    undo,
    redo,
    undoStack,
    redoStack,
    resetTimer,
  } = useLrcStore();

  const canUndo = undoStack.length > 0;
  const canRedo = redoStack.length > 0;

  const handleResetTimer = () => {
    resetTimer();
    const audio = document.querySelector('audio') as HTMLAudioElement | null;
    if (audio) {
      audio.currentTime = 0;
    }
  };

  const handleDownload = () => {
    const lrcContent = generateLrcOutput(lines, songTitle, artist);
    const safeTitle = songTitle.trim() || 'lyrics';
    downloadLrcFile(lrcContent, `${safeTitle}.lrc`);
  };

  return (
    <div className="space-y-3 pt-1">
      {/* Song Metadata Card */}
      <div className="bg-zinc-900 border border-zinc-800/90 rounded-2xl p-3.5 shadow-xl space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-300">
          <FileText className="w-3.5 h-3.5 text-green-400" />
          <span>File Tags (Optional)</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[10px] text-zinc-500 font-medium block mb-1">Song Title</label>
            <input
              type="text"
              value={songTitle}
              onChange={(e) => setSongTitle(e.target.value)}
              placeholder="Song Title"
              className="w-full bg-zinc-950 border border-zinc-800 focus:border-green-500/80 rounded-xl px-3 py-1.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[10px] text-zinc-500 font-medium block mb-1">Artist</label>
            <input
              type="text"
              value={artist}
              onChange={(e) => setArtist(e.target.value)}
              placeholder="Artist Name"
              className="w-full bg-zinc-950 border border-zinc-800 focus:border-green-500/80 rounded-xl px-3 py-1.5 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Main Action Buttons Grid */}
      <div className="grid grid-cols-3 gap-2">
        {/* Undo Button */}
        <button
          onClick={undo}
          disabled={!canUndo}
          className={`py-2.5 px-3 rounded-2xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            canUndo
              ? 'bg-zinc-900 border-zinc-800 text-zinc-200 hover:bg-zinc-800 active:scale-95'
              : 'bg-zinc-950/50 border-zinc-900 text-zinc-700 cursor-not-allowed'
          }`}
          title="Undo last timestamp change (Ctrl+Z)"
        >
          <Undo2 className="w-4 h-4" />
          <span>Undo</span>
        </button>

        {/* Reset Timer Button */}
        <button
          onClick={handleResetTimer}
          className="py-2.5 px-3 rounded-2xl bg-zinc-900 border border-zinc-800 text-zinc-200 hover:bg-zinc-800 active:scale-95 text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          title="Reset timer to 00:00"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Reset Timer</span>
        </button>

        {/* Download .LRC Button */}
        <button
          onClick={handleDownload}
          className="py-2.5 px-3 rounded-2xl bg-green-500 hover:bg-green-400 active:scale-95 text-zinc-950 text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-lg shadow-green-500/20 transition-all cursor-pointer"
          title="Download .lrc file for Poweramp"
        >
          <Download className="w-4 h-4 stroke-[2.5]" />
          <span>Download .LRC</span>
        </button>
      </div>

      {/* Shortcut & Poweramp compatibility footer note */}
      <div className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-zinc-950 border border-zinc-800/80 text-[11px] text-zinc-400 font-mono text-center">
        <Keyboard className="w-3.5 h-3.5 text-green-400 shrink-0" />
        <span>Shortcut: <strong className="text-zinc-200">Enter</strong> = Add Time & Next Line</span>
      </div>
    </div>
  );
};
