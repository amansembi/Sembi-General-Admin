'use client';

import { useEffect, useState } from 'react';
import { ordersAPI } from '@/lib/api';
import { Eye, Clock, CheckCircle, Truck, XCircle, ShoppingBag } from 'lucide-react';

interface StatusConfig {
    label: string;
    icon: React.ElementType;
    color: string;
    bg: string;
}

const statusMap: Record<string, StatusConfig> = {
    PENDING: { label: 'Pending', icon: Clock, color: '#f59e0b', bg: '#fffbeb' },
    CONFIRMED: { label: 'Confirmed', icon: CheckCircle, color: '#10b981', bg: '#ecfdf5' },
    PACKED: { label: 'Packed', icon: ShoppingBag, color: '#0ea5e9', bg: '#f0f9ff' },
    OUT_FOR_DELIVERY: { label: 'Out for Delivery', icon: Truck, color: '#8b5cf6', bg: '#f5f3ff' },
    DELIVERED: { label: 'Delivered', icon: CheckCircle, color: '#059669', bg: '#f0fdf4' },
    CANCELLED: { label: 'Cancelled', icon: XCircle, color: '#ef4444', bg: '#fef2f2' },
};

interface Order {
    id: string;
    user?: { name: string };
    totalAmount: string;
    status: string;
    placedAt?: string;
    createdAt?: string;
}

export default function OrdersPage() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchOrders() {
            try {
                const response = await ordersAPI.getAll();
                setOrders(response.data.data?.orders ?? []);
            } catch (error) {
                console.error('Failed to fetch orders', error);
            } finally {
                setLoading(false);
            }
        }
        fetchOrders();
    }, []);

    const handleStatusUpdate = async (orderId: string, newStatus: string) => {
        try {
            await ordersAPI.updateStatus(orderId, newStatus);
            // Refresh orders
            const response = await ordersAPI.getAll();
            setOrders(response.data.data?.orders ?? []);
        } catch (error) {
            console.error('Failed to update status', error);
        }
    };

    return (
        <div>
            <header style={{ marginBottom: '32px' }}>
                <h2 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '8px' }}>Orders</h2>
                <p style={{ color: 'var(--text-secondary)' }}>Track and manage customer orders.</p>
            </header>

            <div className="card" style={{ overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                        <tr style={{ background: '#f8fafc', borderBottom: '1px solid var(--border)' }}>
                            <th style={{ padding: '16px 24px', fontWeight: '600', color: 'var(--text-secondary)' }}>Order ID</th>
                            <th style={{ padding: '16px 24px', fontWeight: '600', color: 'var(--text-secondary)' }}>Customer</th>
                            <th style={{ padding: '16px 24px', fontWeight: '600', color: 'var(--text-secondary)' }}>Total</th>
                            <th style={{ padding: '16px 24px', fontWeight: '600', color: 'var(--text-secondary)' }}>Status</th>
                            <th style={{ padding: '16px 24px', fontWeight: '600', color: 'var(--text-secondary)', textAlign: 'right' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan={5} style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>Loading orders...</td>
                            </tr>
                        ) : orders.length === 0 ? (
                            <tr>
                                <td colSpan={5} style={{ padding: '40px', textAlign: 'center' }}>
                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                                        <ShoppingBag size={48} color="var(--border)" />
                                        <p style={{ color: 'var(--text-secondary)' }}>No orders yet. They will appear here once placed.</p>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            orders.map((order) => {
                                const status = statusMap[order.status] || statusMap.PENDING;
                                return (
                                    <tr key={order.id} style={{ borderBottom: '1px solid var(--border)' }}>
                                        <td style={{ padding: '16px 24px', fontWeight: '600' }}>#{order.id.substring(0, 8)}</td>
                                        <td style={{ padding: '16px 24px' }}>
                                            <div style={{ fontWeight: '500' }}>{order.user?.name || 'Guest'}</div>
                                            <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{new Date(order.placedAt || order.createdAt || '').toLocaleDateString()}</div>
                                        </td>
                                        <td style={{ padding: '16px 24px', fontWeight: '600' }}>₹{order.totalAmount}</td>
                                        <td style={{ padding: '16px 24px' }}>
                                            <span style={{
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '6px',
                                                padding: '4px 12px',
                                                borderRadius: '50px',
                                                background: status.bg,
                                                color: status.color,
                                                fontSize: '12px',
                                                fontWeight: '600'
                                            }}>
                                                <status.icon size={14} />
                                                {status.label}
                                            </span>
                                        </td>
                                        <td style={{ padding: '16px 24px', textAlign: 'right' }}>
                                            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                                <select
                                                    value={order.status}
                                                    onChange={(e) => handleStatusUpdate(order.id, e.target.value)}
                                                    style={{
                                                        padding: '6px 10px',
                                                        borderRadius: '6px',
                                                        border: '1px solid var(--border)',
                                                        fontSize: '12px',
                                                        background: 'white'
                                                    }}
                                                >
                                                    {Object.keys(statusMap).map(s => (
                                                        <option key={s} value={s}>{statusMap[s].label}</option>
                                                    ))}
                                                </select>
                                                <button style={{ padding: '8px', borderRadius: '6px', background: '#f1f5f9', color: 'var(--text)' }}>
                                                    <Eye size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
