'use client';

import { useEffect, useState } from 'react';
import { productsAPI, categoriesAPI, uploadAPI } from '@/lib/api';
import { Plus, Edit2, Trash2, Box, Package, X } from 'lucide-react';

interface Product {
    id: string;
    name: string;
    description?: string;
    imageUrl?: string;
    price: number;
    categoryId?: string;
    category?: { id: string; name: string };
    inventory?: { quantity: number; lowStockThreshold: number };
}

interface Category {
    id: string;
    name: string;
    children?: Category[];
}

const emptyForm = {
    name: '',
    description: '',
    categoryId: '',
    price: '',
    imageUrl: '',
    stockQuantity: '0',
    lowStockThreshold: '10',
};

export default function ProductsPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState<'add' | 'edit' | null>(null);
    const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);

    const fetchProducts = async () => {
        try {
            const res = await productsAPI.getAll({ includeInactive: true });
            const data = res.data?.data;
            setProducts(data?.products ?? []);
        } catch (e) {
            console.error('Failed to fetch products', e);
        } finally {
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const res = await categoriesAPI.getAll();
            const data = res.data?.data ?? res.data;
            const raw = Array.isArray(data) ? data : [];
            const flat = raw.flatMap((c: Category & { children?: Category[] }) =>
                [c, ...(c.children || [])]
            );
            setCategories(flat);
        } catch (e) {
            console.error('Failed to fetch categories', e);
        }
    };

    useEffect(() => {
        fetchProducts();
        fetchCategories();
    }, []);

    const openAdd = () => {
        setForm(emptyForm);
        setEditingId(null);
        setModalOpen('add');
    };

    const openEdit = async (product: Product) => {
        setEditingId(product.id);
        setForm({
            name: product.name,
            description: product.description ?? '',
            categoryId: product.categoryId ?? product.category?.id ?? '',
            price: String(product.price),
            imageUrl: product.imageUrl ?? '',
            stockQuantity: String(product.inventory?.quantity ?? 0),
            lowStockThreshold: String(product.inventory?.lowStockThreshold ?? 10),
        });
        setModalOpen('edit');
    };

    const closeModal = () => {
        setModalOpen(null);
        setEditingId(null);
        setForm(emptyForm);
    };

    const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploading(true);
        try {
            const res = await uploadAPI.image(file);
            const url = res.data?.data?.imageUrl ?? res.data?.imageUrl;
            if (url) setForm((f) => ({ ...f, imageUrl: url }));
        } catch (err) {
            console.error('Upload failed', err);
            alert('Image upload failed');
        } finally {
            setUploading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const payload = {
            name: form.name.trim(),
            description: form.description.trim() || undefined,
            categoryId: form.categoryId || undefined,
            price: parseFloat(form.price) || 0,
            imageUrl: form.imageUrl || undefined,
            stockQuantity: parseInt(form.stockQuantity, 10) || 0,
            lowStockThreshold: parseInt(form.lowStockThreshold, 10) || 10,
        };
        if (!payload.name || !payload.categoryId || payload.price <= 0) {
            alert('Please fill name, category, and price');
            return;
        }
        try {
            if (modalOpen === 'add') {
                await productsAPI.create(payload);
                alert('Product created');
            } else if (editingId) {
                await productsAPI.update(editingId, {
                    name: payload.name,
                    description: payload.description,
                    categoryId: payload.categoryId,
                    price: payload.price,
                    imageUrl: payload.imageUrl,
                });
                await productsAPI.updateInventory(editingId, {
                    quantity: payload.stockQuantity,
                    lowStockThreshold: payload.lowStockThreshold,
                });
                alert('Product updated');
            }
            closeModal();
            fetchProducts();
        } catch (err: unknown) {
            const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Operation failed';
            alert(msg);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this product?')) return;
        try {
            await productsAPI.delete(id);
            setDeleteConfirm(null);
            fetchProducts();
        } catch (err: unknown) {
            const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Delete failed';
            alert(msg);
        }
    };

    const getImageUrl = (url?: string) => {
        if (!url) return null;
        if (url.startsWith('http')) return url;
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
        const base = apiUrl.replace(/\/api\/v1\/?$/, '') || 'http://localhost:3000';
        return url.startsWith('/') ? `${base}${url}` : `${base}/${url}`;
    };

    return (
        <div>
            <header style={{ marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h2 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '8px' }}>Products</h2>
                    <p style={{ color: 'var(--text-secondary)' }}>Manage your inventory and product listings.</p>
                </div>
                <button className="btn btn-primary" onClick={openAdd}>
                    <Plus size={20} />
                    Add Product
                </button>
            </header>

            <div className="card" style={{ overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                        <tr style={{ background: '#f8fafc', borderBottom: '1px solid var(--border)' }}>
                            <th style={{ padding: '16px 24px', fontWeight: '600', color: 'var(--text-secondary)' }}>Product</th>
                            <th style={{ padding: '16px 24px', fontWeight: '600', color: 'var(--text-secondary)' }}>Category</th>
                            <th style={{ padding: '16px 24px', fontWeight: '600', color: 'var(--text-secondary)' }}>Price</th>
                            <th style={{ padding: '16px 24px', fontWeight: '600', color: 'var(--text-secondary)' }}>Stock</th>
                            <th style={{ padding: '16px 24px', fontWeight: '600', color: 'var(--text-secondary)', textAlign: 'right' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan={5} style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>Loading products...</td>
                            </tr>
                        ) : products.length === 0 ? (
                            <tr>
                                <td colSpan={5} style={{ padding: '40px', textAlign: 'center' }}>
                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                                        <Package size={48} color="var(--border)" />
                                        <p style={{ color: 'var(--text-secondary)' }}>No products found. Add some to get started.</p>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            products.map((product) => (
                                <tr key={product.id} style={{ borderBottom: '1px solid var(--border)' }}>
                                    <td style={{ padding: '16px 24px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div style={{
                                                width: '40px',
                                                height: '40px',
                                                background: '#f1f5f9',
                                                borderRadius: '6px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                overflow: 'hidden'
                                            }}>
                                                {product.imageUrl ? (
                                                    <img src={getImageUrl(product.imageUrl) ?? ''} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                ) : (
                                                    <Box size={18} color="var(--text-secondary)" />
                                                )}
                                            </div>
                                            <div>
                                                <div style={{ fontWeight: '600' }}>{product.name}</div>
                                                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{product.id.substring(0, 8)}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td style={{ padding: '16px 24px' }}>
                                        <span style={{
                                            padding: '4px 10px',
                                            borderRadius: '50px',
                                            background: '#f1f5f9',
                                            fontSize: '12px',
                                            fontWeight: '500'
                                        }}>
                                            {product.category?.name || 'Uncategorized'}
                                        </span>
                                    </td>
                                    <td style={{ padding: '16px 24px', fontWeight: '600' }}>₹{Number(product.price).toFixed(2)}</td>
                                    <td style={{ padding: '16px 24px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <div style={{
                                                width: '8px',
                                                height: '8px',
                                                borderRadius: '50%',
                                                background: (product.inventory?.quantity || 0) > 10 ? 'var(--success)' : '#f59e0b'
                                            }} />
                                            {product.inventory?.quantity ?? 0}
                                        </div>
                                    </td>
                                    <td style={{ padding: '16px 24px', textAlign: 'right' }}>
                                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                            <button
                                                className="btn"
                                                style={{ padding: '8px', borderRadius: '6px', background: '#f1f5f9', color: 'var(--text)' }}
                                                onClick={() => openEdit(product)}
                                            >
                                                <Edit2 size={16} />
                                            </button>
                                            <button
                                                style={{ padding: '8px', borderRadius: '6px', background: '#fef2f2', color: '#ef4444' }}
                                                onClick={() => setDeleteConfirm(product.id)}
                                            >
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

            {/* Add/Edit Modal */}
            {modalOpen && (
                <div style={{
                    position: 'fixed',
                    inset: 0,
                    background: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 100,
                }} onClick={closeModal}>
                    <div style={{
                        background: 'white',
                        borderRadius: '16px',
                        padding: '32px',
                        maxWidth: '480px',
                        width: '90%',
                        maxHeight: '90vh',
                        overflow: 'auto',
                    }} onClick={(e) => e.stopPropagation()}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                            <h3 style={{ fontSize: '20px', fontWeight: '700' }}>
                                {modalOpen === 'add' ? 'Add Product' : 'Edit Product'}
                            </h3>
                            <button onClick={closeModal} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                                <X size={24} />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '6px' }}>Name *</label>
                                <input
                                    type="text"
                                    value={form.name}
                                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                                    required
                                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border)' }}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '6px' }}>Description</label>
                                <textarea
                                    value={form.description}
                                    onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                                    rows={2}
                                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border)' }}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '6px' }}>Category *</label>
                                <select
                                    value={form.categoryId}
                                    onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
                                    required
                                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border)' }}
                                >
                                    <option value="">Select category</option>
                                    {categories.map((c) => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '6px' }}>Price (₹) *</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={form.price}
                                    onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                                    required
                                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border)' }}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '6px' }}>Product Image</label>
                                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageChange}
                                        disabled={uploading}
                                        style={{ fontSize: '14px' }}
                                    />
                                    {uploading && <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Uploading...</span>}
                                </div>
                                {form.imageUrl && (
                                    <div style={{ marginTop: '8px' }}>
                                        <img src={getImageUrl(form.imageUrl) ?? ''} alt="Preview" style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '8px' }} />
                                    </div>
                                )}
                            </div>
                            {modalOpen === 'add' && (
                                <>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '6px' }}>Stock Quantity</label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={form.stockQuantity}
                                            onChange={(e) => setForm((f) => ({ ...f, stockQuantity: e.target.value }))}
                                            style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border)' }}
                                        />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '6px' }}>Low Stock Threshold</label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={form.lowStockThreshold}
                                            onChange={(e) => setForm((f) => ({ ...f, lowStockThreshold: e.target.value }))}
                                            style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border)' }}
                                        />
                                    </div>
                                </>
                            )}
                            {modalOpen === 'edit' && (
                                <>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '6px' }}>Stock Quantity</label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={form.stockQuantity}
                                            onChange={(e) => setForm((f) => ({ ...f, stockQuantity: e.target.value }))}
                                            style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border)' }}
                                        />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '6px' }}>Low Stock Threshold</label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={form.lowStockThreshold}
                                            onChange={(e) => setForm((f) => ({ ...f, lowStockThreshold: e.target.value }))}
                                            style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border)' }}
                                        />
                                    </div>
                                </>
                            )}
                            <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                                <button type="button" className="btn" style={{ flex: 1, background: '#f1f5f9' }} onClick={closeModal}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                                    {modalOpen === 'add' ? 'Create' : 'Update'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete confirmation */}
            {deleteConfirm && (
                <div style={{
                    position: 'fixed',
                    inset: 0,
                    background: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 100,
                }} onClick={() => setDeleteConfirm(null)}>
                    <div style={{
                        background: 'white',
                        borderRadius: '16px',
                        padding: '24px',
                        maxWidth: '400px',
                        width: '90%',
                    }} onClick={(e) => e.stopPropagation()}>
                        <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '12px' }}>Delete Product?</h3>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '20px' }}>This action cannot be undone.</p>
                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                            <button className="btn" style={{ background: '#f1f5f9' }} onClick={() => setDeleteConfirm(null)}>Cancel</button>
                            <button className="btn" style={{ background: '#ef4444', color: 'white' }} onClick={() => handleDelete(deleteConfirm)}>Delete</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
