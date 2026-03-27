'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    Package,
    ListTree,
    ShoppingCart,
    LogOut,
    Store
} from 'lucide-react';

const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard, href: '/' },
    { name: 'Categories', icon: ListTree, href: '/categories' },
    { name: 'Products', icon: Package, href: '/products' },
    { name: 'Orders', icon: ShoppingCart, href: '/orders' },
];

export default function Sidebar() {
    const pathname = usePathname();

    return (
        <aside className="sidebar">
            <div style={{ marginBottom: '40px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                    background: 'var(--primary)',
                    padding: '8px',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                }}>
                    <Store size={24} color="white" />
                </div>
                <h1 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--primary)' }}>Sembi Admin</h1>
            </div>

            <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
                {navItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.name}
                            href={item.href}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                                padding: '12px 16px',
                                borderRadius: '8px',
                                color: isActive ? 'var(--primary)' : 'var(--text-secondary)',
                                background: isActive ? '#f0fdf4' : 'transparent',
                                fontWeight: isActive ? '600' : '500',
                                transition: 'all 0.2s',
                            }}
                        >
                            <item.icon size={20} />
                            {item.name}
                        </Link>
                    );
                })}
            </nav>

            <button
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px 16px',
                    borderRadius: '8px',
                    color: '#ef4444',
                    background: 'transparent',
                    marginTop: 'auto',
                    fontWeight: '500'
                }}
                onClick={() => {
                    localStorage.removeItem('admin_token');
                    window.location.href = '/login';
                }}
            >
                <LogOut size={20} />
                Logout
            </button>
        </aside>
    );
}
