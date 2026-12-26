import api from "./api";

const data = (request) => request.then((res) => res.data);

export const listChats = (params = {}) => data(api.get("/api/conversations", { params }));
export const createChat = (body) => data(api.post("/api/conversations", body));
export const getMessages = (id, before, params = {}) => data(api.get(`/api/conversations/${id}/messages`, { params: { before, ...params } }));
export const sendMessage = (id, text) => data(api.post(`/api/conversations/${id}/messages`, { text }));
export const markRead = (id) => data(api.post(`/api/conversations/${id}/read`));
export const leaveGroup = (id) => data(api.delete(`/api/conversations/${id}/members/me`));
