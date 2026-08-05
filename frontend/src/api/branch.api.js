import api from "./axios";

export const listBranches = () => api.get("/branches");
export const createBranch = (payload) => api.post("/branches", payload);
export const updateBranch = (id, payload) => api.patch(`/branches/${id}`, payload);
export const setBranchStatus = (id, activate) => api.patch(`/branches/${id}/${activate ? "activate" : "deactivate"}`);
