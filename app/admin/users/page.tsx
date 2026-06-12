/**
 * Admin Dashboard - Users Management Page
 * View and manage all users across organizations
 */

'use client';

import { useEffect, useState } from 'react';

interface User {
  id: string;
  email: string;
  organizationId: string;
  role: string;
  createdAt: string;
  organization: { name: string };
}

export default function AdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterRole, setFilterRole] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/admin/dashboard');
      if (!response.ok) throw new Error('Failed to fetch users');
      const data = await response.json();
      
      // Extract users from activity feed and organizations
      // For now, we'll create a mock list from the dashboard data
      // In a real implementation, you'd have a dedicated /api/admin/users endpoint
      
      setUsers([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  const getRoleIcon = (role: string) => {
    const icons: Record<string, string> = {
      'owner': '👑',
      'admin': '🔐',
      'member': '👤'
    };
    return icons[role] || '👤';
  };

  const getRoleColor = (role: string) => {
    const colors: Record<string, string> = {
      'owner': '#ec4899',
      'admin': '#8b5cf6',
      'member': '#3b82f6'
    };
    return colors[role] || '#6b7280';
  };

  // Filter and sort users
  const filteredUsers = users
    .filter(user => {
      const matchesRole = filterRole === 'all' || user.role === filterRole;
      const matchesSearch = 
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.organization.name.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesRole && matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === 'createdAt') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      if (sortBy === 'email') {
        return a.email.localeCompare(b.email);
      }
      if (sortBy === 'role') {
        return a.role.localeCompare(b.role);
      }
      return 0;
    });

  if (loading) {
    return <div className="users-loading">Loading users...</div>;
  }

  return (
    <div className="admin-users">
      <div className="users-header">
        <div>
          <h1>Users</h1>
          <p className="users-subtitle">Manage all platform users across organizations</p>
        </div>
        <div className="users-stats">
          <div className="stat">
            <span className="stat-value">{users.length}</span>
            <span className="stat-label">Total Users</span>
          </div>
          <div className="stat">
            <span className="stat-value">{users.filter(u => u.role === 'owner').length}</span>
            <span className="stat-label">Owners</span>
          </div>
          <div className="stat">
            <span className="stat-value">{users.filter(u => u.role === 'admin').length}</span>
            <span className="stat-label">Admins</span>
          </div>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {/* Filters */}
      <div className="filters-section">
        <input
          type="text"
          placeholder="Search by email or organization..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
        <select
          value={filterRole}
          onChange={(e) => setFilterRole(e.target.value)}
          className="filter-select"
        >
          <option value="all">All Roles</option>
          <option value="owner">Owner</option>
          <option value="admin">Admin</option>
          <option value="member">Member</option>
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="filter-select"
        >
          <option value="createdAt">Sort by Date</option>
          <option value="email">Sort by Email</option>
          <option value="role">Sort by Role</option>
        </select>
      </div>

      {/* Users Table */}
      <div className="users-table-container">
        <table className="users-table">
          <thead>
            <tr>
              <th>Email</th>
              <th>Organization</th>
              <th>Role</th>
              <th>Joined</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.length === 0 ? (
              <tr>
                <td colSpan={5} className="table-empty">
                  {users.length === 0 ? 'No users found' : 'No matching users'}
                </td>
              </tr>
            ) : (
              filteredUsers.map(user => (
                <tr key={user.id}>
                  <td className="email-cell">{user.email}</td>
                  <td>{user.organization.name}</td>
                  <td>
                    <span className="role-badge" style={{ backgroundColor: getRoleColor(user.role) }}>
                      {getRoleIcon(user.role)} {user.role.toUpperCase()}
                    </span>
                  </td>
                  <td className="date">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                  <td className="action">
                    <button className="btn-view">View</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Coming Soon Notice */}
      <div className="coming-soon">
        <p>Full user management features coming soon. Currently, users are managed through their organization settings.</p>
      </div>

      <style jsx>{`
        .admin-users {
          padding: 0;
        }

        .users-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 32px;
          gap: 24px;
        }

        .users-header h1 {
          font-size: 32px;
          font-weight: 700;
          margin: 0 0 8px 0;
          color: #1a1a1a;
        }

        .users-subtitle {
          font-size: 14px;
          color: #666;
          margin: 0;
        }

        .users-stats {
          display: flex;
          gap: 24px;
        }

        .stat {
          display: flex;
          flex-direction: column;
          gap: 4px;
          min-width: 100px;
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
        }

        .users-loading {
          padding: 40px;
          text-align: center;
          color: #666;
        }

        .filters-section {
          display: flex;
          gap: 16px;
          margin-bottom: 24px;
        }

        .search-input,
        .filter-select {
          padding: 10px 14px;
          border: 1px solid #e5e5e5;
          border-radius: 8px;
          font-size: 14px;
          background: white;
          transition: all 0.2s ease;
        }

        .search-input {
          flex: 1;
        }

        .search-input:focus {
          outline: none;
          border-color: #ff6b35;
          box-shadow: 0 0 0 3px rgba(255, 107, 53, 0.1);
        }

        .filter-select:focus {
          outline: none;
          border-color: #ff6b35;
        }

        .users-table-container {
          background: white;
          border-radius: 12px;
          border: 1px solid #e5e5e5;
          overflow: hidden;
          margin-bottom: 24px;
        }

        .users-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 14px;
        }

        .users-table th {
          background: #f9f9f9;
          padding: 14px 12px;
          text-align: left;
          font-weight: 600;
          color: #666;
          border-bottom: 1px solid #e5e5e5;
          font-size: 12px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .users-table td {
          padding: 14px 12px;
          border-bottom: 1px solid #f0f0f0;
          color: #333;
        }

        .users-table tr:hover {
          background: #fafafa;
        }

        .table-empty {
          text-align: center;
          color: #999;
          padding: 40px !important;
        }

        .email-cell {
          font-weight: 500;
        }

        .role-badge {
          color: white;
          padding: 6px 10px;
          border-radius: 4px;
          font-size: 11px;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }

        .date {
          color: #999;
          font-size: 13px;
        }

        .action {
          text-align: center;
        }

        .btn-view {
          padding: 6px 12px;
          border: 1px solid #e5e5e5;
          background: white;
          border-radius: 4px;
          font-size: 12px;
          font-weight: 600;
          color: #ff6b35;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .btn-view:hover {
          background: #ff6b35;
          color: white;
        }

        .coming-soon {
          background: #e0e7ff;
          border: 1px solid #c7d2fe;
          border-radius: 8px;
          padding: 16px;
          color: #3730a3;
          font-size: 13px;
          text-align: center;
        }

        @media (max-width: 1024px) {
          .users-header {
            flex-direction: column;
          }

          .users-stats {
            width: 100%;
            justify-content: space-around;
          }
        }

        @media (max-width: 640px) {
          .filters-section {
            flex-direction: column;
          }

          .users-table {
            font-size: 12px;
          }

          .users-table th,
          .users-table td {
            padding: 10px 8px;
          }
        }
      `}</style>
    </div>
  );
}
