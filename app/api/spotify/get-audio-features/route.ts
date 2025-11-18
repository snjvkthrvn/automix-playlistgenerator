import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { getSpotifyClient } from '@/lib/spotify';

/**
 * GET /api/spotify/get-audio-features
 * Fetches audio features for one or more tracks
 * Query params: ids (comma-separated track IDs, max 100)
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
    const ids = searchParams.get('ids')?.split(',').filter(Boolean) || [];

    if (ids.length === 0) {
      return NextResponse.json(
        { error: 'At least one track ID is required' },
        { status: 400 }
      );
    }

    if (ids.length > 100) {
      return NextResponse.json(
        { error: 'Maximum 100 track IDs allowed' },
        { status: 400 }
      );
    }

    const spotify = getSpotifyClient(session.accessToken as string);
    const response = await spotify.getAudioFeaturesForTracks(ids);

    return NextResponse.json({
      audio_features: response.body.audio_features,
    });
  } catch (error: any) {
    console.error('Error fetching audio features:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch audio features' },
      { status: 500 }
    );
  }
}

