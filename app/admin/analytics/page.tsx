/**
 * Admin Dashboard - Analytics Page
 * Shows evaluation trends, scoring distribution, and regional breakdown
 */

'use client';

import { useEffect, useState } from 'react';

interface DimensionBreakdown {
  dimension: string;
  avgScore: number;
}

export default function AdminAnalytics() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [selectedDimension, setSelectedDimension] = useState('overall');

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const response = await fetch('/api/admin/dashboard');
      if (!response.ok) throw new Error('Failed to fetch analytics');
      const data = await response.json();
      
      // Process evaluations for analytics
      const evaluations = data.recentEvaluations;
      const scoreDistribution = calculateScoreDistribution(evaluations);
      const dimensionBreakdown = calculateDimensionBreakdown(evaluations);
      const trendData = calculateTrendData(evaluations);

      setAnalyticsData({
        totalEvaluations: evaluations.length,
        scoreDistribution,
        dimensionBreakdown,
        trendData,
        evaluations
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  const calculateScoreDistribution = (evaluations: any[]) => {
    if (evaluations.length === 0) return {};
    
    const distribution = {
      'Very Strong (85-100)': 0,
      'Strong (70-84)': 0,
      'Medium (50-69)': 0,
      'Weak (<50)': 0
    };

    evaluations.forEach(e => {
      if (e.overallScore >= 85) distribution['Very Strong (85-100)']++;
      else if (e.overallScore >= 70) distribution['Strong (70-84)']++;
      else if (e.overallScore >= 50) distribution['Medium (50-69)']++;
      else distribution['Weak (<50)']++;
    });

    return distribution;
  };

  const calculateDimensionBreakdown = (evaluations: any[]) => {
    if (evaluations.length === 0) return [];

    const dimensions = [
      { key: 'scoreMarketValidation', label: 'Market Validation' },
      { key: 'scoreCustomerAcceptance', label: 'Customer Acceptance' },
      { key: 'scoreServiceStrength', label: 'Service Strength' },
      { key: 'scoreDemandViability', label: 'Demand Viability' },
      { key: 'scoreRegulatoryFit', label: 'Regulatory Fit' },
      { key: 'scoreOperationalHealth', label: 'Operational Health' }
    ];

    return dimensions.map(dim => ({
      dimension: dim.label,
      key: dim.key,
      avgScore: Math.round(
        evaluations.reduce((sum, e) => sum + (e[dim.key] || 0), 0) / evaluations.length
      )
    }));
  };

  const calculateTrendData = (evaluations: any[]) => {
    if (evaluations.length === 0) return {};

    const trends: Record<string, any[]> = {};

    evaluations.forEach(e => {
      const week = new Date(e.createdAt).toISOString().split('T')[0];
      if (!trends[week]) {
        trends[week] = [];
      }
      trends[week].push(e.overallScore);
    });

    return Object.entries(trends).map(([date, scores]) => ({
      date,
      count: scores.length,
      avgScore: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
    }));
  };

  if (loading) {
    return <div className="analytics-loading">Loading analytics...</div>;
  }

  if (error) {
    return <div className="analytics-error">{error}</div>;
  }

  if (!analyticsData) {
    return <div className="analytics-empty">No data available</div>;
  }

  const getScoreColor = (score: number) => {
    if (score >= 85) return '#22c55e';
    if (score >= 70) return '#3b82f6';
    if (score >= 50) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <div className="admin-analytics">
      <div className="analytics-header">
        <h1>Analytics</h1>
        <p className="analytics-subtitle">Evaluation trends and performance metrics</p>
      </div>

      {/* Summary Stats */}
      <div className="summary-stats">
        <div className="stat-card">
          <div className="stat-icon">💡</div>
          <div>
            <p className="stat-label">Total Evaluations</p>
            <p className="stat-large-value">{analyticsData.totalEvaluations}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⭐</div>
          <div>
            <p className="stat-label">Average Score</p>
            <p className="stat-large-value">
              {analyticsData.evaluations.length > 0
                ? Math.round(
                    analyticsData.evaluations.reduce((sum: number, e: any) => sum + e.overallScore, 0) /
                    analyticsData.evaluations.length
                  )
                : 0}
            </p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div>
            <p className="stat-label">Very Strong Ideas</p>
            <p className="stat-large-value">
              {analyticsData.scoreDistribution['Very Strong (85-100)'] || 0}
            </p>
          </div>
        </div>
      </div>

      {/* Score Distribution */}
      <section className="chart-section">
        <h2>Score Distribution</h2>
        <div className="distribution-grid">
          {Object.entries(analyticsData.scoreDistribution).map(([label, count]: [string, any]) => {
            const colors: Record<string, string> = {
              'Very Strong (85-100)': '#22c55e',
              'Strong (70-84)': '#3b82f6',
              'Medium (50-69)': '#f59e0b',
              'Weak (<50)': '#ef4444'
            };

            return (
              <div key={label} className="distribution-card">
                <div className="dist-header">
                  <span className="dist-label">{label}</span>
                  <span className="dist-count">{count}</span>
                </div>
                <div className="dist-bar">
                  <div
                    className="dist-bar-fill"
                    style={{
                      width: `${Math.min((count / analyticsData.totalEvaluations) * 100, 100)}%`,
                      backgroundColor: colors[label]
                    }}
                  />
                </div>
                <div className="dist-percent">
                  {Math.round((count / analyticsData.totalEvaluations) * 100)}%
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Dimension Breakdown */}
      <section className="chart-section">
        <h2>Average Scores by Dimension</h2>
        <div className="dimension-grid">
          {analyticsData.dimensionBreakdown.map((dim: any) => (
            <div
              key={dim.key}
              className="dimension-card"
              onClick={() => setSelectedDimension(dim.key)}
              style={{
                borderLeftColor: selectedDimension === dim.key ? '#ff6b35' : 'transparent',
                borderLeftWidth: selectedDimension === dim.key ? '4px' : '0'
              }}
            >
              <div className="dim-label">{dim.dimension}</div>
              <div className="dim-score" style={{ color: getScoreColor(dim.avgScore) }}>
                {dim.avgScore}
              </div>
              <div className="dim-bar">
                <div
                  className="dim-bar-fill"
                  style={{
                    width: `${dim.avgScore}%`,
                    backgroundColor: getScoreColor(dim.avgScore)
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Trend Over Time */}
      <section className="chart-section">
        <h2>Evaluations Over Time</h2>
        <div className="trend-table">
          <div className="trend-header">
            <div className="trend-col">Date</div>
            <div className="trend-col">Submissions</div>
            <div className="trend-col">Avg Score</div>
          </div>
          {analyticsData.trendData && analyticsData.trendData.length > 0 ? (
            analyticsData.trendData.map((trend: any, idx: number) => (
              <div key={idx} className="trend-row">
                <div className="trend-col">{trend.date}</div>
                <div className="trend-col">
                  <span className="trend-count">{trend.count}</span>
                </div>
                <div className="trend-col">
                  <span
                    className="trend-score"
                    style={{ backgroundColor: getScoreColor(trend.avgScore) }}
                  >
                    {trend.avgScore}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="trend-empty">No trend data available</div>
          )}
        </div>
      </section>

      {/* Top Ideas */}
      <section className="chart-section">
        <h2>Top Evaluated Ideas</h2>
        <div className="ideas-list">
          {analyticsData.evaluations
            .sort((a: any, b: any) => b.overallScore - a.overallScore)
            .slice(0, 10)
            .map((eval_: any, idx: number) => (
              <div key={eval_.id} className="idea-item">
                <div className="idea-rank">#{idx + 1}</div>
                <div className="idea-info">
                  <p className="idea-title">{eval_.ideaDescription.substring(0, 80)}...</p>
                  <p className="idea-meta">{eval_.organization.name}</p>
                </div>
                <div className="idea-score" style={{ backgroundColor: getScoreColor(eval_.overallScore) }}>
                  {eval_.overallScore}
                </div>
              </div>
            ))}
        </div>
      </section>

      <style jsx>{`
        .admin-analytics {
          padding: 0;
        }

        .analytics-header {
          margin-bottom: 32px;
        }

        .analytics-header h1 {
          font-size: 32px;
          font-weight: 700;
          margin: 0 0 8px 0;
          color: #1a1a1a;
        }

        .analytics-subtitle {
          font-size: 14px;
          color: #666;
          margin: 0;
        }

        .analytics-loading,
        .analytics-error,
        .analytics-empty {
          padding: 40px;
          text-align: center;
          color: #666;
          background: white;
          border-radius: 12px;
          border: 1px solid #e5e5e5;
        }

        .analytics-error {
          background: #fee2e2;
          color: #991b1b;
          border-color: #fca5a5;
        }

        /* Summary Stats */
        .summary-stats {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 20px;
          margin-bottom: 40px;
        }

        .stat-card {
          background: white;
          border-radius: 12px;
          padding: 20px;
          border: 1px solid #e5e5e5;
          display: flex;
          gap: 16px;
          align-items: center;
        }

        .stat-icon {
          font-size: 32px;
        }

        .stat-label {
          font-size: 12px;
          color: #999;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin: 0 0 4px 0;
          font-weight: 600;
        }

        .stat-large-value {
          font-size: 28px;
          font-weight: 700;
          color: #ff6b35;
          margin: 0;
        }

        /* Chart Sections */
        .chart-section {
          background: white;
          border-radius: 12px;
          padding: 24px;
          margin-bottom: 24px;
          border: 1px solid #e5e5e5;
        }

        .chart-section h2 {
          font-size: 18px;
          font-weight: 600;
          margin: 0 0 20px 0;
          color: #1a1a1a;
        }

        /* Distribution */
        .distribution-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 16px;
        }

        .distribution-card {
          padding: 16px;
          background: #f9f9f9;
          border-radius: 8px;
          border: 1px solid #e5e5e5;
        }

        .dist-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
        }

        .dist-label {
          font-size: 13px;
          font-weight: 600;
          color: #1a1a1a;
        }

        .dist-count {
          font-size: 18px;
          font-weight: 700;
          color: #ff6b35;
        }

        .dist-bar {
          height: 8px;
          background: #e5e5e5;
          border-radius: 4px;
          overflow: hidden;
          margin-bottom: 8px;
        }

        .dist-bar-fill {
          height: 100%;
          border-radius: 4px;
        }

        .dist-percent {
          font-size: 12px;
          color: #999;
          text-align: right;
        }

        /* Dimensions */
        .dimension-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
          gap: 16px;
        }

        .dimension-card {
          padding: 16px;
          background: #f9f9f9;
          border-radius: 8px;
          border: 1px solid #e5e5e5;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .dimension-card:hover {
          border-color: #ff6b35;
          transform: translateY(-2px);
        }

        .dim-label {
          font-size: 12px;
          color: #666;
          font-weight: 600;
          margin-bottom: 8px;
        }

        .dim-score {
          font-size: 24px;
          font-weight: 700;
          margin-bottom: 8px;
        }

        .dim-bar {
          height: 6px;
          background: #e5e5e5;
          border-radius: 3px;
          overflow: hidden;
        }

        .dim-bar-fill {
          height: 100%;
          border-radius: 3px;
        }

        /* Trend Table */
        .trend-table {
          border: 1px solid #e5e5e5;
          border-radius: 8px;
          overflow: hidden;
        }

        .trend-header {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          background: #f9f9f9;
          padding: 12px;
          font-weight: 600;
          color: #666;
          font-size: 12px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          border-bottom: 1px solid #e5e5e5;
        }

        .trend-row {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          padding: 14px 12px;
          border-bottom: 1px solid #f0f0f0;
          align-items: center;
          font-size: 14px;
        }

        .trend-row:hover {
          background: #fafafa;
        }

        .trend-empty {
          padding: 32px;
          text-align: center;
          color: #999;
        }

        .trend-col {
          display: flex;
          align-items: center;
        }

        .trend-count {
          background: #dbeafe;
          color: #1e40af;
          padding: 4px 8px;
          border-radius: 4px;
          font-weight: 600;
          font-size: 12px;
        }

        .trend-score {
          color: white;
          padding: 4px 8px;
          border-radius: 4px;
          font-weight: 600;
          font-size: 12px;
        }

        /* Ideas List */
        .ideas-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .idea-item {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 14px;
          background: #f9f9f9;
          border-radius: 8px;
          border: 1px solid #e5e5e5;
          transition: all 0.2s ease;
        }

        .idea-item:hover {
          border-color: #ff6b35;
          background: #fff5f0;
        }

        .idea-rank {
          font-size: 16px;
          font-weight: 700;
          color: #ff6b35;
          min-width: 40px;
          text-align: center;
        }

        .idea-info {
          flex: 1;
        }

        .idea-title {
          font-size: 14px;
          font-weight: 600;
          color: #1a1a1a;
          margin: 0 0 4px 0;
        }

        .idea-meta {
          font-size: 12px;
          color: #999;
          margin: 0;
        }

        .idea-score {
          color: white;
          padding: 6px 12px;
          border-radius: 6px;
          font-weight: 700;
          font-size: 14px;
          min-width: 50px;
          text-align: center;
        }

        @media (max-width: 768px) {
          .summary-stats {
            grid-template-columns: 1fr;
          }

          .distribution-grid,
          .dimension-grid {
            grid-template-columns: 1fr;
          }

          .trend-header,
          .trend-row {
            grid-template-columns: 1fr;
            gap: 8px;
          }

          .idea-item {
            flex-direction: column;
            align-items: flex-start;
          }
        }
      `}</style>
    </div>
  );
}
