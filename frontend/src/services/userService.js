import api from "./api";

export const searchPlayers = async (params = {}) => {
    const res = await api.get("/api/users", { params });
    return res.data;
};

// Avatar paths are returned as "/uploads/avatars/filename.jpg".
export const assetUrl = (path) => {
    if (!path) return "";
    if (/^https?:\/\//i.test(path)) return path;
    const baseUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";
    return `${baseUrl.replace(/\/$/, "")}${path.startsWith("/") ? path : `/${path}`}`;
};

// GET /api/users/:idOrUsername
export const getUserProfile = async (idOrUsername) => {
    const res = await api.get(`/api/users/${encodeURIComponent(idOrUsername)}`);
    return res.data;
};

// PUT /api/users/:id
export const updateUserProfile = async (id, data) => {
    const res = await api.put(`/api/users/${id}`, data);
    return res.data;
};

// PUT /api/users/:id/avatar (multipart/form-data, field name "avatar")
export const uploadAvatar = async (id, file) => {
    const formData = new FormData();
    formData.append("avatar", file);
    const res = await api.put(`/api/users/${id}/avatar`, formData);
    return res.data;
};

// POST /api/users/:id/follow
export const followUser = async (id) => {
    const res = await api.post(`/api/users/${id}/follow`);
    return res.data;
};

// DELETE /api/users/:id/follow
export const unfollowUser = async (id) => {
    const res = await api.delete(`/api/users/${id}/follow`);
    return res.data;
};

// DELETE /api/users/me  (needs the password)
export const deleteAccount = async (password) => (await api.delete("/api/users/me", { data: { password } })).data;

export const getSuggestions = async () => (await api.get("/api/users/suggestions")).data;
export const getConnections = async (id, type, page) => (await api.get(`/api/users/${id}/${type}`, { params: { page } })).data; // type: followers | following
export const getFollowRequests = async () => (await api.get("/api/users/requests")).data;
export const answerFollowRequest = async (id, accept) => (await api.put(`/api/users/requests/${id}`, { accept })).data;
