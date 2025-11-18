import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { getSpotifyClient } from '@/lib/spotify';

/**
 * POST /api/spotify/add-tracks
 * Adds tracks to an existing playlist
 * Body: { playlistId, trackIds }
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.accessToken) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { playlistId, trackIds } = body;

    if (!playlistId || !Array.isArray(trackIds)) {
      return NextResponse.json(
        { error: 'playlistId and trackIds array are required' },
        { status: 400 }
      );
    }

    if (trackIds.length === 0) {
      return NextResponse.json(
        { error: 'At least one track ID is required' },
        { status: 400 }
      );
    }

    const spotify = getSpotifyClient(session.accessToken as string);

    // Add tracks to playlist (Spotify allows max 100 tracks per request)
    const chunks = [];
    for (let i = 0; i < trackIds.length; i += 100) {
      chunks.push(trackIds.slice(i, i + 100));
    }

    for (const chunk of chunks) {
      await spotify.addTracksToPlaylist(playlistId, chunk.map(id => `spotify:track:${id}`));
    }

    return NextResponse.json({
      success: true,
      tracksAdded: trackIds.length,
    });
  } catch (error: any) {
    console.error('Error adding tracks to playlist:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to add tracks' },
      { status: 500 }
    );
  }
}

