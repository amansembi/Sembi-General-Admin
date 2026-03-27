import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1';

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

apiClient.interceptors.request.use((config) => {
    if (typeof window !== 'undefined') {
        const token = localStorage.getItem('admin_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    }
    return config;
});

export const authAPI = {
    login: (credentials: Record<string, string>) => apiClient.post('/auth/login', credentials),
};

export interface CategoryData {
    name: string;
    slug?: string;
    imageUrl?: string;
    parentId?: string;
    sortOrder?: number;
    isActive?: boolean;
}

export const categoriesAPI = {
    getAll: () => apiClient.get('/categories'),
    create: (data: CategoryData) => apiClient.post('/categories', data),
    update: (id: string, data: Partial<CategoryData>) => apiClient.put(`/categories/${id}`, data),
    delete: (id: string) => apiClient.delete(`/categories/${id}`),
};

export interface ProductData {
    name: string;
    description?: string;
    categoryId: string;
    price: number | string;
    imageUrl?: string;
    isActive?: boolean;
    stockQuantity?: number;
    lowStockThreshold?: number;
}

export const productsAPI = {
    getAll: (params?: { includeInactive?: boolean }) =>
        apiClient.get('/products', { params: params?.includeInactive ? { includeInactive: 'true' } : undefined }),
    getById: (id: string) => apiClient.get(`/products/${id}`),
    create: (data: ProductData) => apiClient.post('/products', data),
    update: (id: string, data: Partial<ProductData>) => apiClient.put(`/products/${id}`, data),
    delete: (id: string) => apiClient.delete(`/products/${id}`),
    updateInventory: (id: string, data: { quantity: number; lowStockThreshold?: number }) =>
        apiClient.patch(`/products/${id}/inventory`, data),
};

export const uploadAPI = {
    image: (file: File) => {
        const formData = new FormData();
        formData.append('image', file);
        return apiClient.post('/upload/image', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
    },
};

export const ordersAPI = {
    getAll: () => apiClient.get('/orders/admin/all'),
    updateStatus: (id: string, status: string) => apiClient.patch(`/orders/admin/${id}/status`, { status }),
};

export const adminAPI = {
    getDashboardStats: () => apiClient.get('/admin/dashboard'),
};

export default apiClient;
