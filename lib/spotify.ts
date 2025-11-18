import SpotifyWebApi from 'spotify-web-api-node';

/**
 * Creates and configures a Spotify Web API client with the provided access token
 * @param accessToken - The Spotify access token from the user's session
 * @returns Configured Spotify Web API client instance
 */
export function getSpotifyClient(accessToken: string) {
  const spotify = new SpotifyWebApi({
    clientId: process.env.SPOTIFY_CLIENT_ID,
    clientSecret: process.env.SPOTIFY_CLIENT_SECRET,
    redirectUri: process.env.SPOTIFY_REDIRECT_URI,
  });

  spotify.setAccessToken(accessToken);
  return spotify;
}

/**
 * Type definitions for Spotify API responses
 */
export interface SpotifyTrack {
  id: string;
  name: string;
  artists: Array<{ name: string; id: string }>;
  album: {
    id: string;
    name: string;
    images: Array<{ url: string; height: number; width: number }>;
  };
  duration_ms: number;
  preview_url: string | null;
  external_urls: {
    spotify: string;
  };
  // Audio features (when fetched separately)
  audio_features?: {
    tempo?: number; // BPM
    key?: number;
    mode?: number;
    energy?: number;
    danceability?: number;
    valence?: number;
    acousticness?: number;
    instrumentalness?: number;
    liveness?: number;
    speechiness?: number;
  };
}

export interface SpotifyUser {
  id: string;
  display_name: string;
  email: string;
  images: Array<{ url: string }>;
  followers: {
    total: number;
  };
  external_urls: {
    spotify: string;
  };
}

export interface SpotifyArtist {
  id: string;
  name: string;
  images: Array<{ url: string; height: number; width: number }>;
  genres: string[];
  followers: {
    total: number;
  };
}

/**
 * Enriches an array of tracks with audio features from Spotify
 * Fetches audio features in batches (max 100 per request) and attaches them to tracks
 *
 * @param tracks - Array of Spotify tracks to enrich
 * @param spotify - Configured Spotify Web API client
 * @returns Tracks with audio_features populated
 */
export async function enrichTracksWithAudioFeatures(
  tracks: SpotifyTrack[],
  spotify: SpotifyWebApi
): Promise<SpotifyTrack[]> {
  if (tracks.length === 0) return tracks;

  try {
    // Extract track IDs
    const trackIds = tracks.map((track) => track.id);

    // Spotify API allows max 100 tracks per request
    const batchSize = 100;
    const batches: string[][] = [];

    for (let i = 0; i < trackIds.length; i += batchSize) {
      batches.push(trackIds.slice(i, i + batchSize));
    }

    // Fetch audio features in batches
    const allAudioFeatures = await Promise.all(
      batches.map((batch) => spotify.getAudioFeaturesForTracks(batch))
    );

    // Flatten results
    const audioFeaturesMap = new Map<string, any>();
    allAudioFeatures.forEach((response) => {
      response.body.audio_features?.forEach((features) => {
        if (features && features.id) {
          audioFeaturesMap.set(features.id, {
            tempo: features.tempo,
            key: features.key,
            mode: features.mode,
            energy: features.energy,
            danceability: features.danceability,
            valence: features.valence,
            acousticness: features.acousticness,
            instrumentalness: features.instrumentalness,
            liveness: features.liveness,
            speechiness: features.speechiness,
          });
        }
      });
    });

    // Attach audio features to tracks
    return tracks.map((track) => ({
      ...track,
      audio_features: audioFeaturesMap.get(track.id),
    }));
  } catch (error) {
    console.error('Error fetching audio features:', error);
    // Return tracks without audio features if fetch fails
    return tracks;
  }
}

