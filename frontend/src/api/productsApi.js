import api from './apiClient'

export const getAllProducts = async (params = {}) => {
    const response = await api.get('/products', { params });
    return response.data;
}

export const getProductById = async (id) => (await api.get(`/products/${id}`)).data;
export const getCategories = async () => (await api.get('/products/categories')).data.categories;
export const getProductReviews = async (productId) => (await api.get(`/products/${productId}/reviews`)).data;
export const createProductReview = async (productId, data) => (await api.post(`/products/${productId}/reviews`, data)).data;
export const updateReview = async (reviewId, data) => (await api.put(`/reviews/${reviewId}`, data)).data;
export const deleteReview = async (reviewId) => (await api.delete(`/reviews/${reviewId}`)).data;

// Admin
export const createProduct = async (data) => (await api.post('/products', data)).data;
export const updateProduct = async (id, data) => (await api.put(`/products/${id}`, data)).data;
export const deleteProduct = async (id) => (await api.delete(`/products/${id}`)).data;
