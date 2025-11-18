import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';

/**
 * GET /api/saved-mixes
 * Fetches all saved mixes for the current user
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: {
        savedMixes: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      mixes: user.savedMixes,
    });
  } catch (error: any) {
    console.error('Error fetching saved mixes:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch saved mixes' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/saved-mixes
 * Creates a new saved mix
 * Body: { name, trackIds }
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { name, trackIds } = body;

    if (!name || !Array.isArray(trackIds)) {
      return NextResponse.json(
        { error: 'Name and trackIds array are required' },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    const savedMix = await prisma.savedMix.create({
      data: {
        userId: user.id,
        name,
        trackIds,
      },
    });

    return NextResponse.json({
      mix: savedMix,
    });
  } catch (error: any) {
    console.error('Error creating saved mix:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create saved mix' },
      { status: 500 }
    );
  }
}

