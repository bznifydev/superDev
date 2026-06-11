/**
 * GET /api/admin/dashboard
 * Returns KPIs and overview data for the SaaS admin dashboard
 * Only accessible by platform owner/admin
 */

import { getSession } from '@auth0/nextjs-auth0';
import { PrismaClient } from '@prisma/client';
import { NextRequest, NextResponse } from 'next/server';

const prisma = new PrismaClient();

// List of admin email addresses with platform access
const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || '').split(',').filter(Boolean);

async function isAdmin(email: string): Promise<boolean> {
  return ADMIN_EMAILS.includes(email);
}

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Check if user is platform admin
    const isUserAdmin = await isAdmin(session.user.email);
    if (!isUserAdmin) {
      return NextResponse.json(
        { error: 'Forbidden: Admin access required' },
        { status: 403 }
      );
    }

    // Fetch KPIs
    const totalOrganizations = await prisma.organization.count();
    const activeOrganizations = await prisma.organization.count({
      where: { status: 'active' }
    });
    const totalUsers = await prisma.user.count();
    const totalEvaluations = await prisma.evaluation.count();
    
    // Evaluations this month
    const thisMonth = new Date();
    thisMonth.setDate(1);
    const evaluationsThisMonth = await prisma.evaluation.count({
      where: { createdAt: { gte: thisMonth } }
    });

    // Recent evaluations
    const recentEvaluations = await prisma.evaluation.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: {
        id: true,
        organizationId: true,
        ideaDescription: true,
        overallScore: true,
        overallLabel: true,
        createdAt: true,
        organization: {
          select: { name: true }
        }
      }
    });

    // Organizations by plan
    const orgsByPlan = await prisma.organization.groupBy({
      by: ['plan'],
      _count: true
    });

    // Activity feed
    const activityFeed = await prisma.activityLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 20,
      include: {
        user: { select: { email: true } }
      }
    });

    return NextResponse.json({
      kpis: {
        totalOrganizations,
        activeOrganizations,
        totalUsers,
        totalEvaluations,
        evaluationsThisMonth
      },
      recentEvaluations,
      orgsByPlan,
      activityFeed
    });
  } catch (error) {
    console.error('Error in GET /api/admin/dashboard:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
