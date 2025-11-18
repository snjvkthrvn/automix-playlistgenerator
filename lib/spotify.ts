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

