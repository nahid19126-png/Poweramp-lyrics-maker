import { LyricLine } from '../types';

/**
 * Format total seconds into Poweramp compatible LRC timestamp: [mm:ss.xx]
 */
export function formatLrcTimestamp(totalSeconds: number): string {
  if (isNaN(totalSeconds) || totalSeconds < 0) return '[00:00.00]';

  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.floor(totalSeconds % 60);
  const hundredths = Math.floor((totalSeconds % 1) * 100);

  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  const xx = String(hundredths).padStart(2, '0');

  return `[${mm}:${ss}.${xx}]`;
}

/**
 * Format total seconds into digital display timer: mm:ss.xxx
 */
export function formatDigitalTimer(totalSeconds: number): string {
  if (isNaN(totalSeconds) || totalSeconds < 0) return '00:00.000';

  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.floor(totalSeconds % 60);
  const millis = Math.floor((totalSeconds % 1) * 1000);

  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  const xxx = String(millis).padStart(3, '0');

  return `${mm}:${ss}.${xxx}`;
}

/**
 * Format simple mm:ss display for player time
 */
export function formatTimeMMSS(totalSeconds: number): string {
  if (isNaN(totalSeconds) || totalSeconds < 0) return '00:00';
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.floor(totalSeconds % 60);
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

/**
 * Parses raw LRC string into metadata and LyricLine list.
 * Recognizes [mm:ss.xx] or [mm:ss.xxx] prefixes at start of line.
 */
export function parseRawLrcText(rawText: string): LyricLine[] {
  const rawLines = rawText.split(/\r?\n/);
  
  return rawLines.map((lineText, index) => {
    // Match [mm:ss.xx] or [mm:ss.xxx]
    const timestampRegex = /^\[(\d{2}):(\d{2})\.(\d{2,3})\]/;
    const match = lineText.match(timestampRegex);

    if (match) {
      const minutes = parseInt(match[1], 10);
      const seconds = parseInt(match[2], 10);
      const fractionStr = match[3];
      const fractionVal = fractionStr.length === 3 ? parseInt(fractionStr, 10) / 1000 : parseInt(fractionStr, 10) / 100;
      
      const totalSec = minutes * 60 + seconds + fractionVal;
      const cleanText = lineText.replace(timestampRegex, '');

      return {
        id: `line-${index}-${Date.now()}`,
        timestamp: totalSec,
        timestampFormatted: formatLrcTimestamp(totalSec),
        text: cleanText,
      };
    } else {
      return {
        id: `line-${index}-${Date.now()}`,
        timestamp: null,
        timestampFormatted: null,
        text: lineText,
      };
    }
  });
}

/**
 * Builds standard UTF-8 .lrc file text content with song tags & timestamps
 */
export function generateLrcOutput(
  lines: LyricLine[],
  songTitle?: string,
  artist?: string
): string {
  const meta: string[] = [];
  if (songTitle?.trim()) meta.push(`[ti:${songTitle.trim()}]`);
  if (artist?.trim()) meta.push(`[ar:${artist.trim()}]`);
  meta.push('[by:LRC Maker PWA]');

  const formattedLines = lines.map((line) => {
    if (line.timestampFormatted) {
      return `${line.timestampFormatted}${line.text}`;
    }
    return line.text;
  });

  if (meta.length > 0) {
    return [...meta, '', ...formattedLines].join('\n');
  }
  return formattedLines.join('\n');
}

/**
 * Download helper for .lrc file
 */
export function downloadLrcFile(content: string, filename: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  
  // Clean filename extension
  const safeFilename = filename.toLowerCase().endsWith('.lrc') ? filename : `${filename}.lrc`;
  link.download = safeFilename;
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
