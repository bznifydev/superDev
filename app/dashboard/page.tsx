/**
 * Client Dashboard - Overview Page
 * Shows user's evaluation summary and quick stats
 */

'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

interface Evaluation {
  id: string;
  ideaDescription: string;
  overallScore: number;
  overallLabel: string;
  createdAt: string;
}

export default function DashboardOverview() {
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchEvaluations();
  }, []);

  const fetchEvaluations = async () => {
    try {
      const response = await fetch('/api/evaluations');
      if (!response.ok) throw new Error('Failed to fetch evaluations');
      const data = await response.json();
      setEvaluations(data.slice(0, 5));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  const averageScore = evaluations.length > 0
    ? Math.round(evaluations.reduce((sum, e) => sum + e.overallScore, 0) / evaluations.length)
    : 0;

  const getScoreColor = (score: number) => {
    if (score >= 85) return '#22c55e';
    if (score >= 70) return '#3b82f6';
    if (score >= 50) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <div className="dashboard-overview">
      <div className="overview-header">
        <h1>Welcome Back!</h1>
        <p className="overview-subtitle">Here's your evaluation progress and insights</p>
      </div>

      {/* Quick Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">💡</div>
          <div className="stat-info">
            <p className="stat-label">Total Evaluations</p>
            <p className="stat-value">{evaluations.length}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">⭐</div>
          <div className="stat-info">
            <p className="stat-label">Average Score</p>
            <p className="stat-value">{averageScore}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">🚀</div>
          <div className="stat-info">
            <p className="stat-label">Strong Ideas</p>
            <p className="stat-value">{evaluations.filter(e => e.overallScore >= 70).length}</p>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="cta-banner">
        <div className="cta-content">
          <h3>Ready to evaluate another idea?</h3>
          <p>Get instant insights and actionable next steps for your next business concept.</p>
        </div>
        <Link href="/dashboard/new" className="cta-button">
          Evaluate New Idea →
        </Link>
      </div>

      {/* Recent Evaluations */}
      <section className="recent-section">
        <div className="section-header">
          <h2>Recent Evaluations</h2>
          {evaluations.length > 0 && (
            <Link href="/dashboard/evaluations" className="view-all">View All →</Link>
          )}
        </div>

        {loading && <p className="loading-text">Loading your evaluations...</p>}
        {error && <p className="error-text">Error: {error}</p>}

        {!loading && !error && evaluations.length === 0 && (
          <div className="empty-state">
            <p className="empty-icon">🔍</p>
            <h3>No evaluations yet</h3>
            <p>Submit your first idea to get started with instant AI-powered feedback.</p>
            <Link href="/dashboard/new" className="empty-cta">
              Evaluate Your First Idea
            </Link>
          </div>
        )}

        {!loading && !error && evaluations.length > 0 && (
          <div className="evaluations-list">
            {evaluations.map(eval_ => (
              <Link
                key={eval_.id}
                href={`/dashboard/evaluations/${eval_.id}`}
                className="evaluation-item"
              >
                <div className="eval-content">
                  <p className="eval-title">{eval_.ideaDescription.substring(0, 60)}...</p>
                  <p className="eval-date">{new Date(eval_.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="eval-score" style={{ backgroundColor: getScoreColor(eval_.overallScore) }}>
                  {eval_.overallScore}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <style jsx>{`
        .dashboard-overview {
          padding: 0;
        }

        .overview-header {
          margin-bottom: 32px;
        }

        .overview-header h1 {
          font-size: 32px;
          font-weight: 700;
          margin: 0 0 8px 0;
          color: #1a1a1a;
        }

        .overview-subtitle {
          font-size: 14px;
          color: #666;
          margin: 0;
        }

        /* Stats Grid */
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 20px;
          margin-bottom: 40px;
        }

        .stat-card {
          background: white;
          border-radius: 12px;
          padding: 24px;
          border: 1px solid #e5e5e5;
          display: flex;
          gap: 16px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
          transition: all 0.2s ease;
        }

        .stat-card:hover {
          border-color: #ff6b35;
          box-shadow: 0 4px 12px rgba(255, 107, 53, 0.15);
          transform: translateY(-2px);
        }

        .stat-icon {
          font-size: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .stat-info {
          flex: 1;
        }

        .stat-label {
          font-size: 12px;
          color: #999;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin: 0 0 8px 0;
          font-weight: 600;
        }

        .stat-value {
          font-size: 28px;
          font-weight: 700;
          color: #ff6b35;
          margin: 0;
        }

        /* CTA Banner */
        .cta-banner {
          background: linear-gradient(135deg, #ff6b35, #ff8c5a);
          color: white;
          border-radius: 12px;
          padding: 32px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 40px;
          gap: 24px;
        }

        .cta-content h3 {
          font-size: 20px;
          margin: 0 0 8px 0;
          font-weight: 600;
        }

        .cta-content p {
          margin: 0;
          font-size: 14px;
          opacity: 0.95;
          line-height: 1.5;
        }

        .cta-button {
          display: inline-block;
          padding: 12px 24px;
          background: white;
          color: #ff6b35;
          text-decoration: none;
          border-radius: 8px;
          font-weight: 600;
          font-size: 14px;
          transition: all 0.2s ease;
          white-space: nowrap;
        }

        .cta-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
        }

        /* Recent Section */
        .recent-section {
          background: white;
          border-radius: 12px;
          border: 1px solid #e5e5e5;
          padding: 24px;
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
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

        .loading-text,
        .error-text {
          text-align: center;
          padding: 40px 20px;
          color: #666;
        }

        .error-text {
          color: #dc2626;
        }

        /* Empty State */
        .empty-state {
          text-align: center;
          padding: 60px 20px;
        }

        .empty-icon {
          font-size: 48px;
          display: block;
          margin-bottom: 16px;
        }

        .empty-state h3 {
          font-size: 18px;
          margin: 0 0 8px 0;
          color: #1a1a1a;
          font-weight: 600;
        }

        .empty-state p {
          color: #666;
          font-size: 14px;
          margin: 0 0 24px 0;
          line-height: 1.5;
        }

        .empty-cta {
          display: inline-block;
          padding: 12px 24px;
          background: #ff6b35;
          color: white;
          text-decoration: none;
          border-radius: 8px;
          font-weight: 600;
          font-size: 14px;
          transition: all 0.2s ease;
        }

        .empty-cta:hover {
          background: #e55a24;
          transform: translateY(-2px);
        }

        /* Evaluations List */
        .evaluations-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .evaluation-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px;
          background: #f9f9f9;
          border: 1px solid #e5e5e5;
          border-radius: 8px;
          text-decoration: none;
          transition: all 0.2s ease;
        }

        .evaluation-item:hover {
          background: #fff5f0;
          border-color: #ff6b35;
          transform: translateX(4px);
        }

        .eval-content {
          flex: 1;
        }

        .eval-title {
          font-size: 14px;
          font-weight: 600;
          color: #1a1a1a;
          margin: 0 0 4px 0;
        }

        .eval-date {
          font-size: 12px;
          color: #999;
          margin: 0;
        }

        .eval-score {
          color: white;
          padding: 8px 16px;
          border-radius: 6px;
          font-weight: 700;
          font-size: 14px;
          min-width: 60px;
          text-align: center;
        }

        @media (max-width: 768px) {
          .stats-grid {
            grid-template-columns: 1fr;
          }

          .cta-banner {
            flex-direction: column;
            text-align: center;
          }

          .cta-button {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}
