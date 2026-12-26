import axios from "axios";
const baseURL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");
const api = axios.create({
  baseURL,
  withCredentials: true,
});
const data = (request) => request.then((response) => response.data);
// Cloudinary URLs are complete; older "/uploads/..." paths live on the backend
export const assetUrl = (path) => (!path ? "" : /^https?:\/\//i.test(path) ? path : `${baseURL}${path}`);
export const getSession = () => data(api.get("/api/auth/me"));
export const login = (credentials) => data(api.post("/api/admin/login", credentials));
export const logout = () => data(api.post("/api/auth/logout"));
export const getOverview = () => data(api.get("/api/admin/overview"));
export const getUsers = (params) => data(api.get("/api/admin/users", { params }));
export const setUserBan = (id, banned, reason = "") => data(api.patch(`/api/admin/users/${id}/ban`, { banned, reason }));
export const getPosts = (params) => data(api.get("/api/admin/posts", { params }));
export const deletePost = (id) => data(api.delete(`/api/admin/posts/${id}`));
export const getReports = (params) => data(api.get("/api/admin/reports", { params }));
export const resolveReport = (id) => data(api.patch(`/api/admin/reports/${id}/resolve`));
export const getCommunities = (params) => data(api.get("/api/admin/communities", { params }));
export const getGames = (params) => data(api.get("/api/admin/games", { params }));
export const getEvents = (params) => data(api.get("/api/admin/events", { params }));
export const errorText = (error) => error.response?.data?.message || "Something went wrong. Please try again.";
