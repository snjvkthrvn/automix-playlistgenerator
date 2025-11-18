import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { getSpotifyClient, enrichTracksWithAudioFeatures } from '@/lib/spotify';

/**
 * GET /api/spotify/search
 * Searches for tracks, artists, albums on Spotify
 * Query params: q (query), type (track,artist,album), limit, offset
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.accessToken) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get('q');
    const type = searchParams.get('type') || 'track';
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const offset = parseInt(searchParams.get('offset') || '0', 10);

    if (!query) {
      return NextResponse.json(
        { error: 'Query parameter "q" is required' },
        { status: 400 }
      );
    }

    if (!['track', 'artist', 'album', 'playlist'].includes(type)) {
      return NextResponse.json(
        { error: 'Invalid type parameter' },
        { status: 400 }
      );
    }

    const spotify = getSpotifyClient(session.accessToken as string);
    const response = await spotify.search(query, [type as any], {
      limit: Math.min(Math.max(limit, 1), 50),
      offset: Math.max(offset, 0),
    });

    // Enrich tracks with audio features for mix scoring
    let tracks = response.body.tracks?.items || [];
    if (tracks.length > 0) {
      tracks = await enrichTracksWithAudioFeatures(tracks as any, spotify);
    }

    return NextResponse.json({
      tracks,
      artists: response.body.artists?.items || [],
      albums: response.body.albums?.items || [],
      playlists: response.body.playlists?.items || [],
      total: response.body.tracks?.total || 0,
    });
  } catch (error: any) {
    console.error('Error searching Spotify:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to search' },
      { status: 500 }
    );
  }
}

