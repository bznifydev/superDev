/**
 * GET /api/admin/organizations
 * Fetch all organizations with their status, plan, and user counts
 */

import { getSession } from '@auth0/nextjs-auth0';
import { PrismaClient } from '@prisma/client';
import { NextRequest, NextResponse } from 'next/server';

const prisma = new PrismaClient();

const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || '').split(',').filter(Boolean);

async function isAdmin(email: string): Promise<boolean> {
  return ADMIN_EMAILS.includes(email);
}

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!(await isAdmin(session.user.email))) {
      return NextResponse.json(
        { error: 'Forbidden: Admin access required' },
        { status: 403 }
      );
    }

    // Fetch organizations with user counts and evaluation counts
    const organizations = await prisma.organization.findMany({
      include: {
        _count: {
          select: { users: true, evaluations: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    const formatted = organizations.map(org => ({
      id: org.id,
      name: org.name,
      auth0Id: org.auth0Id,
      plan: org.plan,
      status: org.status,
      region: org.region,
      userCount: org._count.users,
      evaluationCount: org._count.evaluations,
      createdAt: org.createdAt,
      updatedAt: org.updatedAt
    }));

    return NextResponse.json(formatted);
  } catch (error) {
    console.error('Error in GET /api/admin/organizations:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

/**
 * PATCH /api/admin/organizations/:id
 * Update organization status or plan
 */
export async function PATCH(request: NextRequest) {
  try {
    const session = await getSession();
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!(await isAdmin(session.user.email))) {
      return NextResponse.json(
        { error: 'Forbidden: Admin access required' },
        { status: 403 }
      );
    }

    const url = new URL(request.url);
    const orgId = url.pathname.split('/').pop();
    const body = await request.json();

    const updated = await prisma.organization.update({
      where: { id: orgId },
      data: {
        ...(body.status && { status: body.status }),
        ...(body.plan && { plan: body.plan })
      }
    });

    // Log activity
    await prisma.activityLog.create({
      data: {
        organizationId: orgId,
        action: 'org_updated',
        description: `Organization updated: status=${body.status || 'unchanged'}, plan=${body.plan || 'unchanged'}`,
        metadata: JSON.stringify(body)
      }
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Error in PATCH /api/admin/organizations:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
