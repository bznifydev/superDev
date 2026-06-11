/**
 * Admin Dashboard - Organizations Management Page
 * View, manage, and modify organization status and plans
 */

'use client';

import { useEffect, useState } from 'react';

interface Organization {
  id: string;
  name: string;
  auth0Id: string;
  plan: string;
  status: string;
  region: string;
  userCount: number;
  evaluationCount: number;
  createdAt: string;
  updatedAt: string;
}

export default function AdminOrganizations() {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingStatus, setEditingStatus] = useState('');
  const [editingPlan, setEditingPlan] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPlan, setFilterPlan] = useState('all');

  useEffect(() => {
    fetchOrganizations();
  }, []);

  const fetchOrganizations = async () => {
    try {
      const response = await fetch('/api/admin/organizations');
      if (!response.ok) throw new Error('Failed to fetch organizations');
      const data = await response.json();
      setOrganizations(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (org: Organization) => {
    setEditingId(org.id);
    setEditingStatus(org.status);
    setEditingPlan(org.plan);
  };

  const handleSave = async () => {
    if (!editingId) return;

    try {
      const response = await fetch(`/api/admin/organizations`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: editingStatus,
          plan: editingPlan
        })
      });

      if (!response.ok) throw new Error('Failed to update organization');

      // Refresh list
      fetchOrganizations();
      setEditingId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    }
  };

  const handleCancel = () => {
    setEditingId(null);
  };

  // Filter organizations
  const filteredOrgs = organizations.filter(org => {
    const matchesSearch = org.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         org.auth0Id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPlan = filterPlan === 'all' || org.plan === filterPlan;
    return matchesSearch && matchesPlan;
  });

  // Get unique plans
  const uniquePlans = [...new Set(organizations.map(o => o.plan))];

  if (loading) {
    return <div className="org-loading">Loading organizations...</div>;
  }

  return (
    <div className="admin-organizations">
      <div className="org-header">
        <div>
          <h1>Organizations</h1>
          <p className="org-subtitle">Manage all customer accounts and subscriptions</p>
        </div>
        <div className="org-stats">
          <div className="stat">
            <span className="stat-value">{organizations.length}</span>
            <span className="stat-label">Total</span>
          </div>
          <div className="stat">
            <span className="stat-value">{organizations.filter(o => o.status === 'active').length}</span>
            <span className="stat-label">Active</span>
          </div>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {/* Filters */}
      <div className="filters-section">
        <input
          type="text"
          placeholder="Search by name or Auth0 ID..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
        <select
          value={filterPlan}
          onChange={(e) => setFilterPlan(e.target.value)}
          className="filter-select"
        >
          <option value="all">All Plans</option>
          {uniquePlans.map(plan => (
            <option key={plan} value={plan}>{plan.toUpperCase()}</option>
          ))}
        </select>
      </div>

      {/* Organizations Table */}
      <div className="org-table-container">
        <table className="org-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Auth0 ID</th>
              <th>Plan</th>
              <th>Status</th>
              <th>Region</th>
              <th>Users</th>
              <th>Evaluations</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrgs.length === 0 ? (
              <tr>
                <td colSpan={9} className="table-empty">
                  {organizations.length === 0 ? 'No organizations yet' : 'No matching organizations'}
                </td>
              </tr>
            ) : (
              filteredOrgs.map(org => (
                <tr key={org.id}>
                  <td>
                    <strong>{org.name}</strong>
                  </td>
                  <td className="auth0-id">
                    <code>{org.auth0Id.substring(0, 30)}...</code>
                  </td>
                  <td>
                    {editingId === org.id ? (
                      <select
                        value={editingPlan}
                        onChange={(e) => setEditingPlan(e.target.value)}
                        className="edit-select"
                      >
                        <option value="free">FREE</option>
                        <option value="starter">STARTER</option>
                        <option value="pro">PRO</option>
                        <option value="enterprise">ENTERPRISE</option>
                      </select>
                    ) : (
                      <span className="plan-badge">{org.plan.toUpperCase()}</span>
                    )}
                  </td>
                  <td>
                    {editingId === org.id ? (
                      <select
                        value={editingStatus}
                        onChange={(e) => setEditingStatus(e.target.value)}
                        className="edit-select"
                      >
                        <option value="active">ACTIVE</option>
                        <option value="suspended">SUSPENDED</option>
                        <option value="inactive">INACTIVE</option>
                      </select>
                    ) : (
                      <span className={`status-badge status-${org.status}`}>
                        {org.status.toUpperCase()}
                      </span>
                    )}
                  </td>
                  <td>{org.region}</td>
                  <td className="number">{org.userCount}</td>
                  <td className="number">{org.evaluationCount}</td>
                  <td className="date">
                    {new Date(org.createdAt).toLocaleDateString()}
                  </td>
                  <td className="actions">
                    {editingId === org.id ? (
                      <div className="edit-actions">
                        <button
                          onClick={handleSave}
                          className="btn-save"
                        >
                          Save
                        </button>
                        <button
                          onClick={handleCancel}
                          className="btn-cancel"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleEdit(org)}
                        className="btn-edit"
                      >
                        Edit
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <style jsx>{`
        .admin-organizations {
          padding: 0;
        }

        .org-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 32px;
        }

        .org-header h1 {
          font-size: 32px;
          font-weight: 700;
          margin: 0 0 8px 0;
          color: #1a1a1a;
        }

        .org-subtitle {
          font-size: 14px;
          color: #666;
          margin: 0;
        }

        .org-stats {
          display: flex;
          gap: 24px;
        }

        .stat {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .stat-value {
          font-size: 28px;
          font-weight: 700;
          color: #ff6b35;
        }

        .stat-label {
          font-size: 12px;
          color: #999;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .error-banner {
          background: #fee2e2;
          border: 1px solid #fca5a5;
          color: #991b1b;
          padding: 12px 16px;
          border-radius: 8px;
          margin-bottom: 20px;
          font-size: 14px;
        }

        .filters-section {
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
          transition: all 0.2s ease;
        }

        .filter-select:focus {
          outline: none;
          border-color: #ff6b35;
        }

        .org-loading {
          padding: 32px;
          text-align: center;
          color: #666;
        }

        .org-table-container {
          background: white;
          border-radius: 12px;
          border: 1px solid #e5e5e5;
          overflow: hidden;
        }

        .org-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 14px;
        }

        .org-table th {
          background: #f9f9f9;
          padding: 14px 12px;
          text-align: left;
          font-weight: 600;
          color: #666;
          border-bottom: 1px solid #e5e5e5;
          font-size: 12px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          white-space: nowrap;
        }

        .org-table td {
          padding: 14px 12px;
          border-bottom: 1px solid #f0f0f0;
          color: #333;
        }

        .org-table tr:hover {
          background: #fafafa;
        }

        .table-empty {
          text-align: center;
          color: #999;
          padding: 40px !important;
        }

        .auth0-id {
          font-family: 'Monaco', 'Courier New', monospace;
          font-size: 12px;
        }

        code {
          background: #f5f5f5;
          padding: 2px 6px;
          border-radius: 3px;
          color: #666;
        }

        .plan-badge {
          background: #dbeafe;
          color: #1e40af;
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 12px;
          font-weight: 600;
        }

        .status-badge {
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 12px;
          font-weight: 600;
        }

        .status-active {
          background: #dcfce7;
          color: #166534;
        }

        .status-suspended {
          background: #fef3c7;
          color: #92400e;
        }

        .status-inactive {
          background: #f3f4f6;
          color: #374151;
        }

        .number {
          text-align: center;
          color: #666;
        }

        .date {
          color: #999;
          font-size: 13px;
          white-space: nowrap;
        }

        .actions {
          text-align: center;
        }

        .edit-actions {
          display: flex;
          gap: 8px;
          justify-content: center;
        }

        .btn-edit,
        .btn-save,
        .btn-cancel {
          padding: 6px 12px;
          border: none;
          border-radius: 4px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .btn-edit {
          background: #e0e7ff;
          color: #3730a3;
        }

        .btn-edit:hover {
          background: #c7d2fe;
        }

        .btn-save {
          background: #22c55e;
          color: white;
        }

        .btn-save:hover {
          background: #16a34a;
        }

        .btn-cancel {
          background: #e5e7eb;
          color: #374151;
        }

        .btn-cancel:hover {
          background: #d1d5db;
        }

        .edit-select {
          padding: 6px 8px;
          border: 1px solid #ff6b35;
          border-radius: 4px;
          font-size: 13px;
          background: white;
          color: #333;
        }

        .edit-select:focus {
          outline: none;
          box-shadow: 0 0 0 2px rgba(255, 107, 53, 0.2);
        }

        @media (max-width: 1024px) {
          .org-header {
            flex-direction: column;
            gap: 16px;
          }

          .org-table {
            font-size: 12px;
          }

          .org-table th,
          .org-table td {
            padding: 10px 8px;
          }
        }

        @media (max-width: 640px) {
          .filters-section {
            flex-direction: column;
          }

          .org-table-container {
            overflow-x: auto;
          }

          .auth0-id code {
            display: none;
          }

          .edit-actions {
            flex-direction: column;
            gap: 4px;
          }
        }
      `}</style>
    </div>
  );
}
