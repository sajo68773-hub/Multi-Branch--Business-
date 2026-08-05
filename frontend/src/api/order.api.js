import api from "./axios";

export const listOrders = (branchId) => api.get("/orders", { params: { branchId } });
export const createOrder = (payload) => api.post("/orders", payload);
export const getOrder = (id) => api.get(`/orders/${id}`);
export const getInvoice = (id) => api.get(`/orders/${id}/invoice`);
export const cancelOrder = (id) => api.patch(`/orders/${id}/cancel`);
export const recordPayment = (id, payload) => api.post(`/orders/${id}/payments`, payload);
