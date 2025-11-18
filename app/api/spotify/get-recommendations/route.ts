import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { getSpotifyClient, enrichTracksWithAudioFeatures } from '@/lib/spotify';

/**
 * GET /api/spotify/get-recommendations
 * Gets track recommendations based on seed tracks/artists
 * Query params: seed_tracks, seed_artists, limit, target_energy, target_danceability, etc.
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
    const seedTracks = searchParams.get('seed_tracks')?.split(',').filter(Boolean) || [];
    const seedArtists = searchParams.get('seed_artists')?.split(',').filter(Boolean) || [];
    const limit = parseInt(searchParams.get('limit') || '20', 10);

    // Audio feature targets (optional)
    const targetEnergy = searchParams.get('target_energy');
    const targetDanceability = searchParams.get('target_danceability');
    const minTempo = searchParams.get('min_tempo');
    const maxTempo = searchParams.get('max_tempo');

    if (seedTracks.length === 0 && seedArtists.length === 0) {
      return NextResponse.json(
        { error: 'At least one seed_track or seed_artist is required' },
        { status: 400 }
      );
    }

    if (seedTracks.length + seedArtists.length > 5) {
      return NextResponse.json(
        { error: 'Total seeds cannot exceed 5' },
        { status: 400 }
      );
    }

    const spotify = getSpotifyClient(session.accessToken as string);

    const options: any = {
      limit: Math.min(Math.max(limit, 1), 100),
    };

    if (seedTracks.length > 0) {
      options.seed_tracks = seedTracks;
    }
    if (seedArtists.length > 0) {
      options.seed_artists = seedArtists;
    }
    if (targetEnergy) {
      options.target_energy = parseFloat(targetEnergy);
    }
    if (targetDanceability) {
      options.target_danceability = parseFloat(targetDanceability);
    }
    if (minTempo) {
      options.min_tempo = parseFloat(minTempo);
    }
    if (maxTempo) {
      options.max_tempo = parseFloat(maxTempo);
    }

    const response = await spotify.getRecommendations(options);

    // Enrich tracks with audio features for mix scoring
    let tracks = response.body.tracks || [];
    if (tracks.length > 0) {
      tracks = await enrichTracksWithAudioFeatures(tracks as any, spotify);
    }

    return NextResponse.json({
      tracks,
      seeds: response.body.seeds,
    });
  } catch (error: any) {
    console.error('Error fetching recommendations:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch recommendations' },
      { status: 500 }
    );
  }
}

