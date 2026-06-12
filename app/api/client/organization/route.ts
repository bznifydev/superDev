/**
 * GET /api/client/organization
 * Fetch organization details, users, and subscription info for the client
 */

import { getSession } from '@auth0/nextjs-auth0';
import { PrismaClient } from '@prisma/client';
import { NextRequest, NextResponse } from 'next/server';

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user and organization
    const dbUser = await prisma.user.findUnique({
      where: { auth0Id: session.user.sub },
      include: {
        organization: {
          include: {
            users: { select: { id: true, email: true, role: true, createdAt: true } }
          }
        }
      }
    });

    if (!dbUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({
      organization: {
        id: dbUser.organization.id,
        name: dbUser.organization.name,
        region: dbUser.organization.region,
        plan: dbUser.organization.plan,
        status: dbUser.organization.status,
        users: dbUser.organization.users,
        createdAt: dbUser.organization.createdAt
      },
      currentUser: {
        email: session.user.email,
        role: dbUser.role
      }
    });
  } catch (error) {
    console.error('Error in GET /api/client/organization:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

/**
 * PATCH /api/client/organization
 * Update organization details (name, region) - owner/admin only
 */
export async function PATCH(request: NextRequest) {
  try {
    const session = await getSession();
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const dbUser = await prisma.user.findUnique({
      where: { auth0Id: session.user.sub }
    });

    if (!dbUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Only owner/admin can update
    if (dbUser.role === 'member') {
      return NextResponse.json(
        { error: 'Forbidden: Owner/Admin access required' },
        { status: 403 }
      );
    }

    const body = await request.json();

    const updated = await prisma.organization.update({
      where: { id: dbUser.organizationId },
      data: {
        ...(body.name && { name: body.name }),
        ...(body.region && { region: body.region })
      }
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Error in PATCH /api/client/organization:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
