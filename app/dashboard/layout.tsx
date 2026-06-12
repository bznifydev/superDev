/**
 * Client Dashboard Layout
 * Shared layout for authenticated users with navigation sidebar
 */

'use client';

import Link from 'next/link';
import { useSession } from '@auth0/nextjs-auth0/client';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useSession();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/api/auth/login');
    }
  }, [user, isLoading, router]);

  if (isLoading || !user) {
    return (
      <div className="dashboard-loading">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className={`dashboard-sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <h1 className="sidebar-logo">💡 Evaluator</h1>
          <button
            className="sidebar-toggle"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            ☰
          </button>
        </div>

        <nav className="dashboard-nav">
          <Link href="/dashboard" className="nav-item">
            <span className="nav-icon">📊</span>
            <span className="nav-label">Overview</span>
          </Link>
          <Link href="/dashboard/evaluations" className="nav-item">
            <span className="nav-icon">💡</span>
            <span className="nav-label">My Evaluations</span>
          </Link>
          <Link href="/dashboard/new" className="nav-item nav-item-cta">
            <span className="nav-icon">➕</span>
            <span className="nav-label">New Evaluation</span>
          </Link>
          <Link href="/dashboard/analytics" className="nav-item">
            <span className="nav-icon">📈</span>
            <span className="nav-label">Analytics</span>
          </Link>
          <Link href="/dashboard/settings" className="nav-item">
            <span className="nav-icon">⚙️</span>
            <span className="nav-label">Settings</span>
          </Link>
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">{user.email?.[0].toUpperCase()}</div>
            <div className="user-details">
              <p className="user-email">{user.email}</p>
              <p className="user-role">Member</p>
            </div>
          </div>
          <Link href="/api/auth/logout" className="logout-btn">
            Logout
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="dashboard-main">
        <div className="dashboard-content">
          {children}
        </div>
      </main>

      <style jsx>{`
        .dashboard-layout {
          display: flex;
          min-height: 100vh;
          background: #FFF5E6;
        }

        .dashboard-loading {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          font-size: 16px;
          color: #666;
        }

        .dashboard-sidebar {
          width: 280px;
          background: white;
          border-right: 1px solid #e5e5e5;
          display: flex;
          flex-direction: column;
          position: fixed;
          height: 100vh;
          overflow-y: auto;
          transition: all 0.3s ease;
          z-index: 1000;
        }

        .sidebar-header {
          padding: 24px 16px;
          border-bottom: 1px solid #e5e5e5;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .sidebar-logo {
          font-size: 18px;
          font-weight: 700;
          margin: 0;
          color: #1a1a1a;
        }

        .sidebar-toggle {
          display: none;
          background: none;
          border: none;
          font-size: 20px;
          cursor: pointer;
        }

        .dashboard-nav {
          flex: 1;
          padding: 20px 8px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .nav-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          color: #666;
          text-decoration: none;
          border-radius: 8px;
          transition: all 0.2s ease;
          border-left: 3px solid transparent;
        }

        .nav-item:hover {
          background: #f5f5f5;
          color: #ff6b35;
          border-left-color: #ff6b35;
        }

        .nav-item-cta {
          background: #ff6b35;
          color: white;
          border-left-color: #ff6b35;
        }

        .nav-item-cta:hover {
          background: #e55a24;
          border-left-color: #e55a24;
        }

        .nav-icon {
          font-size: 18px;
          width: 24px;
          text-align: center;
        }

        .nav-label {
          font-size: 14px;
          font-weight: 500;
        }

        .sidebar-footer {
          padding: 16px;
          border-top: 1px solid #e5e5e5;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .user-info {
          display: flex;
          gap: 12px;
          align-items: center;
        }

        .user-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: #ff6b35;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 16px;
        }

        .user-details {
          flex: 1;
          min-width: 0;
        }

        .user-email {
          font-size: 12px;
          color: #333;
          margin: 0;
          font-weight: 600;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .user-role {
          font-size: 11px;
          color: #999;
          margin: 2px 0 0 0;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .logout-btn {
          display: block;
          padding: 10px 12px;
          background: #f5f5f5;
          color: #666;
          text-decoration: none;
          border-radius: 6px;
          font-size: 13px;
          font-weight: 600;
          text-align: center;
          transition: all 0.2s ease;
          border: 1px solid #e5e5e5;
        }

        .logout-btn:hover {
          background: #e5e5e5;
          color: #1a1a1a;
        }

        .dashboard-main {
          flex: 1;
          margin-left: 280px;
          padding: 32px;
          overflow-y: auto;
        }

        .dashboard-content {
          max-width: 1400px;
          margin: 0 auto;
        }

        /* Responsive */
        @media (max-width: 1024px) {
          .dashboard-sidebar {
            width: 240px;
          }

          .dashboard-main {
            margin-left: 240px;
            padding: 24px;
          }
        }

        @media (max-width: 768px) {
          .dashboard-sidebar {
            position: fixed;
            left: 0;
            top: 0;
            width: 260px;
            max-width: 100%;
            transform: translateX(-100%);
            box-shadow: 2px 0 8px rgba(0, 0, 0, 0.15);
            transition: transform 0.3s ease;
          }

          .dashboard-sidebar.open {
            transform: translateX(0);
          }

          .sidebar-toggle {
            display: block;
          }

          .dashboard-main {
            margin-left: 0;
            padding: 16px;
          }

          .dashboard-content {
            max-width: 100%;
          }
        }

        @media (max-width: 640px) {
          .sidebar-logo {
            font-size: 16px;
          }

          .nav-label {
            font-size: 13px;
          }

          .user-email {
            font-size: 11px;
          }
        }
      `}</style>
    </div>
  );
}
