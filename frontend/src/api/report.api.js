import api from "./axios";

export const salesSummary = (params) => api.get("/reports/sales-summary", { params });
export const lowStockReport = (branchId) => api.get("/reports/low-stock", { params: { branchId } });
export const topProducts = (branchId) => api.get("/reports/top-products", { params: { branchId } });
