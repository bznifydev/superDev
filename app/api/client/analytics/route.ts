/**
 * GET /api/client/analytics
 * Returns analytics data for the client dashboard
 * Includes evaluation trends, scoring distribution, and regional breakdown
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

    // Get user's organization
    const dbUser = await prisma.user.findUnique({
      where: { auth0Id: session.user.sub },
      include: { organization: true }
    });

    if (!dbUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Fetch evaluations for this organization
    const evaluations = await prisma.evaluation.findMany({
      where: { organizationId: dbUser.organizationId },
      orderBy: { createdAt: 'asc' }
    });

    // Calculate trends (by week)
    const trends = evaluations.reduce((acc: Record<string, number>, eval_) => {
      const week = new Date(eval_.createdAt).toISOString().split('T')[0];
      acc[week] = (acc[week] || 0) + 1;
      return acc;
    }, {});

    const trendData = Object.entries(trends).map(([date, count]) => ({
      date,
      evaluations: count,
      averageScore: evaluations
        .filter(e => e.createdAt.toISOString().startsWith(date))
        .reduce((sum, e) => sum + e.overallScore, 0) / 
        evaluations.filter(e => e.createdAt.toISOString().startsWith(date)).length
    }));

    // Score distribution (for pie chart)
    const scoreRanges = {
      'Very Strong (85-100)': 0,
      'Strong (70-84)': 0,
      'Medium (50-69)': 0,
      'Weak (<50)': 0
    };

    evaluations.forEach(e => {
      if (e.overallScore >= 85) scoreRanges['Very Strong (85-100)']++;
      else if (e.overallScore >= 70) scoreRanges['Strong (70-84)']++;
      else if (e.overallScore >= 50) scoreRanges['Medium (50-69)']++;
      else scoreRanges['Weak (<50)']++;
    });

    // Dimension breakdown (radar chart)
    const avgByDimension = {
      marketValidation: evaluations.reduce((sum, e) => sum + e.scoreMarketValidation, 0) / evaluations.length || 0,
      customerAcceptance: evaluations.reduce((sum, e) => sum + e.scoreCustomerAcceptance, 0) / evaluations.length || 0,
      serviceStrength: evaluations.reduce((sum, e) => sum + e.scoreServiceStrength, 0) / evaluations.length || 0,
      demandViability: evaluations.reduce((sum, e) => sum + e.scoreDemandViability, 0) / evaluations.length || 0,
      regulatoryFit: evaluations.reduce((sum, e) => sum + e.scoreRegulatoryFit, 0) / evaluations.length || 0,
      operationalHealth: evaluations.reduce((sum, e) => sum + e.scoreOperationalHealth, 0) / evaluations.length || 0
    };

    // Regional breakdown
    const byRegion = evaluations.reduce((acc: Record<string, number>, e) => {
      acc[e.targetRegion] = (acc[e.targetRegion] || 0) + 1;
      return acc;
    }, {});

    return NextResponse.json({
      totalEvaluations: evaluations.length,
      trendData,
      scoreDistribution: scoreRanges,
      dimensionAverages: avgByDimension,
      regionalBreakdown: byRegion
    });
  } catch (error) {
    console.error('Error in GET /api/client/analytics:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
