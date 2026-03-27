'use client';

import { useEffect, useState } from 'react';
import { adminAPI } from '@/lib/api';
import {
  Users,
  ShoppingBag,
  DollarSign,
  AlertTriangle
} from 'lucide-react';

interface DashboardStats {
  revenue: string;
  ordersCount: number;
  usersCount: number;
  lowStockCount: number;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const response = await adminAPI.getDashboardStats();
        setStats(response.data.data);
      } catch (error) {
        console.error('Failed to fetch stats', error);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  const statCards = [
    { label: 'Total Revenue', value: stats?.revenue || '₹0', icon: DollarSign, color: '#0ea5e9' },
    { label: 'Total Orders', value: stats?.ordersCount || '0', icon: ShoppingBag, color: '#10b981' },
    { label: 'Total Users', value: stats?.usersCount || '0', icon: Users, color: '#f59e0b' },
    { label: 'Low Stock', value: stats?.lowStockCount || '0', icon: AlertTriangle, color: '#ef4444' },
  ];

  return (
    <div>
      <header style={{ marginBottom: '32px' }}>
        <h2 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '8px' }}>Dashboard Overview</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Welcome back! Here&apos;s what&apos;s happening today.</p>
      </header>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: '24px',
        marginBottom: '40px'
      }}>
        {statCards.map((card) => (
          <div key={card.label} className="card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '14px', fontWeight: '500', marginBottom: '8px' }}>
                  {card.label}
                </p>
                <h3 style={{ fontSize: '24px', fontWeight: '700' }}>
                  {loading ? '...' : card.value}
                </h3>
              </div>
              <div style={{
                background: `${card.color}15`,
                padding: '10px',
                borderRadius: '12px',
                color: card.color
              }}>
                <card.icon size={24} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="card" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>Recent Activity</h3>
        <p style={{ color: 'var(--text-secondary)' }}>No recent activity to show.</p>
      </div>
    </div>
  );
}
