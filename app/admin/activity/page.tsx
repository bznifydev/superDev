/**
 * Admin Dashboard - Activity Log Page
 * Audit trail of all platform activities
 */

'use client';

import { useEffect, useState } from 'react';

interface ActivityLog {
  id: string;
  action: string;
  description: string;
  createdAt: string;
  user: { email: string } | null;
}

export default function AdminActivity() {
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterAction, setFilterAction] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchActivityLog();
  }, []);

  const fetchActivityLog = async () => {
    try {
      const response = await fetch('/api/admin/dashboard');
      if (!response.ok) throw new Error('Failed to fetch activity log');
      const data = await response.json();
      setActivities(data.activityFeed || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  const getActionIcon = (action: string) => {
    const icons: Record<string, string> = {
      'login': '🔓',
      'evaluation_created': '💡',
      'user_added': '👤',
      'org_updated': '⚙️',
      'org_created': '🏢',
      'plan_changed': '📊'
    };
    return icons[action] || '📋';
  };

  const getActionColor = (action: string) => {
    const colors: Record<string, string> = {
      'login': '#3b82f6',
      'evaluation_created': '#22c55e',
      'user_added': '#8b5cf6',
      'org_updated': '#f59e0b',
      'org_created': '#ec4899',
      'plan_changed': '#06b6d4'
    };
    return colors[action] || '#6b7280';
  };

  const uniqueActions = ['all', ...new Set(activities.map(a => a.action))];

  // Filter activities
  const filteredActivities = activities.filter(activity => {
    const matchesAction = filterAction === 'all' || activity.action === filterAction;
    const matchesSearch = 
      activity.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (activity.user?.email.toLowerCase().includes(searchTerm.toLowerCase()) ?? false);
    return matchesAction && matchesSearch;
  });

  if (loading) {
    return <div className="activity-loading">Loading activity log...</div>;
  }

  return (
    <div className="admin-activity">
      <div className="activity-header">
        <h1>Activity Log</h1>
        <p className="activity-subtitle">Complete audit trail of platform activities</p>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {/* Filters */}
      <div className="activity-filters">
        <input
          type="text"
          placeholder="Search by description or email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
        <select
          value={filterAction}
          onChange={(e) => setFilterAction(e.target.value)}
          className="filter-select"
        >
          {uniqueActions.map(action => (
            <option key={action} value={action}>
              {action === 'all' ? 'All Actions' : action.replace(/_/g, ' ').toUpperCase()}
            </option>
          ))}
        </select>
      </div>

      {/* Activity Feed */}
      <div className="activity-container">
        {filteredActivities.length === 0 ? (
          <div className="activity-empty">
            {activities.length === 0 ? 'No activities recorded' : 'No matching activities'}
          </div>
        ) : (
          <div className="activity-timeline">
            {filteredActivities.map((activity, idx) => (
              <div key={activity.id} className="timeline-item">
                <div className="timeline-marker">
                  <div
                    className="timeline-icon"
                    style={{ backgroundColor: getActionColor(activity.action) }}
                  >
                    {getActionIcon(activity.action)}
                  </div>
                  {idx < filteredActivities.length - 1 && <div className="timeline-line" />}
                </div>
                <div className="timeline-content">
                  <div className="activity-card">
                    <div className="activity-header-row">
                      <span className="activity-action-badge" style={{ backgroundColor: getActionColor(activity.action) }}>
                        {activity.action.replace(/_/g, ' ').toUpperCase()}
                      </span>
                      <span className="activity-date">
                        {new Date(activity.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="activity-description">{activity.description}</p>
                    {activity.user && (
                      <p className="activity-user">
                        <strong>By:</strong> {activity.user.email}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <style jsx>{`
        .admin-activity {
          padding: 0;
        }

        .activity-header {
          margin-bottom: 32px;
        }

        .activity-header h1 {
          font-size: 32px;
          font-weight: 700;
          margin: 0 0 8px 0;
          color: #1a1a1a;
        }

        .activity-subtitle {
          font-size: 14px;
          color: #666;
          margin: 0;
        }

        .activity-loading {
          padding: 40px;
          text-align: center;
          color: #666;
        }

        .error-banner {
          background: #fee2e2;
          border: 1px solid #fca5a5;
          color: #991b1b;
          padding: 12px 16px;
          border-radius: 8px;
          margin-bottom: 20px;
        }

        .activity-filters {
          display: flex;
          gap: 16px;
          margin-bottom: 24px;
        }

        .search-input {
          flex: 1;
          padding: 10px 14px;
          border: 1px solid #e5e5e5;
          border-radius: 8px;
          font-size: 14px;
          transition: all 0.2s ease;
        }

        .search-input:focus {
          outline: none;
          border-color: #ff6b35;
          box-shadow: 0 0 0 3px rgba(255, 107, 53, 0.1);
        }

        .filter-select {
          padding: 10px 14px;
          border: 1px solid #e5e5e5;
          border-radius: 8px;
          font-size: 14px;
          background: white;
          cursor: pointer;
        }

        .filter-select:focus {
          outline: none;
          border-color: #ff6b35;
        }

        .activity-container {
          background: white;
          border-radius: 12px;
          border: 1px solid #e5e5e5;
          padding: 32px;
          min-height: 400px;
        }

        .activity-empty {
          text-align: center;
          color: #999;
          padding: 60px 20px;
          font-size: 16px;
        }

        .activity-timeline {
          position: relative;
        }

        .timeline-item {
          display: flex;
          gap: 20px;
          margin-bottom: 24px;
          position: relative;
        }

        .timeline-marker {
          display: flex;
          flex-direction: column;
          align-items: center;
          position: relative;
          width: 40px;
          flex-shrink: 0;
        }

        .timeline-icon {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 20px;
          color: white;
          z-index: 2;
          position: relative;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
        }

        .timeline-line {
          position: absolute;
          width: 2px;
          top: 40px;
          bottom: -24px;
          left: 19px;
          background: linear-gradient(180deg, #e5e5e5, transparent);
        }

        .timeline-content {
          flex: 1;
          padding-top: 4px;
        }

        .activity-card {
          background: #f9f9f9;
          border: 1px solid #e5e5e5;
          border-radius: 8px;
          padding: 16px;
          transition: all 0.2s ease;
        }

        .activity-card:hover {
          border-color: #ff6b35;
          box-shadow: 0 4px 12px rgba(255, 107, 53, 0.1);
        }

        .activity-header-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
          gap: 16px;
          flex-wrap: wrap;
        }

        .activity-action-badge {
          color: white;
          padding: 4px 10px;
          border-radius: 4px;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.5px;
          text-transform: uppercase;
        }

        .activity-date {
          font-size: 12px;
          color: #999;
          white-space: nowrap;
        }

        .activity-description {
          font-size: 14px;
          color: #333;
          margin: 0 0 8px 0;
          line-height: 1.5;
        }

        .activity-user {
          font-size: 12px;
          color: #666;
          margin: 0;
        }

        .activity-user strong {
          color: #1a1a1a;
        }

        @media (max-width: 768px) {
          .activity-filters {
            flex-direction: column;
          }

          .activity-container {
            padding: 20px;
          }

          .timeline-item {
            gap: 16px;
          }

          .activity-header-row {
            flex-direction: column;
            align-items: flex-start;
          }

          .activity-date {
            font-size: 11px;
          }
        }
      `}</style>
    </div>
  );
}
