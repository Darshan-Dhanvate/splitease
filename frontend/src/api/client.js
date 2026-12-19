import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  timeout: 15000,
});

export const getErrorMessage = (err) =>
  err?.response?.data?.error ||
  err?.response?.data?.details?.[0] ||
  err?.message ||
  "Something went wrong";

export const groupApi = {
  list: () => api.get("/groups").then((r) => r.data.data),
  create: (payload) => api.post("/groups", payload).then((r) => r.data.data),
  addMember: (groupId, name) =>
    api.post(`/groups/${groupId}/members`, { name }).then((r) => r.data.data),
  summary: (groupId) => api.get(`/groups/${groupId}/summary`).then((r) => r.data.data),
};

export const expenseApi = {
  list: (params) => api.get("/expenses", { params }).then((r) => r.data.data),
  create: (payload) => api.post("/expenses", payload).then((r) => r.data.data),
  update: (id, payload) => api.patch(`/expenses/${id}`, payload).then((r) => r.data.data),
  remove: (id) => api.delete(`/expenses/${id}`).then((r) => r.data.data),
};

export const settlementApi = {
  list: (groupId) =>
    api.get("/settlements", { params: { groupId } }).then((r) => r.data.data),
  create: (payload) => api.post("/settlements", payload).then((r) => r.data.data),
  remove: (id) => api.delete(`/settlements/${id}`).then((r) => r.data.data),
};
