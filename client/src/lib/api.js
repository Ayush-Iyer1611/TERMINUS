import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  timeout: 60000
});

api.interceptors.request.use(config => {
  const token = localStorage.getItem("terminus-token");
  if (token) config.headers.Authorization = "Bearer " + token;
  return config;
});

export const login = data => api.post("/auth/login", data).then(r => r.data);
export const register = data => api.post("/auth/register", data).then(r => r.data);

export const analyzeCode = data =>
  api.post("/code/analyze", data, { timeout: 240000 }).then(r => r.data);

export const askSecurityAssistant = data =>
  api.post("/code/ask", data, { timeout: 240000 }).then(r => r.data);

export const getDashboard = () => api.get("/dashboard").then(r => r.data);
export const getScans = () => api.get("/scans").then(r => r.data);
export const getFindings = () => api.get("/findings").then(r => r.data);
export const createScan = data => api.post("/scans", data).then(r => r.data);
export const updateFinding = (id, status) =>
  api.patch("/findings/" + id + "/status", { status }).then(r => r.data);

export const getHealth = () => api.get("/health").then(r => r.data);

export const getChatHealth = () =>
  api.get("/chat/health", { timeout: 7000 }).then(r => r.data);

export const logout = () => {
  localStorage.removeItem("terminus-token");
  localStorage.removeItem("terminus-user");
};
