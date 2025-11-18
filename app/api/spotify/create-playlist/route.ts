import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { getSpotifyClient } from '@/lib/spotify';

/**
 * POST /api/spotify/create-playlist
 * Creates a new playlist in the user's Spotify account
 * Body: { name, description, public, trackIds }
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
    const { name, description, public: isPublic = false, trackIds } = body;

    if (!name || !Array.isArray(trackIds)) {
      return NextResponse.json(
        { error: 'Name and trackIds array are required' },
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

    // Get user ID
    const user = await spotify.getMe();
    const userId = user.body.id;

    // Create playlist
    const playlist = await spotify.createPlaylist(userId, {
      name,
      description: description || `Created with MixPilot - ${new Date().toLocaleDateString()}`,
      public: isPublic,
    });

    // Add tracks to playlist (Spotify allows max 100 tracks per request)
    const playlistId = playlist.body.id;
    const chunks = [];
    for (let i = 0; i < trackIds.length; i += 100) {
      chunks.push(trackIds.slice(i, i + 100));
    }

    for (const chunk of chunks) {
      await spotify.addTracksToPlaylist(playlistId, chunk.map(id => `spotify:track:${id}`));
    }

    return NextResponse.json({
      playlist: {
        id: playlist.body.id,
        name: playlist.body.name,
        description: playlist.body.description,
        external_urls: playlist.body.external_urls,
        tracks: {
          total: trackIds.length,
        },
      },
    });
  } catch (error: any) {
    console.error('Error creating playlist:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create playlist' },
      { status: 500 }
    );
  }
}

