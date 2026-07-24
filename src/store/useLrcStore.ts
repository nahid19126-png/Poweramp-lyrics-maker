import { create } from 'zustand';
import { LyricLine, HistorySnapshot } from '../types';
import { formatLrcTimestamp, parseRawLrcText } from '../utils/lrcUtils';

const STORAGE_KEY = 'lrc_maker_project_v1';

interface LrcStore {
  // Song metadata
  songTitle: string;
  artist: string;
  
  // Lyrics & Timestamp state
  rawText: string;
  lines: LyricLine[];
  activeLineIndex: number;
  autoNextLine: boolean;

  // Audio & Timer state
  audioName: string;
  audioUrl: string | null;
  duration: number;
  currentTime: number;
  isPlaying: boolean;
  hasAudio: boolean;

  // History for Undo/Redo
  undoStack: HistorySnapshot[];
  redoStack: HistorySnapshot[];

  // Actions - Audio & Timer
  setAudioFile: (file: File | null) => void;
  removeAudioFile: () => void;
  setIsPlaying: (playing: boolean) => void;
  setCurrentTime: (time: number) => void;
  setDuration: (duration: number) => void;
  togglePlayPause: () => void;
  startTimer: () => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  resetTimer: () => void;

  // Actions - Lyrics & Timestamps
  setSongTitle: (title: string) => void;
  setArtist: (artist: string) => void;
  setRawText: (text: string) => void;
  setActiveLineIndex: (index: number) => void;
  setAutoNextLine: (autoNext: boolean) => void;
  
  // Timestamp Operations
  addTimestampToCurrentLine: () => void;
  removeTimestampFromLine: (index: number) => void;
  clearAllTimestamps: () => void;

  // History operations
  undo: () => void;
  redo: () => void;
  
  // Storage
  loadFromStorage: () => void;
  saveToStorage: () => void;
}

const DEFAULT_SAMPLE_LYRICS = `Hello everyone
Welcome to my life
This is the time
To be alive
To feel the beats
To chase the dreams`;

export const useLrcStore = create<LrcStore>((set, get) => ({
  songTitle: 'SongName',
  artist: '',
  rawText: DEFAULT_SAMPLE_LYRICS,
  lines: parseRawLrcText(DEFAULT_SAMPLE_LYRICS),
  activeLineIndex: 0,
  autoNextLine: true,

  audioName: '',
  audioUrl: null,
  duration: 0,
  currentTime: 0,
  isPlaying: false,
  hasAudio: false,

  undoStack: [],
  redoStack: [],

  // --- AUDIO & TIMER ACTIONS ---
  setAudioFile: (file) => {
    const prevUrl = get().audioUrl;
    if (prevUrl) {
      URL.revokeObjectURL(prevUrl);
    }

    if (!file) {
      set({
        audioName: '',
        audioUrl: null,
        hasAudio: false,
        duration: 0,
        currentTime: 0,
        isPlaying: false,
      });
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const cleanName = file.name.replace(/\.[^/.]+$/, ""); // Strip file extension
    
    set({
      audioName: file.name,
      audioUrl: objectUrl,
      hasAudio: true,
      currentTime: 0,
      isPlaying: false,
      songTitle: cleanName || get().songTitle,
    });
  },

  removeAudioFile: () => {
    const prevUrl = get().audioUrl;
    if (prevUrl) {
      URL.revokeObjectURL(prevUrl);
    }
    set({
      audioName: '',
      audioUrl: null,
      hasAudio: false,
      duration: 0,
      currentTime: 0,
      isPlaying: false,
    });
  },

  setIsPlaying: (playing) => set({ isPlaying: playing }),
  setCurrentTime: (time) => set({ currentTime: Math.max(0, time) }),
  setDuration: (duration) => set({ duration: Math.max(0, duration) }),

  togglePlayPause: () => set((state) => ({ isPlaying: !state.isPlaying })),
  startTimer: () => set({ isPlaying: true }),
  pauseTimer: () => set({ isPlaying: false }),
  resumeTimer: () => set({ isPlaying: true }),
  resetTimer: () => set({ currentTime: 0, isPlaying: false }),

  // --- METADATA & TEXT ---
  setSongTitle: (title) => {
    set({ songTitle: title });
    get().saveToStorage();
  },

  setArtist: (artist) => {
    set({ artist });
    get().saveToStorage();
  },

  setAutoNextLine: (autoNext) => {
    set({ autoNextLine: autoNext });
    get().saveToStorage();
  },

  setActiveLineIndex: (index) => {
    const lines = get().lines;
    const clamped = Math.max(0, Math.min(index, lines.length - 1));
    set({ activeLineIndex: clamped });
  },

  setRawText: (text) => {
    const { lines: oldLines } = get();
    const newParsedLines = parseRawLrcText(text);

    // Try to preserve existing timestamps if lines match position
    const mergedLines = newParsedLines.map((newLine, idx) => {
      if (newLine.timestamp !== null) {
        return newLine; // User manually pasted a line with timestamp
      }
      if (oldLines[idx] && oldLines[idx].text.trim() === newLine.text.trim()) {
        return {
          ...newLine,
          timestamp: oldLines[idx].timestamp,
          timestampFormatted: oldLines[idx].timestampFormatted,
        };
      }
      return newLine;
    });

    // Reconstruct raw text to reflect merged timestamps
    const reconstructedText = mergedLines
      .map((l) => (l.timestampFormatted ? `${l.timestampFormatted}${l.text}` : l.text))
      .join('\n');

    set({
      rawText: reconstructedText,
      lines: mergedLines,
      activeLineIndex: Math.min(get().activeLineIndex, Math.max(0, mergedLines.length - 1)),
    });

    get().saveToStorage();
  },

  // --- TIMESTAMP ACTIONS ---
  addTimestampToCurrentLine: () => {
    const {
      lines,
      activeLineIndex,
      currentTime,
      autoNextLine,
      undoStack,
      rawText,
    } = get();

    if (lines.length === 0 || activeLineIndex < 0 || activeLineIndex >= lines.length) {
      return;
    }

    // Push state to snapshot before mutation
    const snapshot: HistorySnapshot = {
      lines: JSON.parse(JSON.stringify(lines)),
      activeLineIndex,
      rawLyricsText: rawText,
    };

    const stampFormatted = formatLrcTimestamp(currentTime);
    const updatedLines = [...lines];

    updatedLines[activeLineIndex] = {
      ...updatedLines[activeLineIndex],
      timestamp: currentTime,
      timestampFormatted: stampFormatted,
    };

    // Reconstruct raw text
    const newRawText = updatedLines
      .map((l) => (l.timestampFormatted ? `${l.timestampFormatted}${l.text}` : l.text))
      .join('\n');

    // Auto next line advancement
    let nextIndex = activeLineIndex;
    if (autoNextLine && activeLineIndex < updatedLines.length - 1) {
      nextIndex = activeLineIndex + 1;
    }

    set({
      lines: updatedLines,
      rawText: newRawText,
      activeLineIndex: nextIndex,
      undoStack: [...undoStack, snapshot],
      redoStack: [], // Clear redo history on new edit
    });

    get().saveToStorage();
  },

  removeTimestampFromLine: (index) => {
    const { lines, rawText, activeLineIndex, undoStack } = get();
    if (index < 0 || index >= lines.length) return;

    const snapshot: HistorySnapshot = {
      lines: JSON.parse(JSON.stringify(lines)),
      activeLineIndex,
      rawLyricsText: rawText,
    };

    const updatedLines = [...lines];
    updatedLines[index] = {
      ...updatedLines[index],
      timestamp: null,
      timestampFormatted: null,
    };

    const newRawText = updatedLines
      .map((l) => (l.timestampFormatted ? `${l.timestampFormatted}${l.text}` : l.text))
      .join('\n');

    set({
      lines: updatedLines,
      rawText: newRawText,
      undoStack: [...undoStack, snapshot],
      redoStack: [],
    });

    get().saveToStorage();
  },

  clearAllTimestamps: () => {
    const { lines, rawText, activeLineIndex, undoStack } = get();

    const snapshot: HistorySnapshot = {
      lines: JSON.parse(JSON.stringify(lines)),
      activeLineIndex,
      rawLyricsText: rawText,
    };

    const clearedLines = lines.map((l) => ({
      ...l,
      timestamp: null,
      timestampFormatted: null,
    }));

    const plainLyrics = clearedLines.map((l) => l.text).join('\n');

    set({
      lines: clearedLines,
      rawText: plainLyrics,
      activeLineIndex: 0,
      undoStack: [...undoStack, snapshot],
      redoStack: [],
    });

    get().saveToStorage();
  },

  // --- HISTORY (UNDO/REDO) ---
  undo: () => {
    const { undoStack, redoStack, lines, activeLineIndex, rawText } = get();
    if (undoStack.length === 0) return;

    const currentSnapshot: HistorySnapshot = {
      lines: JSON.parse(JSON.stringify(lines)),
      activeLineIndex,
      rawLyricsText: rawText,
    };

    const previousState = undoStack[undoStack.length - 1];
    const newUndoStack = undoStack.slice(0, undoStack.length - 1);

    set({
      lines: previousState.lines,
      activeLineIndex: previousState.activeLineIndex,
      rawText: previousState.rawLyricsText,
      undoStack: newUndoStack,
      redoStack: [...redoStack, currentSnapshot],
    });

    get().saveToStorage();
  },

  redo: () => {
    const { undoStack, redoStack, lines, activeLineIndex, rawText } = get();
    if (redoStack.length === 0) return;

    const currentSnapshot: HistorySnapshot = {
      lines: JSON.parse(JSON.stringify(lines)),
      activeLineIndex,
      rawLyricsText: rawText,
    };

    const nextState = redoStack[redoStack.length - 1];
    const newRedoStack = redoStack.slice(0, redoStack.length - 1);

    set({
      lines: nextState.lines,
      activeLineIndex: nextState.activeLineIndex,
      rawText: nextState.rawLyricsText,
      undoStack: [...undoStack, currentSnapshot],
      redoStack: newRedoStack,
    });

    get().saveToStorage();
  },

  // --- STORAGE HELPERS ---
  saveToStorage: () => {
    try {
      const dataToSave = {
        songTitle: get().songTitle,
        artist: get().artist,
        rawText: get().rawText,
        autoNextLine: get().autoNextLine,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
    } catch (e) {
      console.error('Failed to save to localStorage:', e);
    }
  },

  loadFromStorage: () => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.rawText) {
          const parsedLines = parseRawLrcText(parsed.rawText);
          set({
            songTitle: parsed.songTitle || 'SongName',
            artist: parsed.artist || '',
            rawText: parsed.rawText,
            lines: parsedLines,
            autoNextLine: parsed.autoNextLine ?? true,
          });
        }
      }
    } catch (e) {
      console.error('Failed to load from localStorage:', e);
    }
  },
}));
