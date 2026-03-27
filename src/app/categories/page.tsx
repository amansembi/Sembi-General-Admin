'use client';

import { useEffect, useState } from 'react';
import { categoriesAPI } from '@/lib/api';
import { Plus, Edit2, Trash2, FolderPlus, ListTree } from 'lucide-react';

interface Category {
    id: string;
    name: string;
    imageUrl?: string;
}

export default function CategoriesPage() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchCategories() {
            try {
                const response = await categoriesAPI.getAll();
                setCategories(response.data.data);
            } catch (error) {
                console.error('Failed to fetch categories', error);
            } finally {
                setLoading(false);
            }
        }
        fetchCategories();
    }, []);

    return (
        <div>
            <header style={{ marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h2 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '8px' }}>Categories</h2>
                    <p style={{ color: 'var(--text-secondary)' }}>Manage your store's product categories.</p>
                </div>
                <button className="btn btn-primary">
                    <Plus size={20} />
                    Add Category
                </button>
            </header>

            <div className="card" style={{ overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                        <tr style={{ background: '#f8fafc', borderBottom: '1px solid var(--border)' }}>
                            <th style={{ padding: '16px 24px', fontWeight: '600', color: 'var(--text-secondary)' }}>Image</th>
                            <th style={{ padding: '16px 24px', fontWeight: '600', color: 'var(--text-secondary)' }}>Name</th>
                            <th style={{ padding: '16px 24px', fontWeight: '600', color: 'var(--text-secondary)' }}>ID</th>
                            <th style={{ padding: '16px 24px', fontWeight: '600', color: 'var(--text-secondary)', textAlign: 'right' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan={4} style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>Loading categories...</td>
                            </tr>
                        ) : categories.length === 0 ? (
                            <tr>
                                <td colSpan={4} style={{ padding: '40px', textAlign: 'center' }}>
                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                                        <FolderPlus size={48} color="var(--border)" />
                                        <p style={{ color: 'var(--text-secondary)' }}>No categories found. Start by adding one!</p>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            categories.map((category) => (
                                <tr key={category.id} style={{ borderBottom: '1px solid var(--border)' }}>
                                    <td style={{ padding: '16px 24px' }}>
                                        <div style={{
                                            width: '48px',
                                            height: '48px',
                                            background: '#f1f5f9',
                                            borderRadius: '8px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            overflow: 'hidden'
                                        }}>
                                            {category.imageUrl ? (
                                                <img src={category.imageUrl} alt={category.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                            ) : (
                                                <ListTree size={20} color="var(--text-secondary)" />
                                            )}
                                        </div>
                                    </td>
                                    <td style={{ padding: '16px 24px', fontWeight: '500' }}>{category.name}</td>
                                    <td style={{ padding: '16px 24px', color: 'var(--text-secondary)', fontSize: '14px' }}>{category.id}</td>
                                    <td style={{ padding: '16px 24px', textAlign: 'right' }}>
                                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                            <button style={{ padding: '8px', borderRadius: '6px', background: '#f1f5f9', color: 'var(--text)' }}>
                                                <Edit2 size={16} />
                                            </button>
                                            <button style={{ padding: '8px', borderRadius: '6px', background: '#fef2f2', color: '#ef4444' }}>
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
