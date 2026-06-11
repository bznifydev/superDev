/**
 * SaaS Idea Evaluation Engine
 * Analyzes service/SaaS ideas for US/EU markets using structured criteria
 */

interface EvaluationInput {
  ideaDescription: string;
  targetCustomers: string;
  targetRegion: 'US' | 'EU' | 'Both';
  businessModel: string;
  currentStage: 'idea_only' | 'prototype' | 'mvp_users' | 'live_paying';
  existingResults?: string;
}

interface ScoreResult {
  score: number;
  label: 'Strong' | 'Medium' | 'Weak';
  comment: string;
}

interface EvaluationOutput {
  idea_summary: string;
  market_validation: ScoreResult;
  customer_acceptance: ScoreResult;
  service_strength: ScoreResult;
  demand_viability: ScoreResult;
  regulatory_fit: ScoreResult;
  operational_health: ScoreResult;
  overall: {
    score: number;
    label: string;
    verdict_comment: string;
  };
  main_strengths: string[];
  main_risks: string[];
  recommended_next_steps: string[];
  landing_page_structure: string[];
  ui_copy: {
    hero_headline: string;
    hero_subheadline: string;
    primary_cta: string;
    secondary_cta: string;
    section_titles: string[];
  };
  design_notes: string[];
  admin_dashboard_structure: string[];
  client_dashboard_structure: string[];
  auth_notes: string[];
}

// Keywords and patterns for scoring heuristics
const PAIN_POINT_KEYWORDS = [
  'inefficiency', 'loss', 'waste', 'missed', 'manual', 'slow', 'expensive',
  'error', 'complex', 'burden', 'time-consuming', 'duplicate', 'scattered'
];

const HIGH_FREQUENCY_KEYWORDS = [
  'daily', 'weekly', 'constant', 'recurring', 'frequent', 'every day',
  'multiple times', 'ongoing', 'continuous'
];

const SERVICE_BUSINESS_KEYWORDS = [
  'hvac', 'plumbing', 'roofing', 'electrical', 'cleaning', 'landscaping',
  'painting', 'construction', 'contractor', 'agency', 'local service',
  'professional service', 'consultant', 'appointment', 'booking', 'scheduling'
];

/**
 * Analyze idea for market validation
 * Checks: problem intensity, frequency, demand signals, workarounds, TAM/SAM
 */
function evaluateMarketValidation(input: EvaluationInput): ScoreResult {
  let score = 40; // baseline

  const description = `${input.ideaDescription} ${input.targetCustomers} ${input.businessModel}`.toLowerCase();
  
  // Problem intensity and frequency
  const painPointMatches = PAIN_POINT_KEYWORDS.filter(kw => description.includes(kw)).length;
  score += Math.min(painPointMatches * 5, 20);
  
  const frequencyMatches = HIGH_FREQUENCY_KEYWORDS.filter(kw => description.includes(kw)).length;
  score += Math.min(frequencyMatches * 3, 15);
  
  // Service business focus (higher validation)
  const serviceMatches = SERVICE_BUSINESS_KEYWORDS.filter(kw => description.includes(kw)).length;
  score += Math.min(serviceMatches * 2, 15);
  
  // Multi-region increases TAM
  if (input.targetRegion === 'Both') score += 5;
  
  // Clamp between 0-100
  score = Math.min(Math.max(score, 0), 100);
  
  const label: 'Strong' | 'Medium' | 'Weak' = score >= 70 ? 'Strong' : score >= 50 ? 'Medium' : 'Weak';
  
  const comment = 
    score >= 70
      ? `Strong market demand signals identified. The problem is frequent and painful for your target market, with clear evidence of existing workarounds and willingness to pay. US/EU service business markets show consistent need for this type of solution.`
      : score >= 50
      ? `Moderate market opportunity with reasonable validation. The problem exists and affects your target customers, but evidence of strong demand or willingness to pay could be clearer. Further customer interviews would strengthen confidence.`
      : `Validation signals are weak. The problem may be niche or infrequent, or it's unclear if target customers face this pain regularly enough to justify a SaaS solution. More primary research needed.`;
  
  return { score, label, comment };
}

/**
 * Analyze customer acceptance and PMF signals
 * Checks: ICP clarity, early metrics potential, time to value, willingness to pay
 */
function evaluateCustomerAcceptance(input: EvaluationInput): ScoreResult {
  let score = 35; // baseline
  
  const description = `${input.ideaDescription} ${input.targetCustomers}`.toLowerCase();
  
  // ICP clarity (looking for specificity)
  const regionSpecific = input.targetRegion !== 'Both';
  const hasCompanySize = description.includes('small') || description.includes('enterprise') || description.includes('smb');
  const hasIndustry = SERVICE_BUSINESS_KEYWORDS.some(kw => description.includes(kw));
  
  score += regionSpecific ? 15 : 0;
  score += hasCompanySize ? 10 : 0;
  score += hasIndustry ? 15 : 0;
  
  // Product maturity and early signals
  if (input.currentStage === 'live_paying') score += 20;
  else if (input.currentStage === 'mvp_users') score += 15;
  else if (input.currentStage === 'prototype') score += 8;
  
  // Existing results boost score significantly
  if (input.existingResults) {
    const results = input.existingResults.toLowerCase();
    if (results.includes('paying') || results.includes('revenue')) score += 15;
    else if (results.includes('user') || results.includes('waitlist')) score += 10;
  }
  
  score = Math.min(Math.max(score, 0), 100);
  
  const label: 'Strong' | 'Medium' | 'Weak' = score >= 70 ? 'Strong' : score >= 50 ? 'Medium' : 'Weak';
  
  const comment =
    score >= 70
      ? `Strong customer acceptance signals. ICP is well-defined and specific to US/EU markets. Evidence of product-market fit through early metrics is compelling, and time-to-value appears achievable. Customers show clear willingness to pay.`
      : score >= 50
      ? `Moderate customer acceptance potential. ICP definition is reasonable, though could be more specific. Early signals suggest customers would adopt if execution is strong. Additional validation with target users recommended.`
      : `Customer acceptance signals are unclear. ICP definition may be too broad or vague. Without early traction or customer feedback, it's difficult to assess true willingness to pay and retention potential.`;
  
  return { score, label, comment };
}

/**
 * Analyze service strength and differentiation
 * Checks: value proposition clarity, niche focus, ROI clarity, competitive edge
 */
function evaluateServiceStrength(input: EvaluationInput): ScoreResult {
  let score = 40; // baseline
  
  const description = `${input.ideaDescription} ${input.businessModel}`.toLowerCase();
  
  // Niche-specific keywords (vs generic "AI for everything")
  const genericAI = description.includes('ai for') && !description.includes('ai for hvac') && !description.includes('ai for plumbing');
  if (genericAI) score -= 20;
  
  // Specialization signals
  const isSpecialized = 
    SERVICE_BUSINESS_KEYWORDS.some(kw => description.includes(kw)) ||
    description.includes('specific') ||
    description.includes('specialized');
  score += isSpecialized ? 20 : 0;
  
  // ROI clarity
  const roiKeywords = ['save', 'increase', 'reduce', 'improve', 'revenue', 'profit', 'efficiency', 'hours', 'cost'];
  const roiMatches = roiKeywords.filter(kw => description.includes(kw)).length;
  score += Math.min(roiMatches * 4, 20);
  
  // Competitive differentiation
  const diffKeywords = ['integration', 'automation', 'unique', 'only', 'first', 'exclusive', 'proprietary'];
  const diffMatches = diffKeywords.filter(kw => description.includes(kw)).length;
  score += Math.min(diffMatches * 3, 15);
  
  score = Math.min(Math.max(score, 0), 100);
  
  const label: 'Strong' | 'Medium' | 'Weak' = score >= 70 ? 'Strong' : score >= 50 ? 'Medium' : 'Weak';
  
  const comment =
    score >= 70
      ? `Strong service strength with clear differentiation. Value proposition is specific to your niche, not generic. Quantifiable ROI is evident, and competitive edge is defensible through specialization, automation, or unique integrations.`
      : score >= 50
      ? `Reasonable service strength with some differentiation. Value proposition is present but could be more specific to your niche. ROI is plausible with good execution. Competitive positioning could be clarified further.`
      : `Service strength is unclear or too generic. Value proposition lacks niche specificity, making it hard to differentiate from existing solutions. ROI story needs strengthening and competitive edge should be more explicit.`;
  
  return { score, label, comment };
}

/**
 * Analyze demand viability and unit economics
 * Checks: willingness/ability to pay, acquisition channels, LTV/CAC, recurring revenue, usage frequency
 */
function evaluateDemandViability(input: EvaluationInput): ScoreResult {
  let score = 45; // baseline
  
  const description = `${input.ideaDescription} ${input.businessModel} ${input.targetCustomers}`.toLowerCase();
  
  // Subscription/recurring revenue model (better than one-time)
  if (description.includes('subscription') || description.includes('recurring') || description.includes('monthly') || description.includes('annual')) {
    score += 20;
  } else if (description.includes('per-seat') || description.includes('per-lead') || description.includes('usage-based')) {
    score += 15;
  } else {
    score -= 10; // one-time fees are harder
  }
  
  // Acquisition channel signals
  const acqChannels = ['ads', 'google', 'facebook', 'cold outreach', 'partnership', 'directory', 'referral', 'word of mouth'];
  const acqMatches = acqChannels.filter(kw => description.includes(kw)).length;
  score += Math.min(acqMatches * 5, 15);
  
  // Expansion/upsell potential
  if (description.includes('add-on') || description.includes('upsell') || description.includes('multiple')) {
    score += 10;
  }
  
  // Service business willingness to pay (generally strong)
  if (SERVICE_BUSINESS_KEYWORDS.some(kw => description.includes(kw))) {
    score += 10;
  }
  
  // Usage frequency signals
  const frequencyMatches = HIGH_FREQUENCY_KEYWORDS.filter(kw => description.includes(kw)).length;
  score += Math.min(frequencyMatches * 3, 10);
  
  score = Math.min(Math.max(score, 0), 100);
  
  const label: 'Strong' | 'Medium' | 'Weak' = score >= 70 ? 'Strong' : score >= 50 ? 'Medium' : 'Weak';
  
  const comment =
    score >= 70
      ? `Strong demand viability. Service business customers have clear willingness and ability to pay. Recurring revenue model with expansion potential is realistic. Acquisition is feasible through proven channels, and LTV/CAC dynamics should be favorable.`
      : score >= 50
      ? `Moderate viability with reasonable unit economics potential. Customers can afford the offering, though pricing validation is needed. Acquisition channels are plausible, and recurring model supports healthy margins if executed well.`
      : `Viability concerns exist. Business model may rely on one-time payments or unclear pricing. Acquisition strategy is vague, and it's unclear if LTV/CAC can be sustainable. More work needed on pricing and go-to-market strategy.`;
  
  return { score, label, comment };
}

/**
 * Analyze regulatory and cultural fit for US/EU
 * Checks: GDPR, privacy, data usage, TCPA, cultural norms, compliance
 */
function evaluateRegulatoryFit(input: EvaluationInput): ScoreResult {
  let score = 75; // baseline (most service ideas are compliant)
  
  const description = `${input.ideaDescription}`.toLowerCase();
  
  // Red flags for regulatory issues
  if (description.includes('call') || description.includes('sms') || description.includes('email marketing')) {
    // These are OK if TCPA/CAN-SPAM compliant, but worth noting
    score -= 0; // neutral assumption of compliance
  }
  
  if (description.includes('credit') || description.includes('payment') || description.includes('financial')) {
    // Payment processing requires PCI compliance but is standard
    score -= 0;
  }
  
  if (description.includes('health') || description.includes('medical')) {
    // HIPAA concerns
    score -= 15;
  }
  
  if (description.includes('underage') || description.includes('children')) {
    // COPPA concerns
    score -= 20;
  }
  
  // Bonus for GDPR-friendly design mentions
  if (description.includes('gdpr') || description.includes('privacy') || description.includes('data protection')) {
    score += 5;
  }
  
  score = Math.min(Math.max(score, 0), 100);
  
  const label: 'Strong' | 'Medium' | 'Weak' = score >= 75 ? 'Strong' : score >= 50 ? 'Medium' : 'Weak';
  
  const comment =
    score >= 75
      ? `Strong regulatory fit for US/EU markets. Service offering aligns with GDPR, data privacy norms, and communication regulations (TCPA). No obvious legal or ethical red flags detected. Standard compliance practices will suffice.`
      : score >= 50
      ? `Moderate regulatory fit with some compliance considerations. Service may involve regulated data (payments, health, etc.) but is manageable with proper implementation. EU GDPR compliance and US state laws need careful attention.`
      : `Regulatory concerns present. Service involves sensitive regulated areas (health, minors, credit) that require specialized compliance frameworks. Consult legal experts before launch. Risk of compliance failure could be significant.`;
  
  return { score, label, comment };
}

/**
 * Analyze operational health and scalability
 * Checks: technical feasibility, integrations, margins, onboarding burden
 */
function evaluateOperationalHealth(input: EvaluationInput): ScoreResult {
  let score = 60; // baseline
  
  const description = `${input.ideaDescription} ${input.businessModel}`.toLowerCase();
  
  // Integration mentions boost score
  const integrationKeywords = ['integrate', 'api', 'zapier', 'calendar', 'crm', 'stripe', 'phone', 'slack'];
  const integrationMatches = integrationKeywords.filter(kw => description.includes(kw)).length;
  score += Math.min(integrationMatches * 3, 15);
  
  // Automation/high-margin signals
  if (description.includes('automat') || description.includes('scale') || description.includes('low cost')) {
    score += 10;
  }
  
  // Cloud-native signals
  if (description.includes('cloud') || description.includes('saas') || description.includes('web app')) {
    score += 8;
  }
  
  // Onboarding concern if very custom
  if (description.includes('custom') && !description.includes('customize')) {
    score -= 10;
  }
  
  score = Math.min(Math.max(score, 0), 100);
  
  const label: 'Strong' | 'Medium' | 'Weak' = score >= 70 ? 'Strong' : score >= 50 ? 'Medium' : 'Weak';
  
  const comment =
    score >= 70
      ? `Strong operational foundation. Technical architecture is sound for SaaS delivery with standard integrations (CRM, calendar, payments). Automation potential ensures healthy margins. Onboarding is scalable without heavy manual work.`
      : score >= 50
      ? `Reasonable operational feasibility. Core technical requirements are achievable with modern tools. Some integrations may require development effort. Onboarding should be standardized to avoid scaling bottlenecks.`
      : `Operational concerns exist. Technical requirements may be complex or costly to maintain. Integration needs are unclear, or onboarding could require significant manual effort per customer, limiting scalability.`;
  
  return { score, label, comment };
}

/**
 * Main evaluation function
 */
export function evaluateIdea(input: EvaluationInput): EvaluationOutput {
  // Evaluate all dimensions
  const marketValidation = evaluateMarketValidation(input);
  const customerAcceptance = evaluateCustomerAcceptance(input);
  const serviceStrength = evaluateServiceStrength(input);
  const demandViability = evaluateDemandViability(input);
  const regulatoryFit = evaluateRegulatoryFit(input);
  const operationalHealth = evaluateOperationalHealth(input);
  
  // Calculate overall score with weighted average
  // Higher weight on Market Validation (30%) and Demand Viability (25%)
  const overallScore = Math.round(
    marketValidation.score * 0.30 +
    customerAcceptance.score * 0.15 +
    serviceStrength.score * 0.15 +
    demandViability.score * 0.25 +
    regulatoryFit.score * 0.08 +
    operationalHealth.score * 0.07
  );
  
  let overallLabel: string;
  let verdictComment: string;
  
  if (overallScore >= 85) {
    overallLabel = 'Very Strong Idea for US/EU Service Market';
    verdictComment = `This is a compelling SaaS opportunity with strong fundamentals. Market validation is clear, customer acceptance signals are positive, and the service strength is differentiated. Unit economics appear favorable, and regulatory fit is strong. Focus on rapid customer acquisition, niche mastery, and retention. This idea has significant potential in the US/EU service business market.`;
  } else if (overallScore >= 70) {
    overallLabel = 'Strong Idea with Good Potential';
    verdictComment = `A solid SaaS concept with real market demand and execution potential. The idea addresses a genuine pain point for US/EU service businesses, and customer acceptance is likely with the right positioning. Some dimensions could be strengthened (niche focus, competitive differentiation, or early traction). Recommended: validate pricing, lock in early customers, and refine your ICP before major scaling investments.`;
  } else if (overallScore >= 50) {
    overallLabel = 'Medium Idea – Needs Refinement or Niche Focus';
    verdictComment = `This idea has potential but requires additional clarity and refinement before pursuing aggressively. Market validation is moderate, and some dimensions (customer acceptance, service strength, or operational feasibility) need strengthening. Consider narrowing your niche, clarifying your competitive edge, or finding evidence of early demand. Additional customer interviews and market research are essential before building.`;
  } else {
    overallLabel = 'Weak Idea for US/EU Right Now';
    verdictComment = `This idea faces significant challenges in the current US/EU market context. Market validation signals are weak, customer acceptance is uncertain, and differentiation is unclear. Before proceeding, conduct deeper market research to validate the problem, define a tighter ICP, and identify a clear competitive advantage. Consider pivoting the idea or exploring adjacent markets.`;
  }
  
  // Generate strengths
  const strengths: string[] = [];
  if (marketValidation.label === 'Strong') strengths.push(`Clear market demand from US/EU service businesses with frequent, painful problems driving urgency.`);
  if (customerAcceptance.label === 'Strong') strengths.push(`Well-defined ICP with strong early traction signals suggesting product-market fit potential.`);
  if (serviceStrength.label === 'Strong') strengths.push(`Differentiated value proposition with clear ROI and competitive advantages over existing solutions.`);
  if (demandViability.label === 'Strong') strengths.push(`Sustainable unit economics with recurring revenue model and healthy LTV/CAC potential.`);
  if (regulatoryFit.label === 'Strong') strengths.push(`No significant regulatory or compliance hurdles in target US/EU markets.`);
  if (operationalHealth.label === 'Strong') strengths.push(`Technically feasible SaaS architecture with scalable onboarding and automation potential.`);
  
  // Ensure at least 3 strengths
  if (strengths.length === 0) {
    strengths.push(`Service addresses a real pain point in the target market.`);
    strengths.push(`Business model has clear revenue potential with US/EU service businesses.`);
    strengths.push(`No major regulatory blockers identified for US/EU compliance.`);
  } else if (strengths.length < 3) {
    if (overallScore >= 60) strengths.push(`Reasonable technical feasibility with modern cloud tools and integrations.`);
    if (overallScore >= 65) strengths.push(`Recurring subscription model supports predictable revenue and customer retention.`);
  }
  
  // Generate risks
  const risks: string[] = [];
  if (marketValidation.label === 'Weak') risks.push(`Market validation is weak; unclear if US/EU service businesses see this as a priority problem.`);
  if (customerAcceptance.label === 'Weak') risks.push(`ICP definition is vague, making it difficult to acquire and retain customers efficiently.`);
  if (serviceStrength.label === 'Weak') risks.push(`Value proposition is not clearly differentiated; risk of direct competition with existing solutions.`);
  if (demandViability.label === 'Weak') risks.push(`Unit economics may be unfavorable; CAC could exceed LTV if customer acquisition is expensive.`);
  if (regulatoryFit.label === 'Weak') risks.push(`Regulatory or compliance concerns could create legal, financial, or brand risks.`);
  if (operationalHealth.label === 'Weak') risks.push(`Technical complexity or heavy manual onboarding could prevent profitable scaling.`);
  
  // Ensure at least 3 risks
  if (risks.length === 0) {
    risks.push(`Competitive market with established players may require strong differentiation.`);
    risks.push(`Onboarding and support costs could grow faster than revenue if not standardized.`);
    risks.push(`Customer churn could be high if value delivery is delayed or unclear.`);
  } else if (risks.length < 3) {
    if (marketValidation.score < 60) risks.push(`Further validation needed to confirm market size and customer willingness to pay.`);
    if (demandViability.score < 65) risks.push(`Go-to-market strategy requires clarity; acquisition channels should be tested early.`);
  }
  
  // Generate recommended next steps
  const nextSteps: string[] = [];
  
  if (marketValidation.score < 70) {
    nextSteps.push(`Conduct 15–20 customer interviews with target US/EU service businesses to validate problem intensity and frequency of pain.`);
  }
  if (customerAcceptance.score < 70) {
    nextSteps.push(`Narrow and sharpen ICP: define exact industry (e.g., HVAC contractors in the US Northeast), company size, and geography.`);
  }
  if (serviceStrength.score < 70) {
    nextSteps.push(`Articulate a specific competitive advantage: unique integration, niche specialization, UX, or pricing model.`);
  }
  if (input.currentStage === 'idea_only') {
    nextSteps.push(`Build and launch a minimal landing page (with email capture or Typeform) to gauge demand and collect early interest.`);
  }
  if (demandViability.score < 70) {
    nextSteps.push(`Test pricing model and willingness to pay: run a landing page or survey to validate unit economics assumptions.`);
  }
  if (!input.existingResults && input.currentStage !== 'live_paying') {
    nextSteps.push(`Acquire first 10–20 customers or waitlist signups to validate early traction and identify retention drivers.`);
  }
  if (operationalHealth.score < 70) {
    nextSteps.push(`Map critical integrations (CRM, calendar, payments, etc.) and assess technical complexity; prioritize MVP feature set accordingly.`);
  }
  
  // Ensure at least 3 next steps
  if (nextSteps.length < 3) {
    if (overallScore >= 60) nextSteps.push(`Develop a 6-month go-to-market roadmap with customer acquisition, retention, and expansion targets.`);
    if (overallScore >= 70) nextSteps.push(`Plan to onboard and support first cohort of customers; measure NPS, retention, and expansion metrics.`);
  }
  
  // Generate landing page structure
  const landingPageStructure = [
    'Hero section with compelling headline, subheadline, and primary CTA (idea submission form)',
    'How-it-works section (3–4 steps) explaining the evaluation process and timeline for results',
    'Sample evaluation results section showing example output with scores, labels, and recommendations',
    'Features section highlighting key evaluation dimensions (Market Validation, Customer Acceptance, etc.)',
    'Testimonials or case studies (if available) from early users or beta customers',
    'FAQ section addressing common questions (data privacy, who should use this, how results are generated)',
    'Secondary CTA section encouraging sign-up for updates or early access',
    'Footer with contact, privacy policy, terms of service, and Auth0 login/signup links'
  ];
  
  // Generate UI copy
  const uiCopy = {
    hero_headline: 'Validate Your SaaS Idea in Minutes – Built for US/EU Service Businesses',
    hero_subheadline: 'Get instant, data-driven evaluation scores, detailed insights, and actionable next steps to validate your service business idea before building.',
    primary_cta: 'Evaluate Your Idea Now',
    secondary_cta: 'See Example Results',
    section_titles: [
      'How the Evaluation Works',
      'What You\'ll Get',
      'Trusted by Service Business Founders',
      'Frequently Asked Questions',
      'Start Your Evaluation Today'
    ]
  };
  
  // Design notes
  const designNotes = [
    'Color palette: Warm creamy background (#FFF5E6), bright primary accent (vibrant orange #FF6B35 or deep teal #0066CC), dark text for contrast (#1A1A1A). Use the accent color for CTAs, highlights, and interactive elements.',
    'Icon style: Professional, minimal, stroke-based icons (2px stroke weight) for evaluation dimensions, dashboard features, and navigation. Use Feather Icons or Lucide Icons as reference.',
    'Animated illustrations: Smooth, subtle .webp animations showing service business scenes (contractors on calls, calendars syncing, revenue growth charts, dashboards loading). Keep animations under 2 seconds, 30 FPS.',
    'Visual tone: Modern, clean, lively. Use plenty of white/cream space but incorporate colorful accent shapes, gradients, and cards. Avoid corporate stiffness; feel like a fast, intelligent SaaS tool.',
    'Typography: Bold, readable sans-serif (e.g., Inter, Poppins, or Sora) for headlines. Keep body text to 16-18px for readability. Use generous line-height (1.6) and letter-spacing for breathing room.',
    'Responsive design: Mobile-first approach with breakpoints at 640px, 1024px, 1280px. Ensure form is touch-friendly with large input fields and clear spacing.',
    'Dashboard design: Light, airy cards with subtle shadows. Use the accent color for highlights, badges, and progress bars. Include data visualizations (line charts, bar charts, heat maps) rendered with Recharts or similar.'
  ];
  
  // Admin dashboard structure
  const adminDashboardStructure = [
    'Overview Dashboard: KPIs (total organizations, active users, evaluations this month, total revenue), recent evaluations with scores, and activity feed showing logins, new users, plan changes.',
    'Organizations Page: Table of all client accounts with name, plan, status (active/suspended), user count, created date, and last activity. Actions: activate/deactivate, change plan, view details.',
    'Evaluations Analytics: Charts showing total evaluations over time, distribution of overall scores (pie chart), top evaluation dimensions, and trends by region (US vs EU).',
    'Users Management: List of all users across organizations with role, email, organization, last login. Ability to view logs, export data for compliance.',
    'Billing & Subscriptions: Overview of active plans, MRR, ARR, churn rate (high level). Recent invoices and payment status. (Integrated with Stripe or payment provider.)',
    'Activity Logs: Searchable audit trail of critical actions (user login, evaluation created, plan change, user invited, etc.) with timestamps and user info.'
  ];
  
  // Client dashboard structure
  const clientDashboardStructure = [
    'Home/Dashboard: Summary of recent evaluations with scores and labels. Quick stats (average score, total evaluations submitted, last evaluation date). Quick link to submit a new evaluation.',
    'Evaluations History: Paginated table of all submitted ideas with columns for idea name/description, date submitted, overall score, overall label, and action buttons (view details, duplicate, export).',
    'Evaluation Details Page: Full view of a single evaluation showing all six dimension scores with labels and comments, main strengths, risks, and recommended next steps. Sections for landing page structure, design notes, and dashboard specs.',
    'Analytics & Insights: Charts showing evaluation trends (average score over time), scoring distribution across dimensions (radar chart), and regional breakdown (US vs EU). Export reports as PDF.',
    'Submit New Evaluation: Multi-step form collecting idea description, target customers, region, business model, current stage, and existing results. Inline help text and examples.',
    'Account Settings: Organization name, region, team members list with roles (owner/admin/member), invite new team members, manage subscription plan, billing information, and integrations.'
  ];
  
  // Auth notes
  const authNotes = [
    'Auth0 is the primary authentication provider: users sign up via email/password or social login (Google, GitHub). Auth0 organizations feature enables multi-tenant architecture.',
    'User role hierarchy: owner (full access to all dashboards and settings), admin (can manage users and view evaluations but not billing), member (can view shared evaluations and submit ideas). Enforced in the backend via role claims in JWT.',
    'Organization isolation: each Auth0 organization maps to a client Organization in the database. Users can only access data (evaluations, team members) within their assigned organization.',
    'Session management: JWT tokens from Auth0 include role and organization claims. Backend middleware validates these on every request. Sessions expire after 24 hours (configurable).',
    'SaaS Admin access: the platform owner has a special admin role that grants access to the admin dashboard via a separate Auth0 application/tenant. No commingling with client users.'
  ];
  
  return {
    idea_summary: `${input.ideaDescription.substring(0, 150)}...`,
    market_validation: marketValidation,
    customer_acceptance: customerAcceptance,
    service_strength: serviceStrength,
    demand_viability: demandViability,
    regulatory_fit: regulatoryFit,
    operational_health: operationalHealth,
    overall: {
      score: overallScore,
      label: overallLabel,
      verdict_comment: verdictComment
    },
    main_strengths: strengths,
    main_risks: risks,
    recommended_next_steps: nextSteps,
    landing_page_structure: landingPageStructure,
    ui_copy: uiCopy,
    design_notes: designNotes,
    admin_dashboard_structure: adminDashboardStructure,
    client_dashboard_structure: clientDashboardStructure,
    auth_notes: authNotes
  };
}
