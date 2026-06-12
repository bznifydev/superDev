/**
 * Client Dashboard - Settings Page
 * Manage account, organization, and preferences
 */

'use client';

import { useSession } from '@auth0/nextjs-auth0/client';
import { useEffect, useState } from 'react';

interface OrgSettings {
  name: string;
  region: string;
  users: Array<{ email: string; role: string; createdAt: string }>;
}

export default function Settings() {
  const { user } = useSession();
  const [orgData, setOrgData] = useState<OrgSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingOrg, setEditingOrg] = useState(false);
  const [formData, setFormData] = useState({ name: '', region: '' });

  useEffect(() => {
    fetchOrgData();
  }, []);

  const fetchOrgData = async () => {
    try {
      const response = await fetch('/api/client/organization');
      if (!response.ok) throw new Error('Failed to fetch organization data');
      const data = await response.json();
      setOrgData(data.organization);
      setFormData({
        name: data.organization.name,
        region: data.organization.region
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveOrg = async (e: any) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/client/organization', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!response.ok) throw new Error('Failed to update organization');
      
      setEditingOrg(false);
      fetchOrgData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    }
  };

  return (
    <div className="settings-page">
      <div className="page-header">
        <h1>Settings</h1>
        <p className="page-subtitle">Manage your account and organization</p>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {loading ? (
        <p className="loading-text">Loading settings...</p>
      ) : (
        <>
          {/* Account Section */}
          <section className="settings-section">
            <h2>Your Account</h2>
            <div className="setting-item">
              <div className="setting-label">Email Address</div>
              <div className="setting-value">{user?.email}</div>
              <p className="setting-hint">Your primary login email</p>
            </div>
            <div className="setting-item">
              <div className="setting-label">Account Type</div>
              <div className="setting-value">Free Plan</div>
              <p className="setting-hint">
                Current plan: 3 evaluations per month
              </p>
            </div>
          </section>

          {/* Organization Section */}
          {orgData && (
            <section className="settings-section">
              <div className="section-header">
                <h2>Organization</h2>
                {!editingOrg && (
                  <button
                    onClick={() => setEditingOrg(true)}
                    className="btn-edit"
                  >
                    Edit
                  </button>
                )}
              </div>

              {editingOrg ? (
                <form onSubmit={handleSaveOrg} className="edit-form">
                  <div className="form-group">
                    <label htmlFor="org-name">Organization Name</label>
                    <input
                      id="org-name"
                      type="text"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData(prev => ({ ...prev, name: e.target.value }))
                      }
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="org-region">Region</label>
                    <select
                      id="org-region"
                      value={formData.region}
                      onChange={(e) =>
                        setFormData(prev => ({ ...prev, region: e.target.value }))
                      }
                      required
                    >
                      <option value="US">United States</option>
                      <option value="EU">Europe</option>
                    </select>
                  </div>

                  <div className="form-buttons">
                    <button
                      type="button"
                      onClick={() => setEditingOrg(false)}
                      className="btn-cancel"
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn-save">
                      Save Changes
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="setting-item">
                    <div className="setting-label">Organization Name</div>
                    <div className="setting-value">{orgData.name}</div>
                  </div>
                  <div className="setting-item">
                    <div className="setting-label">Region</div>
                    <div className="setting-value">
                      {orgData.region === 'US' ? '🇺🇸 United States' : '🇪🇺 Europe'}
                    </div>
                  </div>
                </>
              )}
            </section>
          )}

          {/* Team Section */}
          {orgData && (
            <section className="settings-section">
              <div className="section-header">
                <h2>Team Members</h2>
                <button className="btn-invite">Invite Team Member</button>
              </div>

              {orgData.users.length === 0 ? (
                <p className="empty-text">No team members yet</p>
              ) : (
                <div className="team-list">
                  {orgData.users.map((member, idx) => (
                    <div key={idx} className="team-member">
                      <div className="member-avatar">
                        {member.email[0].toUpperCase()}
                      </div>
                      <div className="member-info">
                        <p className="member-email">{member.email}</p>
                        <p className="member-role">{member.role.toUpperCase()}</p>
                      </div>
                      <p className="member-date">
                        Joined {new Date(member.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Danger Zone */}
          <section className="settings-section danger-zone">
            <h2>Danger Zone</h2>
            <div className="danger-item">
              <div>
                <p className="danger-title">Delete Account</p>
                <p className="danger-description">
                  Permanently delete your account and all associated data
                </p>
              </div>
              <button className="btn-danger">Delete</button>
            </div>
          </section>
        </>
      )}

      <style jsx>{`
        .settings-page {
          padding: 0;
          max-width: 800px;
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

        .loading-text {
          text-align: center;
          color: #666;
          padding: 40px;
        }

        .settings-section {
          background: white;
          border-radius: 12px;
          border: 1px solid #e5e5e5;
          padding: 24px;
          margin-bottom: 24px;
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .settings-section h2 {
          font-size: 18px;
          font-weight: 600;
          margin: 0 0 20px 0;
          color: #1a1a1a;
        }

        .setting-item {
          padding: 16px 0;
          border-bottom: 1px solid #f0f0f0;
        }

        .setting-item:last-child {
          border-bottom: none;
        }

        .setting-label {
          font-size: 12px;
          color: #999;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 8px;
          font-weight: 600;
        }

        .setting-value {
          font-size: 16px;
          color: #1a1a1a;
          font-weight: 500;
          margin-bottom: 4px;
        }

        .setting-hint {
          font-size: 13px;
          color: #999;
          margin: 0;
        }

        /* Edit Form */
        .edit-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .form-group label {
          font-size: 14px;
          font-weight: 600;
          color: #1a1a1a;
        }

        .form-group input,
        .form-group select {
          padding: 10px 12px;
          border: 1px solid #e5e5e5;
          border-radius: 6px;
          font-size: 14px;
          font-family: inherit;
          transition: all 0.2s ease;
        }

        .form-group input:focus,
        .form-group select:focus {
          outline: none;
          border-color: #ff6b35;
          box-shadow: 0 0 0 3px rgba(255, 107, 53, 0.1);
        }

        .form-buttons {
          display: flex;
          gap: 12px;
          justify-content: flex-end;
          padding-top: 12px;
        }

        .btn-edit,
        .btn-invite,
        .btn-save,
        .btn-cancel,
        .btn-danger {
          padding: 10px 16px;
          border: none;
          border-radius: 6px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .btn-edit,
        .btn-invite {
          background: #e0e7ff;
          color: #3730a3;
        }

        .btn-edit:hover,
        .btn-invite:hover {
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
          background: #f5f5f5;
          color: #1a1a1a;
          border: 1px solid #e5e5e5;
        }

        .btn-cancel:hover {
          background: #e5e5e5;
        }

        /* Team */
        .team-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .team-member {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 16px;
          background: #f9f9f9;
          border-radius: 8px;
          border: 1px solid #e5e5e5;
        }

        .member-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: #ff6b35;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          flex-shrink: 0;
        }

        .member-info {
          flex: 1;
        }

        .member-email {
          font-size: 14px;
          font-weight: 600;
          color: #1a1a1a;
          margin: 0 0 4px 0;
        }

        .member-role {
          font-size: 12px;
          color: #999;
          margin: 0;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .member-date {
          font-size: 12px;
          color: #999;
          margin: 0;
          white-space: nowrap;
        }

        .empty-text {
          text-align: center;
          color: #999;
          padding: 20px;
          margin: 0;
        }

        /* Danger Zone */
        .danger-zone {
          border-color: #fee2e2;
          background: #fffbfb;
        }

        .danger-zone h2 {
          color: #991b1b;
        }

        .danger-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
        }

        .danger-title {
          font-size: 14px;
          font-weight: 600;
          color: #1a1a1a;
          margin: 0 0 4px 0;
        }

        .danger-description {
          font-size: 13px;
          color: #666;
          margin: 0;
        }

        .btn-danger {
          background: #ef4444;
          color: white;
          padding: 10px 16px;
          border: none;
          border-radius: 6px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .btn-danger:hover {
          background: #dc2626;
        }

        @media (max-width: 768px) {
          .section-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 12px;
          }

          .btn-invite {
            width: 100%;
          }

          .danger-item {
            flex-direction: column;
            align-items: flex-start;
          }

          .btn-danger {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}
