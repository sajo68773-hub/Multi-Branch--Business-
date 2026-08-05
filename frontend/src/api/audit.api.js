import api from "./axios";

export const listAuditLogs = (params) => api.get("/audit-logs", { params });
