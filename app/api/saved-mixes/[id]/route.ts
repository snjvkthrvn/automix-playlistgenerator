import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';

/**
 * GET /api/saved-mixes/[id]
 * Fetches a specific saved mix
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    const mix = await prisma.savedMix.findFirst({
      where: {
        id: params.id,
        userId: user.id,
      },
    });

    if (!mix) {
      return NextResponse.json(
        { error: 'Mix not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ mix });
  } catch (error: any) {
    console.error('Error fetching saved mix:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch saved mix' },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/saved-mixes/[id]
 * Updates a saved mix
 * Body: { name?, trackIds? }
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    const mix = await prisma.savedMix.findFirst({
      where: {
        id: params.id,
        userId: user.id,
      },
    });

    if (!mix) {
      return NextResponse.json(
        { error: 'Mix not found' },
        { status: 404 }
      );
    }

    const body = await request.json();
    const { name, trackIds } = body;

    const updatedMix = await prisma.savedMix.update({
      where: { id: params.id },
      data: {
        ...(name && { name }),
        ...(trackIds && { trackIds }),
      },
    });

    return NextResponse.json({ mix: updatedMix });
  } catch (error: any) {
    console.error('Error updating saved mix:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update saved mix' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/saved-mixes/[id]
 * Deletes a saved mix
 */
export async function DELETE(
  request: NextRequest,
  { params }: { id: string }
) {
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
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    const mix = await prisma.savedMix.findFirst({
      where: {
        id: params.id,
        userId: user.id,
      },
    });

    if (!mix) {
      return NextResponse.json(
        { error: 'Mix not found' },
        { status: 404 }
      );
    }

    await prisma.savedMix.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error deleting saved mix:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to delete saved mix' },
      { status: 500 }
    );
  }
}

