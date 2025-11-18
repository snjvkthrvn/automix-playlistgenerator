import { SpotifyTrack } from './spotify';

// ---------------------------------------------------------
//  MIXPILOT — Full Mix Compatibility Engine
//  Includes:
//  • Harmonic Key Matching (Camelot Wheel)
//  • BPM Similarity with Double-time/Half-time Detection
//  • Energy / Danceability / Valence Matching
//  • Structure Filtering (Acoustic/Instrumental Heuristics)
//  • User Taste Vector (UTV)
//  • K-Means Clustering for Personalization
//  • Final DJ Mix Score
// ---------------------------------------------------------

// ---------- TYPES ----------

/**
 * Audio features extracted from Spotify's audio analysis
 */
export interface AudioFeatures {
  tempo: number;             // BPM
  key: number;               // 0-11
  mode: number;              // 0 = minor, 1 = major
  energy: number;            // 0-1
  danceability: number;      // 0-1
  valence: number;           // 0-1
  acousticness: number;      // 0-1
  instrumentalness: number;  // 0-1
}

/**
 * Simplified track interface for the scoring algorithm
 */
export interface Track {
  id: string;
  name: string;
  artists: string[];
  features: AudioFeatures;
  popularity: number;
  genres?: string[];
}

/**
 * User taste profile built from listening history
 */
export interface UserTasteVector {
  tempo: number;
  energy: number;
  dance: number;
  valence: number;
  keyDistribution: { [key: string]: number };
}

/**
 * K-Means cluster for track grouping
 */
export interface Cluster {
  centroid: number[];
  tracks: Track[];
}

// ---------- HELPER CONSTANTS ----------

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

// ---------------------------------------------
//  1. KEY → CAMELOT CONVERSION
// ---------------------------------------------

/**
 * Converts Spotify's key/mode representation to Camelot notation
 * @param key - Spotify key (0-11, where 0 = C)
 * @param mode - 0 = minor (A), 1 = major (B)
 * @returns Camelot notation (e.g., "8A", "5B")
 */
export function toCamelot(key: number, mode: number): string {
  // mode: 0 = minor = "A", 1 = major = "B"
  const camelotKey = (key + 1); // Convert 0–11 to 1–12
  return `${camelotKey}${mode === 0 ? "A" : "B"}`;
}

/**
 * Calculates harmonic compatibility between two keys using Camelot wheel theory
 * @param keyA - First key in Camelot notation
 * @param keyB - Second key in Camelot notation
 * @returns Compatibility score: 1.0 (perfect), 0.7 (adjacent), 0.6 (energy boost), 0.4 (parallel), 0.0 (incompatible)
 */
export function camelotCompatibility(keyA: string, keyB: string): number {
  if (keyA === keyB) return 1.0;

  const n1 = parseInt(keyA.slice(0, -1));
  const n2 = parseInt(keyB.slice(0, -1));

  const m1 = keyA.slice(-1);
  const m2 = keyB.slice(-1);

  // Calculate circular distance (handles 12A → 1A wraparound)
  const diff = Math.min(
    Math.abs(n1 - n2),
    Math.abs(n1 - n2 + 12),
    Math.abs(n1 - n2 - 12)
  );

  // Adjacent keys on the wheel (same mode)
  if (diff === 1 && m1 === m2) return 0.7;

  // Parallel major/minor (same number, different mode)
  if (n1 === n2 && m1 !== m2) return 0.4;

  // Energy boost transition (+1 on wheel with mode switch)
  if (diff === 1 && m1 !== m2) return 0.6;

  return 0.0;
}

// ---------------------------------------------
//  2. NORMALIZATION UTILITIES
// ---------------------------------------------

/**
 * Clamps a value between 0 and 1
 */
function norm(x: number): number {
  return Math.min(1, Math.max(0, x));
}

/**
 * Calculates similarity between two values
 * @param a - First value
 * @param b - Second value
 * @param range - Maximum acceptable difference
 * @returns Similarity score (0-1)
 */
function similarity(a: number, b: number, range: number = 1): number {
  return norm(1 - Math.abs(a - b) / range);
}

// ---------------------------------------------
//  3. BPM COMPATIBILITY (WITH DOUBLE/HALF TIME)
// ---------------------------------------------

/**
 * Calculates BPM compatibility considering direct matching, double-time, and half-time relationships
 * @param bpm1 - First track's BPM
 * @param bpm2 - Second track's BPM
 * @returns BPM compatibility score (0-1)
 */
export function bpmCompatibility(bpm1: number, bpm2: number): number {
  // Direct similarity (±10 BPM tolerance)
  const directScore = similarity(bpm1, bpm2, 10);

  // Double-time check (120 BPM mixes with 60 BPM)
  const doubleScore = Math.max(
    similarity(bpm1, bpm2 * 2, 10),
    similarity(bpm1 * 2, bpm2, 10)
  );

  // Half-time check
  const halfScore = Math.max(
    similarity(bpm1, bpm2 / 2, 5),
    similarity(bpm1 / 2, bpm2, 5)
  );

  // Return best match (prioritize direct, then double/half at 80% weight)
  return Math.max(directScore, doubleScore * 0.8, halfScore * 0.8);
}

// ---------------------------------------------
//  4. RAW MIX COMPATIBILITY BETWEEN TWO TRACKS
// ---------------------------------------------

/**
 * Computes pairwise mix compatibility score between two tracks
 * @param t1 - First track
 * @param t2 - Second track
 * @returns Mix compatibility score (0-1)
 */
export function computePairwiseMixScore(t1: Track, t2: Track): number {
  const f1 = t1.features;
  const f2 = t2.features;

  // BPM similarity (with double/half-time detection)
  const tempoScore = bpmCompatibility(f1.tempo, f2.tempo);

  // Key compatibility (Camelot wheel)
  const keyA = toCamelot(f1.key, f1.mode);
  const keyB = toCamelot(f2.key, f2.mode);
  const keyScore = camelotCompatibility(keyA, keyB);

  // Energy / dance / valence
  const energyScore = similarity(f1.energy, f2.energy);
  const danceScore = similarity(f1.danceability, f2.danceability);
  const valenceScore = similarity(f1.valence, f2.valence);

  // Structure heuristics (favor non-acoustic, non-overly-instrumental tracks)
  const structureScore =
    0.5 * (1 - f1.acousticness) +
    0.5 * (f1.instrumentalness < 0.8 ? 1 : 0);

  // Weighted final score
  return (
    0.35 * tempoScore +
    0.25 * keyScore +
    0.15 * energyScore +
    0.10 * danceScore +
    0.10 * valenceScore +
    0.05 * structureScore
  );
}

// ---------------------------------------------
//  5. USER TASTE VECTOR (UTV)
// ---------------------------------------------

/**
 * Builds a user taste profile from their listening history
 * @param tracks - User's top tracks or playlist history
 * @returns User taste vector with averaged preferences
 */
export function buildUserTasteVector(tracks: Track[]): UserTasteVector {
  if (tracks.length === 0) {
    return {
      tempo: 120,
      energy: 0.5,
      dance: 0.5,
      valence: 0.5,
      keyDistribution: {},
    };
  }

  const n = tracks.length;
  let tempo = 0,
    energy = 0,
    dance = 0,
    valence = 0;

  const keyCount: { [k: string]: number } = {};

  tracks.forEach((t) => {
    tempo += t.features.tempo;
    energy += t.features.energy;
    dance += t.features.danceability;
    valence += t.features.valence;

    const camelot = toCamelot(t.features.key, t.features.mode);
    keyCount[camelot] = (keyCount[camelot] || 0) + 1;
  });

  // Normalize key distribution
  Object.keys(keyCount).forEach((k) => (keyCount[k] /= n));

  return {
    tempo: tempo / n,
    energy: energy / n,
    dance: dance / n,
    valence: valence / n,
    keyDistribution: keyCount,
  };
}

// ---------------------------------------------
//  6. K-MEANS CLUSTERING (PERSONALIZATION)
// ---------------------------------------------

/**
 * Converts track to feature vector for clustering
 */
function vectorFromTrack(t: Track): number[] {
  return [
    t.features.tempo / 200,       // Normalize BPM
    t.features.energy,
    t.features.danceability,
    t.features.valence,
    t.features.acousticness,
  ];
}

/**
 * Calculates Euclidean distance between two vectors
 */
function euclidean(a: number[], b: number[]): number {
  return Math.sqrt(a.reduce((sum, x, i) => sum + (x - b[i]) ** 2, 0));
}

/**
 * K-Means clustering algorithm for grouping similar tracks
 * @param tracks - Tracks to cluster
 * @param k - Number of clusters
 * @param iterations - Number of iterations
 * @returns Array of clusters with centroids and tracks
 */
export function kMeans(
  tracks: Track[],
  k: number = 6,
  iterations: number = 15
): Cluster[] {
  if (tracks.length === 0) return [];
  if (tracks.length < k) k = tracks.length;

  const vectors = tracks.map(vectorFromTrack);

  // Initialize centroids using k-means++ for better convergence
  let centroids: number[][] = [];

  // First centroid: random selection
  centroids.push(vectors[Math.floor(Math.random() * vectors.length)]);

  // Remaining centroids: weighted probability based on distance
  for (let i = 1; i < k; i++) {
    const distances = vectors.map(v =>
      Math.min(...centroids.map(c => euclidean(v, c)))
    );
    const sum = distances.reduce((a, b) => a + b, 0);

    if (sum === 0) {
      // Fallback: pick random if all distances are 0
      centroids.push(vectors[Math.floor(Math.random() * vectors.length)]);
    } else {
      // Select with probability proportional to distance²
      const probabilities = distances.map(d => (d * d) / (sum * sum));
      let rand = Math.random();
      let idx = 0;
      for (let j = 0; j < probabilities.length; j++) {
        rand -= probabilities[j];
        if (rand <= 0) {
          idx = j;
          break;
        }
      }
      centroids.push([...vectors[idx]]);
    }
  }

  // Run k-means iterations
  for (let step = 0; step < iterations; step++) {
    // Assign each vector to nearest centroid
    const assignments = vectors.map((vec) => {
      let best = 0;
      let bestDist = Infinity;
      centroids.forEach((c, i) => {
        const d = euclidean(vec, c);
        if (d < bestDist) {
          bestDist = d;
          best = i;
        }
      });
      return best;
    });

    // Recalculate centroids
    const sums: number[][] = Array.from({ length: k }, () =>
      Array(5).fill(0)
    );
    const counts = Array(k).fill(0);

    vectors.forEach((vec, i) => {
      const cluster = assignments[i];
      counts[cluster]++;
      vec.forEach((v, j) => (sums[cluster][j] += v));
    });

    centroids = centroids.map((c, i) =>
      counts[i] === 0
        ? c
        : sums[i].map((sum) => sum / counts[i])
    );
  }

  // Group tracks by clusters
  const clusters: Cluster[] = Array.from({ length: k }, (_, i) => ({
    centroid: centroids[i],
    tracks: [],
  }));

  tracks.forEach((t, i) => {
    const clusterIndex = centroids.reduce(
      (best, c, idx) => {
        const d = euclidean(vectors[i], c);
        return d < best.dist ? { idx, dist: d } : best;
      },
      { idx: 0, dist: Infinity }
    ).idx;

    clusters[clusterIndex].tracks.push(t);
  });

  return clusters;
}

// ---------------------------------------------
//  7. FINAL MIX SCORE WITH USER PREFS + ML
// ---------------------------------------------

/**
 * Computes final mix score incorporating user preferences and ML clustering
 * @param track - Track to score
 * @param userTaste - User taste profile
 * @param clusterCentroid - Centroid of track's cluster
 * @returns Final mix score (0-1)
 */
export function computeFinalMixScore(
  track: Track,
  userTaste: UserTasteVector,
  clusterCentroid: number[]
): number {
  const t = track.features;

  const tempoScore = bpmCompatibility(t.tempo, userTaste.tempo);
  const energyScore = similarity(t.energy, userTaste.energy);
  const danceScore = similarity(t.danceability, userTaste.dance);
  const valenceScore = similarity(t.valence, userTaste.valence);

  // Cluster proximity (ML personalization) - FIX: prevent negative values
  const trackVec = vectorFromTrack(track);
  const clusterDistance = euclidean(trackVec, clusterCentroid);
  const clusterScore = Math.max(0, 1 - clusterDistance); // Clamped to prevent negatives

  const key = toCamelot(t.key, t.mode);
  const keyScore = userTaste.keyDistribution[key] || 0;

  // Weighted final score
  return (
    0.25 * tempoScore +
    0.20 * keyScore +
    0.20 * energyScore +
    0.15 * danceScore +
    0.10 * valenceScore +
    0.10 * clusterScore
  );
}

// ---------------------------------------------
//  8. PLAYLIST FLOW ANALYSIS
// ---------------------------------------------

/**
 * Analyzes energy flow across a playlist
 * Penalizes sudden energy drops which can kill dancefloor momentum
 * @param tracks - Ordered list of tracks in playlist
 * @returns Flow score (0-1)
 */
export function scorePlaylistFlow(tracks: Track[]): number {
  if (tracks.length < 2) return 1.0;

  const energies = tracks.map(t => t.features.energy);

  let flowScore = 1.0;
  for (let i = 1; i < energies.length; i++) {
    const drop = energies[i - 1] - energies[i];
    // Penalize sudden energy drops > 30%
    if (drop > 0.3) flowScore -= 0.1;
  }

  return Math.max(0, flowScore);
}

// ---------------------------------------------
//  9. RANK ALL TRACKS BY "MIXABILITY"
// ---------------------------------------------

/**
 * Ranks candidate tracks by mix compatibility with user's taste
 * Uses k-means clustering for personalization
 * @param candidateTracks - Tracks to rank
 * @param userTracks - User's listening history for taste profiling
 * @returns Sorted array of tracks (best mixes first)
 */
export function rankTracksForAutoMix(
  candidateTracks: Track[],
  userTracks: Track[]
): Track[] {
  if (candidateTracks.length === 0) return [];

  const userTaste = buildUserTasteVector(userTracks);
  const clusters = kMeans(candidateTracks, 6, 15);

  let ranked: { track: Track; score: number }[] = [];

  clusters.forEach((cluster) => {
    cluster.tracks.forEach((track) => {
      const score = computeFinalMixScore(
        track,
        userTaste,
        cluster.centroid
      );
      ranked.push({ track, score });
    });
  });

  return ranked
    .sort((a, b) => b.score - a.score)
    .map((r) => r.track);
}

// ---------------------------------------------
//  10. SPOTIFY INTEGRATION UTILITIES
// ---------------------------------------------

/**
 * Converts SpotifyTrack to internal Track format
 * @param spotifyTrack - Track from Spotify API
 * @returns Internal Track object, or null if audio features missing
 */
export function spotifyTrackToTrack(spotifyTrack: SpotifyTrack): Track | null {
  const af = spotifyTrack.audio_features;

  // Require all essential audio features
  if (!af ||
      af.tempo === undefined ||
      af.key === undefined ||
      af.mode === undefined ||
      af.energy === undefined ||
      af.danceability === undefined ||
      af.valence === undefined ||
      af.acousticness === undefined ||
      af.instrumentalness === undefined) {
    return null;
  }

  return {
    id: spotifyTrack.id,
    name: spotifyTrack.name,
    artists: spotifyTrack.artists.map(a => a.name),
    features: {
      tempo: af.tempo,
      key: af.key,
      mode: af.mode,
      energy: af.energy,
      danceability: af.danceability,
      valence: af.valence,
      acousticness: af.acousticness,
      instrumentalness: af.instrumentalness,
    },
    popularity: 50, // Default if not available
    genres: [],
  };
}

/**
 * Computes mix score for a single Spotify track
 * Returns a simple heuristic score if audio features are missing
 * @param track - The Spotify track to score
 * @returns A mix score from 0-100
 */
export function computeMixScore(track: SpotifyTrack): number {
  const af = track.audio_features;

  // If no audio features, return moderate score based on heuristics
  if (!af ||
      af.tempo === undefined ||
      af.energy === undefined ||
      af.danceability === undefined) {
    return 50;
  }

  // Simple scoring for single track (ideal DJ track characteristics)
  // Favors: 120-130 BPM, high energy, high danceability
  const tempoScore = similarity(af.tempo || 120, 125, 20) * 100;
  const energyScore = (af.energy || 0.5) * 100;
  const danceScore = (af.danceability || 0.5) * 100;

  return Math.round(
    0.4 * tempoScore +
    0.3 * energyScore +
    0.3 * danceScore
  );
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
 * Computes pairwise compatibility between a track and a playlist
 * @param track - Track to evaluate
 * @param playlist - Existing playlist tracks
 * @returns Average compatibility score (0-100)
 */
export function computePlaylistCompatibility(
  track: SpotifyTrack,
  playlist: SpotifyTrack[]
): number {
  const convertedTrack = spotifyTrackToTrack(track);
  if (!convertedTrack) return 50;

  const convertedPlaylist = playlist
    .map(spotifyTrackToTrack)
    .filter((t): t is Track => t !== null);

  if (convertedPlaylist.length === 0) return 50;

  // Compute average pairwise score with all tracks in playlist
  const scores = convertedPlaylist.map(t =>
    computePairwiseMixScore(convertedTrack, t)
  );

  const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;
  return Math.round(avgScore * 100);
}
