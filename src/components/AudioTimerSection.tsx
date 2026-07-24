import React, { useRef, useEffect } from 'react';
import { Upload, Play, Pause, RotateCcw, Music, Trash2, Clock } from 'lucide-react';
import { useLrcStore } from '../store/useLrcStore';
import { formatDigitalTimer, formatTimeMMSS } from '../utils/lrcUtils';

export const AudioTimerSection: React.FC = () => {
  const {
    audioName,
    audioUrl,
    hasAudio,
    duration,
    currentTime,
    isPlaying,
    setAudioFile,
    removeAudioFile,
    setIsPlaying,
    setCurrentTime,
    setDuration,
    togglePlayPause,
    resetTimer,
  } = useLrcStore();

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  // Synchronize play/pause and smooth 60fps timer ticker
  useEffect(() => {
    const audio = audioRef.current;

    if (isPlaying) {
      if (hasAudio && audio && audioUrl) {
        audio.play().catch((err) => {
          console.warn('Audio playback error:', err);
          setIsPlaying(false);
        });
      }

      lastTimeRef.current = performance.now();

      const loop = (now: number) => {
        if (hasAudio && audio) {
          // Continuous 60fps read from HTML5 audio for ultra-smooth sub-second accuracy
          setCurrentTime(audio.currentTime);
        } else {
          // Manual Timer mode using precise performance.now() delta
          if (lastTimeRef.current !== null) {
            const delta = (now - lastTimeRef.current) / 1000;
            setCurrentTime(useLrcStore.getState().currentTime + delta);
          }
        }
        lastTimeRef.current = now;
        animationFrameRef.current = requestAnimationFrame(loop);
      };

      animationFrameRef.current = requestAnimationFrame(loop);
    } else {
      if (hasAudio && audio) {
        audio.pause();
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      lastTimeRef.current = null;
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isPlaying, hasAudio, audioUrl, setCurrentTime, setIsPlaying]);

  // Handle Seek change
  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const targetTime = parseFloat(e.target.value);
    setCurrentTime(targetTime);
    if (audioRef.current && hasAudio) {
      audioRef.current.currentTime = targetTime;
    }
  };

  // Handle Play/Pause toggle click
  const handleTogglePlayPause = () => {
    const nextIsPlaying = !isPlaying;
    if (hasAudio && audioRef.current) {
      if (nextIsPlaying) {
        audioRef.current.play().catch((err) => console.warn('Play error:', err));
      } else {
        audioRef.current.pause();
      }
    }
    setIsPlaying(nextIsPlaying);
  };

  // Handle Reset Timer
  const handleReset = () => {
    resetTimer();
    if (audioRef.current && hasAudio) {
      audioRef.current.currentTime = 0;
    }
  };

  // Handle File upload
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAudioFile(file);
    }
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800/90 rounded-2xl p-4 shadow-xl space-y-4">
      {/* Hidden audio element */}
      {hasAudio && audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          onTimeUpdate={() => {
            if (audioRef.current) {
              setCurrentTime(audioRef.current.currentTime);
            }
          }}
          onLoadedMetadata={() => {
            if (audioRef.current) {
              setDuration(audioRef.current.duration);
            }
          }}
          onEnded={() => {
            setIsPlaying(false);
          }}
        />
      )}

      {/* 1. Upload Music Card */}
      <div className="relative">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="audio/mp3,audio/flac,audio/wav,audio/m4a,audio/ogg,audio/*"
          className="hidden"
        />

        {!hasAudio ? (
          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-3.5 px-4 rounded-xl border border-dashed border-zinc-700/80 bg-zinc-950/50 hover:bg-zinc-800/40 transition-colors flex items-center justify-center gap-2 text-xs font-semibold text-zinc-300 group cursor-pointer"
          >
            <Music className="w-4 h-4 text-green-400 group-hover:scale-110 transition-transform" />
            <span>Upload Music <span className="text-zinc-500 font-normal">(Optional)</span></span>
            <span className="text-[10px] text-zinc-500 block w-full text-center mt-0.5">
              Local file only. Never uploaded to server.
            </span>
          </button>
        ) : (
          <div className="flex items-center justify-between p-2.5 rounded-xl bg-zinc-950/80 border border-zinc-800">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-8 h-8 rounded-lg bg-green-500/10 border border-green-500/20 flex items-center justify-center text-green-400 shrink-0">
                <Music className="w-4 h-4" />
              </div>
              <div className="truncate text-left">
                <p className="text-xs font-medium text-zinc-200 truncate">{audioName}</p>
                <p className="text-[10px] text-zinc-500">In-memory audio loaded</p>
              </div>
            </div>
            <button
              onClick={removeAudioFile}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-zinc-800 transition-colors shrink-0"
              title="Remove audio"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* 2. Audio Player & Timer Controls */}
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          {/* Play/Pause Button */}
          <button
            onClick={handleTogglePlayPause}
            className="w-12 h-12 rounded-xl bg-green-500 hover:bg-green-400 active:scale-95 text-zinc-950 font-bold flex items-center justify-center shadow-lg shadow-green-500/20 transition-all shrink-0 cursor-pointer"
            title={isPlaying ? "Pause (Space)" : "Play (Space)"}
          >
            {isPlaying ? (
              <Pause className="w-6 h-6 fill-current" />
            ) : (
              <Play className="w-6 h-6 fill-current ml-0.5" />
            )}
          </button>

          {/* Time & Progress Slider */}
          <div className="flex-1 space-y-1">
            <div className="flex justify-between items-center text-[11px] font-mono font-medium text-zinc-400">
              <span>{formatTimeMMSS(currentTime)}</span>
              <span>{hasAudio ? formatTimeMMSS(duration) : 'Manual Timer'}</span>
            </div>
            <input
              type="range"
              min="0"
              max={hasAudio && duration > 0 ? duration : Math.max(300, currentTime + 60)}
              step="0.05"
              value={currentTime}
              onChange={handleSeek}
              className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-green-500 focus:outline-none"
            />
          </div>

          {/* Reset Timer Button */}
          <button
            onClick={handleReset}
            className="w-9 h-9 rounded-xl bg-zinc-800/80 border border-zinc-700/60 hover:bg-zinc-700/80 text-zinc-300 flex items-center justify-center transition-colors shrink-0"
            title="Reset Timer to 00:00"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 3. Large Digital Timer Display */}
      <div className="bg-zinc-950 border border-zinc-800/80 rounded-2xl p-4 text-center shadow-inner relative overflow-hidden group">
        <div className="absolute top-2 left-3 flex items-center gap-1 text-[10px] uppercase font-bold text-zinc-500 tracking-wider">
          <Clock className="w-3 h-3 text-green-500" />
          <span>Timer</span>
        </div>

        <div className="py-2 text-3xl sm:text-4xl md:text-5xl font-mono font-extrabold text-green-400 tracking-wider digital-timer-glow select-none">
          {formatDigitalTimer(currentTime)}
        </div>

        {!hasAudio && (
          <div className="text-[10px] text-zinc-500 mt-1">
            {isPlaying ? "Timer running... Listen to external app & tap Add Time" : "Manual mode ready. Tap Play to start timer"}
          </div>
        )}
      </div>
    </div>
  );
};
