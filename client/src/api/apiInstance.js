import axios from "axios";

// ── Axios instance ─────────────────────────────────────────────────────────────
export const api = axios.create({
  baseURL: "/api",
  withCredentials: true, // send refresh-token cookie
});


// ── Options ───────────────────────────────────────────────────────────────────
export const getOptions   = ()                      => api.get("/options").then(r => r.data.data);
export const createOption = (name, color, order)    => api.post("/options", { name, color, order }).then(r => r.data.data);
export const deleteOption = (id)                    => api.delete(`/options/${id}`).then(r => r.data);
export const clearOptions = ()                      => api.delete("/options").then(r => r.data);
 
// ── Spins ─────────────────────────────────────────────────────────────────────
export const recordSpin  = (choice, color, optionId) => api.post("/spins", { choice, color, optionId }).then(r => r.data.data);
export const getSpins    = (limit = 20)              => api.get(`/spins?limit=${limit}`).then(r => r.data.data);
export const clearSpins  = ()                        => api.delete("/spins").then(r => r.data);
 
// ── Analytics ─────────────────────────────────────────────────────────────────
export const getAnalytics = () => api.get("/analytics").then(r => r.data.data);
 
// ── Health ────────────────────────────────────────────────────────────────────
export const healthCheck  = () => api.get("/health").then(r => r.data);
 