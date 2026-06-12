/**
 * Auth0 Configuration for SaaS Idea Evaluator
 * Handles authentication, multi-tenant organizations, and role-based access control
 */

export const auth0Config = {
  domain: process.env.AUTH0_DOMAIN || '',
  clientId: process.env.AUTH0_CLIENT_ID || '',
  clientSecret: process.env.AUTH0_CLIENT_SECRET || '',
  baseURL: process.env.AUTH0_BASE_URL || '',
  secret: process.env.AUTH0_SECRET || '',
  
  // OAuth scopes for Auth0
  scopes: ['openid', 'profile', 'email', 'offline_access'],
  
  // Auth0 organization features (for multi-tenancy)
  organization: process.env.AUTH0_ORG_ID || '',
};

/**
 * Verify that a user has access to a specific organization
 * Returns true if user belongs to the organization
 */
export function verifyOrganizationAccess(
  userOrgId: string,
  requiredOrgId: string,
  userRole?: string
): boolean {
  // Exact org match
  if (userOrgId === requiredOrgId) {
    return true;
  }
  
  // Admin/owner roles have broader access (can be configured per company policy)
  // For now, strict org isolation
  return false;
}

/**
 * Check if user has required role in their organization
 */
export function hasRole(userRole: string, requiredRole: string): boolean {
  const roleHierarchy: Record<string, number> = {
    owner: 3,
    admin: 2,
    member: 1
  };
  
  const userLevel = roleHierarchy[userRole] || 0;
  const requiredLevel = roleHierarchy[requiredRole] || 0;
  
  return userLevel >= requiredLevel;
}
