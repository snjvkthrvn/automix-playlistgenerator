import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { getSpotifyClient, enrichTracksWithAudioFeatures } from '@/lib/spotify';

/**
 * GET /api/spotify/get-top-tracks
 * Fetches user's top tracks from Spotify
 * Query params: time_range (short_term, medium_term, long_term), limit (1-50)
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
    const timeRange = searchParams.get('time_range') || 'medium_term';
    const limit = parseInt(searchParams.get('limit') || '20', 10);

    if (!['short_term', 'medium_term', 'long_term'].includes(timeRange)) {
      return NextResponse.json(
        { error: 'Invalid time_range parameter' },
        { status: 400 }
      );
    }

    if (limit < 1 || limit > 50) {
      return NextResponse.json(
        { error: 'Limit must be between 1 and 50' },
        { status: 400 }
      );
    }

    const spotify = getSpotifyClient(session.accessToken as string);
    const response = await spotify.getMyTopTracks({
      time_range: timeRange as 'short_term' | 'medium_term' | 'long_term',
      limit,
    });

    // Enrich tracks with audio features for mix scoring
    let tracks = response.body.items || [];
    if (tracks.length > 0) {
      tracks = await enrichTracksWithAudioFeatures(tracks as any, spotify);
    }

    return NextResponse.json({
      tracks,
      total: response.body.total,
    });
  } catch (error: any) {
    console.error('Error fetching top tracks:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch top tracks' },
      { status: 500 }
    );
  }
}

