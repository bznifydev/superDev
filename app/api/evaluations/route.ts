/**
 * POST /api/evaluations
 * Accepts a user's SaaS idea and returns comprehensive evaluation
 * Requires Auth0 authentication
 */

import { getSession } from '@auth0/nextjs-auth0';
import { PrismaClient } from '@prisma/client';
import { evaluateIdea } from '@/lib/evaluationEngine';
import { NextRequest, NextResponse } from 'next/server';

const prisma = new PrismaClient();

interface EvaluationRequest {
  ideaDescription: string;
  targetCustomers: string;
  targetRegion: 'US' | 'EU' | 'Both';
  businessModel: string;
  currentStage: 'idea_only' | 'prototype' | 'mvp_users' | 'live_paying';
  existingResults?: string;
}

export async function POST(request: NextRequest) {
  try {
    // Get authenticated session
    const session = await getSession();
    
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized: Please log in to submit an evaluation' },
        { status: 401 }
      );
    }

    // Get user and organization from Auth0 session
    const { user } = session;
    const auth0Id = user.sub;
    const email = user.email;

    // Parse request body
    const body = await request.json() as EvaluationRequest;
    
    // Validate required fields
    if (
      !body.ideaDescription ||
      !body.targetCustomers ||
      !body.targetRegion ||
      !body.businessModel ||
      !body.currentStage
    ) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Fetch or create user
    let dbUser = await prisma.user.findUnique({
      where: { auth0Id }
    });

    if (!dbUser) {
      // For new users, we need an organization (from Auth0 org context)
      // If not provided, create a default organization
      const orgId = user.org_id || `org_${auth0Id}`;
      
      let organization = await prisma.organization.findUnique({
        where: { auth0Id: orgId }
      });

      if (!organization) {
        organization = await prisma.organization.create({
          data: {
            auth0Id: orgId,
            name: user.name || email.split('@')[0],
            region: body.targetRegion,
            plan: 'free'
          }
        });
      }

      dbUser = await prisma.user.create({
        data: {
          auth0Id,
          email,
          organizationId: organization.id,
          role: 'owner' // First user in org is owner
        }
      });
    }

    // Run evaluation engine
    const evaluation = evaluateIdea({
      ideaDescription: body.ideaDescription,
      targetCustomers: body.targetCustomers,
      targetRegion: body.targetRegion,
      businessModel: body.businessModel,
      currentStage: body.currentStage,
      existingResults: body.existingResults
    });

    // Save evaluation to database
    const savedEvaluation = await prisma.evaluation.create({
      data: {
        organizationId: dbUser.organizationId,
        ideaDescription: body.ideaDescription,
        targetCustomers: body.targetCustomers,
        targetRegion: body.targetRegion,
        businessModel: body.businessModel,
        currentStage: body.currentStage,
        existingResults: body.existingResults,
        
        // Scores and labels
        scoreMarketValidation: evaluation.market_validation.score,
        labelMarketValidation: evaluation.market_validation.label,
        commentMarketValidation: evaluation.market_validation.comment,
        
        scoreCustomerAcceptance: evaluation.customer_acceptance.score,
        labelCustomerAcceptance: evaluation.customer_acceptance.label,
        commentCustomerAcceptance: evaluation.customer_acceptance.comment,
        
        scoreServiceStrength: evaluation.service_strength.score,
        labelServiceStrength: evaluation.service_strength.label,
        commentServiceStrength: evaluation.service_strength.comment,
        
        scoreDemandViability: evaluation.demand_viability.score,
        labelDemandViability: evaluation.demand_viability.label,
        commentDemandViability: evaluation.demand_viability.comment,
        
        scoreRegulatoryFit: evaluation.regulatory_fit.score,
        labelRegulatoryFit: evaluation.regulatory_fit.label,
        commentRegulatoryFit: evaluation.regulatory_fit.comment,
        
        scoreOperationalHealth: evaluation.operational_health.score,
        labelOperationalHealth: evaluation.operational_health.label,
        commentOperationalHealth: evaluation.operational_health.comment,
        
        // Overall
        overallScore: evaluation.overall.score,
        overallLabel: evaluation.overall.label,
        verdictComment: evaluation.overall.verdict_comment,
        
        // Analysis
        mainStrengths: JSON.stringify(evaluation.main_strengths),
        mainRisks: JSON.stringify(evaluation.main_risks),
        recommendedNextSteps: JSON.stringify(evaluation.recommended_next_steps),
        
        // UI/Design specs
        landingPageStructure: JSON.stringify(evaluation.landing_page_structure),
        uiCopy: JSON.stringify(evaluation.ui_copy),
        designNotes: JSON.stringify(evaluation.design_notes),
        
        // Dashboard specs
        adminDashboardStructure: JSON.stringify(evaluation.admin_dashboard_structure),
        clientDashboardStructure: JSON.stringify(evaluation.client_dashboard_structure),
        authNotes: JSON.stringify(evaluation.auth_notes)
      }
    });

    // Log activity
    await prisma.activityLog.create({
      data: {
        organizationId: dbUser.organizationId,
        userId: dbUser.id,
        action: 'evaluation_created',
        description: `Evaluation created for idea: ${body.ideaDescription.substring(0, 50)}...`,
        metadata: JSON.stringify({ evaluationId: savedEvaluation.id })
      }
    });

    // Return evaluation result
    return NextResponse.json(evaluation);
  } catch (error) {
    console.error('Error in POST /api/evaluations:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

/**
 * GET /api/evaluations
 * Fetch all evaluations for the authenticated user's organization
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { user } = session;
    const auth0Id = user.sub;

    // Find user and organization
    const dbUser = await prisma.user.findUnique({
      where: { auth0Id },
      include: { organization: true }
    });

    if (!dbUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Fetch evaluations for this organization
    const evaluations = await prisma.evaluation.findMany({
      where: { organizationId: dbUser.organizationId },
      orderBy: { createdAt: 'desc' },
      take: 50 // Limit to last 50
    });

    // Parse JSON fields before returning
    const parsed = evaluations.map(e => ({
      ...e,
      mainStrengths: JSON.parse(e.mainStrengths),
      mainRisks: JSON.parse(e.mainRisks),
      recommendedNextSteps: JSON.parse(e.recommendedNextSteps),
      landingPageStructure: JSON.parse(e.landingPageStructure),
      uiCopy: JSON.parse(e.uiCopy),
      designNotes: JSON.parse(e.designNotes),
      adminDashboardStructure: JSON.parse(e.adminDashboardStructure),
      clientDashboardStructure: JSON.parse(e.clientDashboardStructure),
      authNotes: JSON.parse(e.authNotes)
    }));

    return NextResponse.json(parsed);
  } catch (error) {
    console.error('Error in GET /api/evaluations:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
