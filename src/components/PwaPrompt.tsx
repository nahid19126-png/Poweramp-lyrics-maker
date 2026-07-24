import React, { useState, useEffect } from 'react';
import { Download, X, Smartphone } from 'lucide-react';

export const PwaPrompt: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowPrompt(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      console.log('User accepted the PWA install prompt');
    }
    setDeferredPrompt(null);
    setShowPrompt(false);
  };

  if (!showPrompt) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 max-w-md mx-auto bg-zinc-900 border border-green-500/40 rounded-2xl p-3.5 shadow-2xl flex items-center justify-between gap-3 text-zinc-100 animate-in slide-in-from-bottom duration-300">
      <div className="flex items-center gap-2.5 overflow-hidden">
        <div className="w-9 h-9 rounded-xl bg-green-500/20 border border-green-500/30 flex items-center justify-center text-green-400 shrink-0">
          <Smartphone className="w-5 h-5" />
        </div>
        <div className="truncate">
          <p className="text-xs font-bold text-zinc-100">Install LRC Maker</p>
          <p className="text-[10px] text-zinc-400 truncate">Add to home screen for offline use</p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          onClick={handleInstall}
          className="px-3 py-1.5 rounded-xl bg-green-500 text-zinc-950 font-bold text-xs hover:bg-green-400 transition-colors flex items-center gap-1 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5 stroke-[2.5]" />
          Install
        </button>
        <button
          onClick={() => setShowPrompt(false)}
          className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
