export interface LyricLine {
  id: string;
  timestamp: number | null; // Seconds, e.g. 15.38
  timestampFormatted: string | null; // e.g. "[00:15.38]"
  text: string;
}

export interface HistorySnapshot {
  lines: LyricLine[];
  activeLineIndex: number;
  rawLyricsText: string;
}

export interface AudioInfo {
  name: string;
  url: string | null;
  duration: number;
}
