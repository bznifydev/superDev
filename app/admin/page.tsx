/**
 * Admin Dashboard - Overview Page
 * Shows KPIs, recent evaluations, and activity feed
 */

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface KPIs {
  totalOrganizations: number;
  activeOrganizations: number;
  totalUsers: number;
  totalEvaluations: number;
  evaluationsThisMonth: number;
}

interface RecentEvaluation {
  id: string;
  organizationId: string;
  ideaDescription: string;
  overallScore: number;
  overallLabel: string;
  createdAt: string;
  organization: { name: string };
}

interface OrgByPlan {
  plan: string;
  _count: number;
}

interface ActivityLogEntry {
  id: string;
  action: string;
  description: string;
  createdAt: string;
  user: { email: string } | null;
}

interface DashboardData {
  kpis: KPIs;
  recentEvaluations: RecentEvaluation[];
  orgsByPlan: OrgByPlan[];
  activityFeed: ActivityLogEntry[];
}

export default function AdminDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await fetch('/api/admin/dashboard');
        
        if (!response.ok) {
          throw new Error('Failed to fetch dashboard data');
        }

        const result = await response.json();
        setData(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return <div className="admin-loading">Loading dashboard...</div>;
  }

  if (error) {
    return <div className="admin-error">Error: {error}</div>;
  }

  if (!data) {
    return <div className="admin-error">No data available</div>;
  }

  const getScoreBadgeColor = (score: number) => {
    if (score >= 85) return '#22c55e';
    if (score >= 70) return '#3b82f6';
    if (score >= 50) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <h1>Admin Dashboard</h1>
        <p className="admin-header-subtitle">Platform Overview & Key Metrics</p>
      </div>

      {/* KPI Cards */}
      <section className="kpi-section">
        <div className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-icon">🏢</div>
            <div className="kpi-content">
              <p className="kpi-label">Total Organizations</p>
              <p className="kpi-value">{data.kpis.totalOrganizations}</p>
              <p className="kpi-subtext">{data.kpis.activeOrganizations} active</p>
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-icon">👥</div>
            <div className="kpi-content">
              <p className="kpi-label">Total Users</p>
              <p className="kpi-value">{data.kpis.totalUsers}</p>
              <p className="kpi-subtext">Across all orgs</p>
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-icon">💡</div>
            <div className="kpi-content">
              <p className="kpi-label">Total Evaluations</p>
              <p className="kpi-value">{data.kpis.totalEvaluations}</p>
              <p className="kpi-subtext">{data.kpis.evaluationsThisMonth} this month</p>
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-icon">📊</div>
            <div className="kpi-content">
              <p className="kpi-label">Avg Score This Month</p>
              <p className="kpi-value">
                {data.recentEvaluations.length > 0
                  ? Math.round(
                      data.recentEvaluations.reduce((sum, e) => sum + e.overallScore, 0) /
                      data.recentEvaluations.length
                    )
                  : 0}
              </p>
              <p className="kpi-subtext">Out of 100</p>
            </div>
          </div>
        </div>
      </section>

      {/* Plans Distribution */}
      <section className="plans-section">
        <h2>Plans Distribution</h2>
        <div className="plans-grid">
          {data.orgsByPlan.map((plan) => (
            <div key={plan.plan} className="plan-card">
              <div className="plan-name">{plan.plan.toUpperCase()}</div>
              <div className="plan-count">{plan._count}</div>
              <div className="plan-bar">
                <div 
                  className="plan-bar-fill"
                  style={{
                    width: `${Math.min((plan._count / data.kpis.totalOrganizations) * 100, 100)}%`
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Recent Evaluations */}
      <section className="recent-evaluations-section">
        <div className="section-header">
          <h2>Recent Evaluations</h2>
          <Link href="/admin/analytics" className="view-all">View All</Link>
        </div>
        
        <div className="table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Idea</th>
                <th>Organization</th>
                <th>Score</th>
                <th>Label</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {data.recentEvaluations.length === 0 ? (
                <tr>
                  <td colSpan={5} className="table-empty">No evaluations yet</td>
                </tr>
              ) : (
                data.recentEvaluations.map((eval_) => (
                  <tr key={eval_.id}>
                    <td className="idea-cell">
                      <div className="idea-text">
                        {eval_.ideaDescription.substring(0, 50)}...
                      </div>
                    </td>
                    <td>{eval_.organization.name}</td>
                    <td>
                      <span 
                        className="score-badge"
                        style={{ backgroundColor: getScoreBadgeColor(eval_.overallScore) }}
                      >
                        {eval_.overallScore}
                      </span>
                    </td>
                    <td>
                      <span className="label-badge">
                        {eval_.overallLabel === 'Very Strong Idea for US/EU Service Market'
                          ? 'Very Strong'
                          : eval_.overallLabel === 'Strong Idea with Good Potential'
                          ? 'Strong'
                          : eval_.overallLabel === 'Medium Idea – Needs Refinement or Niche Focus'
                          ? 'Medium'
                          : 'Weak'}
                      </span>
                    </td>
                    <td className="date-cell">
                      {new Date(eval_.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Activity Feed */}
      <section className="activity-section">
        <div className="section-header">
          <h2>Recent Activity</h2>
          <Link href="/admin/activity" className="view-all">View All</Link>
        </div>
        
        <div className="activity-feed">
          {data.activityFeed.length === 0 ? (
            <p className="activity-empty">No recent activity</p>
          ) : (
            data.activityFeed.map((log) => (
              <div key={log.id} className="activity-item">
                <div className="activity-icon">
                  {log.action === 'login' && '🔓'}
                  {log.action === 'evaluation_created' && '💡'}
                  {log.action === 'user_added' && '👤'}
                  {log.action === 'org_updated' && '⚙️'}
                  {!['login', 'evaluation_created', 'user_added', 'org_updated'].includes(log.action) && '📋'}
                </div>
                <div className="activity-content">
                  <p className="activity-action">{log.description}</p>
                  <p className="activity-meta">
                    {log.user?.email} • {new Date(log.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      <style jsx>{`
        .admin-dashboard {
          padding: 0;
        }

        .admin-header {
          margin-bottom: 32px;
        }

        .admin-header h1 {
          font-size: 32px;
          font-weight: 700;
          margin: 0 0 8px 0;
          color: #1a1a1a;
        }

        .admin-header-subtitle {
          font-size: 14px;
          color: #666;
          margin: 0;
        }

        .admin-loading,
        .admin-error {
          padding: 32px;
          text-align: center;
          font-size: 16px;
          color: #666;
        }

        .admin-error {
          background: #fee2e2;
          border: 1px solid #fca5a5;
          border-radius: 8px;
          color: #991b1b;
        }

        /* KPI Section */
        .kpi-section {
          margin-bottom: 40px;
        }

        .kpi-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 20px;
        }

        .kpi-card {
          background: white;
          border-radius: 12px;
          padding: 24px;
          border: 1px solid #e5e5e5;
          display: flex;
          gap: 16px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
          transition: all 0.2s ease;
        }

        .kpi-card:hover {
          border-color: #ff6b35;
          box-shadow: 0 4px 12px rgba(255, 107, 53, 0.15);
          transform: translateY(-2px);
        }

        .kpi-icon {
          font-size: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          min-width: 56px;
        }

        .kpi-content {
          flex: 1;
        }

        .kpi-label {
          font-size: 12px;
          color: #999;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin: 0 0 8px 0;
          font-weight: 600;
        }

        .kpi-value {
          font-size: 32px;
          font-weight: 700;
          color: #1a1a1a;
          margin: 0;
        }

        .kpi-subtext {
          font-size: 13px;
          color: #999;
          margin: 4px 0 0 0;
        }

        /* Plans Section */
        .plans-section {
          background: white;
          border-radius: 12px;
          padding: 24px;
          margin-bottom: 40px;
          border: 1px solid #e5e5e5;
        }

        .plans-section h2 {
          font-size: 18px;
          font-weight: 600;
          margin: 0 0 20px 0;
          color: #1a1a1a;
        }

        .plans-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 16px;
        }

        .plan-card {
          padding: 16px;
          background: #f9f9f9;
          border-radius: 8px;
          border: 1px solid #e5e5e5;
        }

        .plan-name {
          font-size: 12px;
          font-weight: 600;
          color: #666;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 8px;
        }

        .plan-count {
          font-size: 24px;
          font-weight: 700;
          color: #1a1a1a;
          margin-bottom: 12px;
        }

        .plan-bar {
          height: 6px;
          background: #e5e5e5;
          border-radius: 3px;
          overflow: hidden;
        }

        .plan-bar-fill {
          height: 100%;
          background: linear-gradient(90deg, #ff6b35, #ff8c5a);
          border-radius: 3px;
        }

        /* Recent Evaluations */
        .recent-evaluations-section {
          background: white;
          border-radius: 12px;
          padding: 24px;
          margin-bottom: 40px;
          border: 1px solid #e5e5e5;
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .section-header h2 {
          font-size: 18px;
          font-weight: 600;
          margin: 0;
          color: #1a1a1a;
        }

        .view-all {
          color: #ff6b35;
          text-decoration: none;
          font-size: 13px;
          font-weight: 600;
          transition: color 0.2s ease;
        }

        .view-all:hover {
          color: #e55a24;
          text-decoration: underline;
        }

        .table-container {
          overflow-x: auto;
        }

        .admin-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 14px;
        }

        .admin-table th {
          background: #f9f9f9;
          padding: 12px;
          text-align: left;
          font-weight: 600;
          color: #666;
          border-bottom: 1px solid #e5e5e5;
          font-size: 12px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .admin-table td {
          padding: 16px 12px;
          border-bottom: 1px solid #f0f0f0;
          color: #333;
        }

        .admin-table tr:hover {
          background: #fafafa;
        }

        .table-empty {
          text-align: center;
          color: #999;
          padding: 32px !important;
        }

        .idea-cell {
          max-width: 300px;
        }

        .idea-text {
          word-break: break-word;
        }

        .score-badge {
          color: white;
          padding: 4px 8px;
          border-radius: 4px;
          font-weight: 600;
          font-size: 12px;
        }

        .label-badge {
          background: #e0e7ff;
          color: #3730a3;
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 12px;
          font-weight: 600;
        }

        .date-cell {
          color: #999;
          font-size: 13px;
        }

        /* Activity Section */
        .activity-section {
          background: white;
          border-radius: 12px;
          padding: 24px;
          border: 1px solid #e5e5e5;
        }

        .activity-feed {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .activity-empty {
          text-align: center;
          color: #999;
          padding: 32px;
        }

        .activity-item {
          display: flex;
          gap: 16px;
          padding: 12px;
          background: #f9f9f9;
          border-radius: 8px;
          border: 1px solid #e5e5e5;
        }

        .activity-icon {
          font-size: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          min-width: 32px;
        }

        .activity-content {
          flex: 1;
        }

        .activity-action {
          font-size: 14px;
          color: #1a1a1a;
          margin: 0 0 4px 0;
          font-weight: 500;
        }

        .activity-meta {
          font-size: 12px;
          color: #999;
          margin: 0;
        }

        @media (max-width: 1024px) {
          .kpi-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 640px) {
          .kpi-grid {
            grid-template-columns: 1fr;
          }

          .section-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 12px;
          }

          .admin-table {
            font-size: 12px;
          }

          .admin-table th,
          .admin-table td {
            padding: 8px;
          }
        }
      `}</style>
    </div>
  );
}
