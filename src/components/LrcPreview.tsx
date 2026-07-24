import React, { useState } from 'react';
import { Copy, Check, MoreVertical, Play, X } from 'lucide-react';
import { useLrcStore } from '../store/useLrcStore';
import { generateLrcOutput } from '../utils/lrcUtils';

export const LrcPreview: React.FC = () => {
  const {
    lines,
    songTitle,
    artist,
    activeLineIndex,
    setActiveLineIndex,
    setCurrentTime,
    removeTimestampFromLine,
  } = useLrcStore();

  const [copied, setCopied] = useState(false);
  const [activeMenuIndex, setActiveMenuIndex] = useState<number | null>(null);

  const lrcContent = generateLrcOutput(lines, songTitle, artist);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(lrcContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const handleLineClick = (index: number, timestamp: number | null) => {
    setActiveLineIndex(index);
    if (timestamp !== null) {
      setCurrentTime(timestamp);
      const audio = document.querySelector('audio') as HTMLAudioElement | null;
      if (audio) {
        audio.currentTime = timestamp;
      }
    }
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800/90 rounded-2xl p-4 shadow-xl space-y-3">
      {/* Header with Copy Button */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-bold text-zinc-100">LRC Preview</h2>
          <span className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full bg-green-500/10 text-green-400 border border-green-500/20">
            Live Output
          </span>
        </div>

        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold border border-zinc-700/60 transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-green-400" />
              <span className="text-green-400">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 text-zinc-400" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      {/* Preview Line Items */}
      <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-2.5 max-h-64 overflow-y-auto space-y-1 divide-y divide-zinc-900/60 font-mono text-xs">
        {lines.length === 0 ? (
          <div className="p-6 text-center text-zinc-600 italic">
            No lyrics lines available. Type or paste lyrics above.
          </div>
        ) : (
          lines.map((line, idx) => {
            const isActive = idx === activeLineIndex;
            const isStamped = line.timestampFormatted !== null;

            return (
              <div
                key={line.id || idx}
                onClick={() => handleLineClick(idx, line.timestamp)}
                className={`group relative p-2 rounded-xl flex items-center justify-between gap-2 transition-all cursor-pointer ${
                  isActive
                    ? 'bg-zinc-800/90 border border-green-500/40 text-zinc-100'
                    : 'hover:bg-zinc-900 text-zinc-300'
                }`}
              >
                <div className="flex items-center gap-2.5 overflow-hidden flex-1">
                  {/* Timestamp Badge */}
                  {isStamped ? (
                    <span className="px-2 py-0.5 rounded-lg bg-green-500/10 border border-green-500/30 text-green-400 font-bold font-mono text-[11px] shrink-0 flex items-center gap-1">
                      <Play className="w-2.5 h-2.5 fill-current opacity-70 group-hover:opacity-100" />
                      {line.timestampFormatted}
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-600 font-mono text-[11px] shrink-0">
                      [--:--.--]
                    </span>
                  )}

                  {/* Line Text */}
                  <span className={`truncate font-sans text-xs ${isActive ? 'font-bold text-zinc-100' : 'text-zinc-300'}`}>
                    {line.text || <span className="text-zinc-600 italic">(blank line)</span>}
                  </span>
                </div>

                {/* More Options / Delete Timestamp Menu */}
                {isStamped && (
                  <div className="relative shrink-0">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveMenuIndex(activeMenuIndex === idx ? null : idx);
                      }}
                      className="p-1 rounded-lg text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>

                    {activeMenuIndex === idx && (
                      <div className="absolute right-0 top-full mt-1 z-30 bg-zinc-900 border border-zinc-700 rounded-xl shadow-2xl p-1 w-36 text-xs font-sans">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            removeTimestampFromLine(idx);
                            setActiveMenuIndex(null);
                          }}
                          className="w-full text-left px-2.5 py-1.5 rounded-lg text-red-400 hover:bg-red-500/10 flex items-center gap-2 font-medium"
                        >
                          <X className="w-3.5 h-3.5" />
                          Clear Time
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
