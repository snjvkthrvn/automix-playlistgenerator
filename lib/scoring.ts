import { SpotifyTrack } from './spotify';

/**
 * Placeholder implementation for computing mix compatibility score
 * This will be replaced with a real algorithm that considers:
 * - BPM compatibility
 * - Key compatibility (harmonic mixing)
 * - Energy level transitions
 * - Danceability consistency
 * - Intro/outro analysis
 * 
 * @param track - The Spotify track to score
 * @returns A mix score from 0-100
 */
export function computeMixScore(track: SpotifyTrack): number {
  // Placeholder: returns random score for now
  // TODO: Implement real mixing algorithm
  return Math.floor(Math.random() * 100);
}

/**
 * Computes mix scores for multiple tracks
 * @param tracks - Array of tracks to score
 * @returns Array of tracks with their mix scores
 */
export function computeMixScores(
  tracks: SpotifyTrack[]
): Array<{ track: SpotifyTrack; score: number }> {
  return tracks.map((track) => ({
    track,
    score: computeMixScore(track),
  }));
}

/**
 * Key names for musical keys (0-11, where 0 = C, 1 = C#, etc.)
 */
export const KEY_NAMES = [
  'C',
  'C#',
  'D',
  'D#',
  'E',
  'F',
  'F#',
  'G',
  'G#',
  'A',
  'A#',
  'B',
];

/**
 * Mode names (0 = Minor, 1 = Major)
 */
export const MODE_NAMES = ['Minor', 'Major'];

/**
 * Formats a key number and mode into a readable string
 * @param key - Key number (0-11)
 * @param mode - Mode (0 = minor, 1 = major)
 * @returns Formatted key string (e.g., "C Major", "A Minor")
 */
export function formatKey(key: number | undefined, mode: number | undefined): string {
  if (key === undefined || mode === undefined) return 'N/A';
  const keyName = KEY_NAMES[key] || 'Unknown';
  const modeName = MODE_NAMES[mode] || 'Unknown';
  return `${keyName} ${modeName}`;
}

