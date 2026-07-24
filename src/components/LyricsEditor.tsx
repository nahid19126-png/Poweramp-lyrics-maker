import React, { useRef, useEffect } from 'react';
import { Plus, Trash2, HelpCircle, CheckCircle2 } from 'lucide-react';
import { useLrcStore } from '../store/useLrcStore';

export const LyricsEditor: React.FC = () => {
  const {
    rawText,
    lines,
    activeLineIndex,
    autoNextLine,
    setRawText,
    setActiveLineIndex,
    setAutoNextLine,
    addTimestampToCurrentLine,
    clearAllTimestamps,
  } = useLrcStore();

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Sync cursor position with activeLineIndex when activeLineIndex changes
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    // Calculate character position of the start of line `activeLineIndex`
    const lineArr = textarea.value.split('\n');
    if (activeLineIndex < 0 || activeLineIndex >= lineArr.length) return;

    let startChar = 0;
    for (let i = 0; i < activeLineIndex; i++) {
      startChar += lineArr[i].length + 1; // +1 for newline
    }

    // Set cursor selection without stealing focus if user is not active
    if (document.activeElement === textarea) {
      textarea.setSelectionRange(startChar, startChar);
    }
  }, [activeLineIndex]);

  // Handle click / cursor movement in textarea to sync activeLineIndex
  const handleTextareaSelect = () => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const selectionStart = textarea.selectionStart;
    const textUpToCursor = textarea.value.substring(0, selectionStart);
    const lineIndex = textUpToCursor.split('\n').length - 1;

    if (lineIndex !== activeLineIndex && lineIndex < lines.length) {
      setActiveLineIndex(lineIndex);
    }
  };

  // Intercept Enter key inside Textarea for instant timestamping
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault(); // Do not insert newline!
      addTimestampToCurrentLine();
    }
  };

  // Current line text display for active badge
  const activeLine = lines[activeLineIndex];

  return (
    <div className="bg-zinc-900 border border-zinc-800/90 rounded-2xl p-4 shadow-xl space-y-3">
      {/* Top Header Row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-bold text-zinc-100">Lyrics</h2>
          <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400 border border-zinc-700/60">
            {lines.length} {lines.length === 1 ? 'line' : 'lines'}
          </span>
        </div>

        {/* Clear All Timestamps Button */}
        <button
          onClick={clearAllTimestamps}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-800/80 border border-zinc-700/60 hover:bg-red-500/10 hover:border-red-500/30 hover:text-red-400 text-zinc-400 text-xs font-semibold transition-colors cursor-pointer"
          title="Remove all timestamps, keep lyric text"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear All</span>
        </button>
      </div>

      {/* Editor Layout: Textarea + Large Vertical Add Time Button */}
      <div className="flex gap-2.5 items-stretch min-w-0 w-full">
        {/* Large Multiline Textarea Container */}
        <div className="flex-1 min-w-0 flex flex-col">
          <textarea
            ref={textareaRef}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            onSelect={handleTextareaSelect}
            onKeyDown={handleKeyDown}
            placeholder="Type or paste your lyrics here..."
            rows={7}
            className="w-full bg-zinc-950 border border-zinc-800 focus:border-green-500/80 rounded-2xl p-3 text-xs sm:text-sm font-mono text-zinc-200 placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-green-500/50 resize-none leading-relaxed transition-all min-w-0 overflow-y-auto"
            spellCheck={false}
          />
        </div>

        {/* Large Vertical Green "Add Time" Button */}
        <button
          onClick={addTimestampToCurrentLine}
          className="w-22 sm:w-26 shrink-0 bg-gradient-to-b from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 active:scale-95 text-zinc-950 font-extrabold rounded-2xl flex flex-col items-center justify-center gap-1 shadow-lg shadow-green-500/20 border border-green-400/40 transition-all cursor-pointer select-none px-1.5 py-3 h-full"
          title="Insert timestamp to active line & move to next line (Enter)"
        >
          <div className="w-9 h-9 rounded-full bg-zinc-950/20 flex items-center justify-center text-zinc-950 group-hover:scale-110 transition-transform">
            <Plus className="w-6 h-6 stroke-[3]" />
          </div>
          <span className="text-xs sm:text-sm font-bold tracking-tight text-center leading-tight">
            Add Time
          </span>
          <span className="text-[10px] font-mono font-bold text-zinc-900/80 bg-zinc-950/20 px-1.5 py-0.5 rounded-full">
            (Enter)
          </span>
        </button>
      </div>

      {/* Active Line Indicator Toast */}
      {activeLine && (
        <div className="px-3 py-1.5 bg-zinc-950/80 border border-green-500/30 rounded-xl flex items-center justify-between text-xs min-w-0">
          <span className="text-zinc-400 font-medium truncate flex items-center gap-1.5 min-w-0">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse shrink-0"></span>
            Active (Line {activeLineIndex + 1}): <span className="text-zinc-200 font-semibold truncate">{activeLine.text || '(empty line)'}</span>
          </span>
          {activeLine.timestampFormatted && (
            <span className="text-green-400 font-mono font-bold shrink-0 ml-2">
              {activeLine.timestampFormatted}
            </span>
          )}
        </div>
      )}

      {/* Auto Next Line Toggle */}
      <div className="flex items-center justify-between pt-1">
        <label className="flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={autoNextLine}
            onChange={(e) => setAutoNextLine(e.target.checked)}
            className="sr-only peer"
          />
          <div className="w-9 h-5 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-green-500 relative"></div>
          <span className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
            Auto Next Line
            <CheckCircle2 className={`w-3.5 h-3.5 ${autoNextLine ? 'text-green-400' : 'text-zinc-600'}`} />
          </span>
        </label>

        <span className="text-[10px] text-zinc-500 flex items-center gap-1">
          <HelpCircle className="w-3 h-3 text-zinc-500" />
          Moves cursor to next line on timestamp
        </span>
      </div>
    </div>
  );
};
