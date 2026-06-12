/**
 * Client Dashboard - Evaluations List Page
 * View all submitted evaluations with filtering and sorting
 */

'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

interface Evaluation {
  id: string;
  ideaDescription: string;
  overallScore: number;
  overallLabel: string;
  targetRegion: string;
  createdAt: string;
}

export default function EvaluationsList() {
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState('recent');
  const [filterScore, setFilterScore] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchEvaluations();
  }, []);

  const fetchEvaluations = async () => {
    try {
      const response = await fetch('/api/evaluations');
      if (!response.ok) throw new Error('Failed to fetch evaluations');
      const data = await response.json();
      setEvaluations(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 85) return '#22c55e';
    if (score >= 70) return '#3b82f6';
    if (score >= 50) return '#f59e0b';
    return '#ef4444';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 85) return 'Very Strong';
    if (score >= 70) return 'Strong';
    if (score >= 50) return 'Medium';
    return 'Weak';
  };

  // Filter and sort evaluations
  let filtered = evaluations.filter(e => {
    const matchesSearch = e.ideaDescription.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesScore = filterScore === 'all' || 
      (filterScore === 'very-strong' && e.overallScore >= 85) ||
      (filterScore === 'strong' && e.overallScore >= 70 && e.overallScore < 85) ||
      (filterScore === 'medium' && e.overallScore >= 50 && e.overallScore < 70) ||
      (filterScore === 'weak' && e.overallScore < 50);
    return matchesSearch && matchesScore;
  });

  if (sortBy === 'recent') {
    filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } else if (sortBy === 'highest-score') {
    filtered.sort((a, b) => b.overallScore - a.overallScore);
  } else if (sortBy === 'lowest-score') {
    filtered.sort((a, b) => a.overallScore - b.overallScore);
  }

  return (
    <div className="evaluations-page">
      <div className="page-header">
        <h1>My Evaluations</h1>
        <p className="page-subtitle">View and manage all your idea evaluations</p>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {/* Filters */}
      <div className="filters-section">
        <input
          type="text"
          placeholder="Search evaluations..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
        <select
          value={filterScore}
          onChange={(e) => setFilterScore(e.target.value)}
          className="filter-select"
        >
          <option value="all">All Scores</option>
          <option value="very-strong">Very Strong (85+)</option>
          <option value="strong">Strong (70-84)</option>
          <option value="medium">Medium (50-69)</option>
          <option value="weak">Weak (&lt;50)</option>
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="filter-select"
        >
          <option value="recent">Most Recent</option>
          <option value="highest-score">Highest Score</option>
          <option value="lowest-score">Lowest Score</option>
        </select>
        <Link href="/dashboard/new" className="btn-new">
          ➕ New Evaluation
        </Link>
      </div>

      {/* Content */}
      {loading && <p className="loading-text">Loading evaluations...</p>}
      {!loading && error === null && evaluations.length === 0 && (
        <div className="empty-state">
          <p className="empty-icon">📝</p>
          <h3>No evaluations yet</h3>
          <p>Submit your first idea to get started with detailed analysis.</p>
          <Link href="/dashboard/new" className="empty-cta">
            Submit Your First Idea
          </Link>
        </div>
      )}

      {!loading && error === null && filtered.length === 0 && evaluations.length > 0 && (
        <div className="empty-state">
          <p>No evaluations match your filters.</p>
        </div>
      )}

      {!loading && error === null && filtered.length > 0 && (
        <div className="evaluations-grid">
          {filtered.map(eval_ => (
            <Link
              key={eval_.id}
              href={`/dashboard/evaluations/${eval_.id}`}
              className="evaluation-card"
            >
              <div className="card-header">
                <h3>{eval_.ideaDescription.substring(0, 80)}</h3>
                <div
                  className="score-badge"
                  style={{ backgroundColor: getScoreColor(eval_.overallScore) }}
                >
                  {eval_.overallScore}
                </div>
              </div>

              <div className="card-body">
                <p className="label-badge">{getScoreLabel(eval_.overallScore)}</p>
                <p className="region-badge">🌍 {eval_.targetRegion}</p>
              </div>

              <div className="card-footer">
                <p className="date">
                  {new Date(eval_.createdAt).toLocaleDateString()}
                </p>
                <span className="arrow">→</span>
              </div>
            </Link>
          ))}
        </div>
      )}

      <style jsx>{`
        .evaluations-page {
          padding: 0;
        }

        .page-header {
          margin-bottom: 32px;
        }

        .page-header h1 {
          font-size: 32px;
          font-weight: 700;
          margin: 0 0 8px 0;
          color: #1a1a1a;
        }

        .page-subtitle {
          font-size: 14px;
          color: #666;
          margin: 0;
        }

        .error-banner {
          background: #fee2e2;
          border: 1px solid #fca5a5;
          color: #991b1b;
          padding: 12px 16px;
          border-radius: 8px;
          margin-bottom: 24px;
        }

        .filters-section {
          display: flex;
          gap: 12px;
          margin-bottom: 32px;
          flex-wrap: wrap;
        }

        .search-input,
        .filter-select {
          padding: 10px 14px;
          border: 1px solid #e5e5e5;
          border-radius: 8px;
          font-size: 14px;
          transition: all 0.2s ease;
        }

        .search-input {
          flex: 1;
          min-width: 200px;
        }

        .search-input:focus,
        .filter-select:focus {
          outline: none;
          border-color: #ff6b35;
          box-shadow: 0 0 0 3px rgba(255, 107, 53, 0.1);
        }

        .filter-select {
          background: white;
          cursor: pointer;
        }

        .btn-new {
          padding: 10px 16px;
          background: #ff6b35;
          color: white;
          text-decoration: none;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 600;
          transition: all 0.2s ease;
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }

        .btn-new:hover {
          background: #e55a24;
          transform: translateY(-2px);
        }

        .loading-text {
          text-align: center;
          padding: 40px;
          color: #666;
        }

        .empty-state {
          text-align: center;
          padding: 60px 20px;
          background: white;
          border-radius: 12px;
          border: 1px solid #e5e5e5;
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
          padding: 10px 20px;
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

        .evaluations-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 20px;
        }

        .evaluation-card {
          background: white;
          border-radius: 12px;
          border: 1px solid #e5e5e5;
          padding: 20px;
          text-decoration: none;
          transition: all 0.2s ease;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .evaluation-card:hover {
          border-color: #ff6b35;
          box-shadow: 0 8px 24px rgba(255, 107, 53, 0.15);
          transform: translateY(-4px);
        }

        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
        }

        .card-header h3 {
          font-size: 15px;
          font-weight: 600;
          color: #1a1a1a;
          margin: 0;
          line-height: 1.4;
        }

        .score-badge {
          color: white;
          padding: 8px 12px;
          border-radius: 6px;
          font-weight: 700;
          font-size: 16px;
          min-width: 50px;
          text-align: center;
          white-space: nowrap;
          flex-shrink: 0;
        }

        .card-body {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }

        .label-badge,
        .region-badge {
          font-size: 12px;
          padding: 4px 8px;
          border-radius: 4px;
          margin: 0;
          background: #f0f0f0;
          color: #666;
          font-weight: 500;
        }

        .label-badge {
          background: #e0e7ff;
          color: #3730a3;
        }

        .card-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: 12px;
          border-top: 1px solid #f0f0f0;
          color: #999;
          font-size: 13px;
        }

        .date {
          margin: 0;
        }

        .arrow {
          color: #ff6b35;
          font-weight: 600;
        }

        @media (max-width: 768px) {
          .filters-section {
            flex-direction: column;
          }

          .search-input,
          .filter-select,
          .btn-new {
            width: 100%;
          }

          .evaluations-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
