import api from "./client";

export const authAPI = {
  login: (data) => api.post("/api/auth/login", data),
  me: () => api.get("/api/users/me"),
};

export const productsAPI = {
  list: (skip = 0, limit = 50) => api.get(`/api/products/?skip=${skip}&limit=${limit}`),
  search: (q) => api.get(`/api/products/search?q=${encodeURIComponent(q)}`),
  create: (data) => api.post("/api/products/", data),
  update: (id, data) => api.put(`/api/products/${id}`, data),
  delete: (id) => api.delete(`/api/products/${id}`),
};

export const inventoryAPI = {
  list: () => api.get("/api/inventory/"),
  lowStock: () => api.get("/api/inventory/low-stock"),
  addStock: (data) => api.post("/api/inventory/add-stock", data),
  setThreshold: (productId, data) => api.put(`/api/inventory/${productId}/threshold`, data),
};

export const transactionsAPI = {
  list: (type, skip = 0, limit = 50) => api.get(`/api/transactions/?type=${type || ""}&skip=${skip}&limit=${limit}`),
  get: (id) => api.get(`/api/transactions/${id}`),
  create: (data) => api.post("/api/transactions/", data),
  pdf: (id) => `http://127.0.0.1:8000/api/pdf/transaction/${id}`,
};

export const projectsAPI = {
  list: () => api.get("/api/projects/"),
  create: (data) => api.post("/api/projects/", data),
  update: (id, data) => api.put(`/api/projects/${id}`, data),
};

export const suppliersAPI = {
  list: () => api.get("/api/suppliers/"),
  create: (data) => api.post("/api/suppliers/", data),
  update: (id, data) => api.put(`/api/suppliers/${id}`, data),
};

export const debtsAPI = {
  list: (params) => api.get("/api/debts/", { params }),
  create: (data) => api.post("/api/debts/", data),
  pay: (data) => api.post("/api/debts/payments", data),
};

export const reportsAPI = {
  dashboard: () => api.get("/api/reports/dashboard"),
  sales: (period) => api.get(`/api/reports/sales?period=${period}`),
  projects: (period) => api.get(`/api/reports/projects?period=${period}`),
};
