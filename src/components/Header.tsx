import React, { useState } from 'react';
import { Music2, Info, Smartphone, Check } from 'lucide-react';

export const Header: React.FC = () => {
  const [showInfoModal, setShowInfoModal] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 bg-zinc-950/90 backdrop-blur-md border-b border-zinc-800/80 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500/20 to-emerald-950/80 border border-green-500/30 flex items-center justify-center text-green-400 shadow-sm shadow-green-950">
            <Music2 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-zinc-100 flex items-center gap-2">
              <span className="text-green-400">LRC</span> Maker
              <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded-full bg-green-500/10 text-green-400 border border-green-500/20">PWA</span>
            </h1>
            <p className="text-xs text-zinc-400 font-medium">Create .lrc file for Poweramp</p>
          </div>
        </div>

        <button
          onClick={() => setShowInfoModal(true)}
          className="w-9 h-9 rounded-full bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 flex items-center justify-center transition-colors"
          title="Information & Usage"
        >
          <Info className="w-4 h-4" />
        </button>
      </header>

      {/* Info Modal */}
      {showInfoModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-md w-full p-6 shadow-2xl text-zinc-100 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-base font-bold flex items-center gap-2 text-green-400">
                <Smartphone className="w-5 h-5" /> How LRC Maker Works
              </h3>
              <button
                onClick={() => setShowInfoModal(false)}
                className="text-zinc-400 hover:text-zinc-100 text-sm font-semibold"
              >
                Close
              </button>
            </div>

            <div className="space-y-3 text-xs text-zinc-300 leading-relaxed">
              <div className="flex items-start gap-2">
                <Check className="w-4 h-4 text-green-400 shrink-0 mt-0.5" />
                <p><strong>1. Upload Audio or Use Manual Timer:</strong> Audio stays 100% in local browser memory. Refreshing clears local audio.</p>
              </div>
              <div className="flex items-start gap-2">
                <Check className="w-4 h-4 text-green-400 shrink-0 mt-0.5" />
                <p><strong>2. Paste Lyrics:</strong> Put all lines into the single lyrics editor textarea.</p>
              </div>
              <div className="flex items-start gap-2">
                <Check className="w-4 h-4 text-green-400 shrink-0 mt-0.5" />
                <p><strong>3. Press Play & Timestamp:</strong> Tap the large green <span className="text-green-400 font-bold">+ Add Time</span> button or press <kbd className="bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-200 border border-zinc-700">Enter</kbd> as the line starts!</p>
              </div>
              <div className="flex items-start gap-2">
                <Check className="w-4 h-4 text-green-400 shrink-0 mt-0.5" />
                <p><strong>4. Auto Next Line:</strong> The editor automatically shifts to the next lyric line without inserting unwanted newlines.</p>
              </div>
              <div className="flex items-start gap-2">
                <Check className="w-4 h-4 text-green-400 shrink-0 mt-0.5" />
                <p><strong>5. Export to Poweramp:</strong> Copy or Download the `.lrc` file to your device.</p>
              </div>
            </div>

            <button
              onClick={() => setShowInfoModal(false)}
              className="w-full py-2.5 rounded-xl bg-green-500 text-zinc-950 font-bold text-sm hover:bg-green-400 transition-colors"
            >
              Got it!
            </button>
          </div>
        </div>
      )}
    </>
  );
};
