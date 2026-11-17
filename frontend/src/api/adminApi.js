import api from './apiClient'

export const getStats = async () => (await api.get('/admin/stats')).data;
export const getAllOrders = async (status) =>
    (await api.get('/admin/orders', { params: status && status !== 'all' ? { status } : {} })).data.orders;
export const updateOrderStatus = async (id, status) => (await api.put(`/admin/orders/${id}/status`, { status })).data;
export const getAllReviews = async (status) =>
    (await api.get('/admin/reviews', { params: status && status !== 'all' ? { status } : {} })).data.reviews;
export const updateReviewStatus = async (id, status) =>
    (await api.patch(`/admin/reviews/${id}/status`, { status })).data;
export const deleteReview = async (id) => (await api.delete(`/admin/reviews/${id}`)).data;
