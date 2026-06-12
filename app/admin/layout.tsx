/**
 * Admin Dashboard Layout
 * Shared layout for all admin pages with navigation sidebar
 */

'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Verify admin access on mount
    const checkAdminAccess = async () => {
      try {
        const response = await fetch('/api/admin/dashboard');
        if (response.status === 403) {
          router.push('/');
        }
        setIsLoading(false);
      } catch (error) {
        setIsLoading(false);
      }
    };

    checkAdminAccess();
  }, [router]);

  if (isLoading) {
    return (
      <div className="admin-loading-container">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="admin-layout">
      {/* Sidebar Navigation */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar-header">
          <h1 className="admin-logo">Evaluator</h1>
          <p className="admin-subtitle">Admin Panel</p>
        </div>

        <nav className="admin-nav">
          <Link href="/admin" className="admin-nav-item">
            <span className="admin-nav-icon">📊</span>
            <span>Dashboard</span>
          </Link>
          <Link href="/admin/organizations" className="admin-nav-item">
            <span className="admin-nav-icon">🏢</span>
            <span>Organizations</span>
          </Link>
          <Link href="/admin/analytics" className="admin-nav-item">
            <span className="admin-nav-icon">📈</span>
            <span>Analytics</span>
          </Link>
          <Link href="/admin/users" className="admin-nav-item">
            <span className="admin-nav-icon">👥</span>
            <span>Users</span>
          </Link>
          <Link href="/admin/activity" className="admin-nav-item">
            <span className="admin-nav-icon">📋</span>
            <span>Activity Log</span>
          </Link>
        </nav>

        <div className="admin-sidebar-footer">
          <Link href="/api/auth/logout" className="admin-logout">
            Logout
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="admin-main">
        <div className="admin-content">
          {children}
        </div>
      </main>

      <style jsx>{`
        .admin-layout {
          display: flex;
          min-height: 100vh;
          background: #f5f5f5;
        }

        .admin-sidebar {
          width: 260px;
          background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
          color: white;
          display: flex;
          flex-direction: column;
          border-right: 1px solid #0f3460;
          position: fixed;
          height: 100vh;
          overflow-y: auto;
        }

        .admin-sidebar-header {
          padding: 24px 16px;
          border-bottom: 1px solid #0f3460;
        }

        .admin-logo {
          font-size: 20px;
          font-weight: 700;
          margin: 0;
          color: #ff6b35;
        }

        .admin-subtitle {
          font-size: 12px;
          color: #a0a0a0;
          margin: 4px 0 0 0;
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .admin-nav {
          flex: 1;
          padding: 20px 0;
          display: flex;
          flex-direction: column;
        }

        .admin-nav-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          color: #b0b0b0;
          text-decoration: none;
          font-size: 14px;
          font-weight: 500;
          transition: all 0.2s ease;
          border-left: 3px solid transparent;
        }

        .admin-nav-item:hover {
          background: rgba(255, 107, 53, 0.1);
          color: #ff6b35;
          border-left-color: #ff6b35;
        }

        .admin-nav-item.active {
          background: rgba(255, 107, 53, 0.15);
          color: #ff6b35;
          border-left-color: #ff6b35;
        }

        .admin-nav-icon {
          font-size: 16px;
          width: 24px;
          text-align: center;
        }

        .admin-sidebar-footer {
          padding: 16px;
          border-top: 1px solid #0f3460;
        }

        .admin-logout {
          display: block;
          padding: 10px 12px;
          background: #ff6b35;
          color: white;
          border-radius: 6px;
          text-align: center;
          text-decoration: none;
          font-size: 13px;
          font-weight: 600;
          transition: all 0.2s ease;
        }

        .admin-logout:hover {
          background: #e55a24;
          transform: translateY(-2px);
        }

        .admin-main {
          flex: 1;
          margin-left: 260px;
          padding: 32px;
        }

        .admin-content {
          max-width: 1400px;
          margin: 0 auto;
        }

        .admin-loading-container {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          background: #f5f5f5;
          font-size: 16px;
        }

        @media (max-width: 768px) {
          .admin-layout {
            flex-direction: column;
          }

          .admin-sidebar {
            position: static;
            width: 100%;
            height: auto;
            flex-direction: row;
            align-items: center;
            justify-content: space-between;
          }

          .admin-sidebar-header {
            padding: 16px;
          }

          .admin-nav {
            flex-direction: row;
            padding: 0;
            gap: 0;
          }

          .admin-nav-item {
            padding: 12px 12px;
          }

          .admin-main {
            margin-left: 0;
            padding: 16px;
          }

          .admin-sidebar-footer {
            display: none;
          }
        }
      `}</style>
    </div>
  );
}
