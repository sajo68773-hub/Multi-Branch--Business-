import api from "./axios";

export const listProducts = () => api.get("/inventory/products");
export const createProduct = (payload) => api.post("/inventory/products", payload);
export const listInventory = (branchId) => api.get("/inventory", { params: { branchId } });
export const setStock = (payload) => api.put("/inventory", payload);
export const listTransfers = (branchId) => api.get("/inventory/transfers", { params: { branchId } });
export const requestTransfer = (payload) => api.post("/inventory/transfer", payload);
export const approveTransfer = (id) => api.patch(`/inventory/transfer/${id}/approve`);
export const rejectTransfer = (id) => api.patch(`/inventory/transfer/${id}/reject`);
