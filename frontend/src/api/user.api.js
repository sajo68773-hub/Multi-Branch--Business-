import api from "./axios";

export const listUsers = (branchId) => api.get("/users", { params: { branchId } });
export const createUser = (payload) => api.post("/users", payload);
export const updateUser = (id, payload) => api.patch(`/users/${id}`, payload);
export const resetUserPassword = (id, newPassword) => api.patch(`/users/${id}/reset-password`, { newPassword });
