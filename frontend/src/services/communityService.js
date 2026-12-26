import api from "./api";

const data = (request) => request.then((res) => res.data);

export const listCommunities = (params) => data(api.get("/api/communities", { params }));
export const createCommunity = (body) => data(api.post("/api/communities", body));
export const getCommunity = (id) => data(api.get(`/api/communities/${id}`));
export const joinCommunity = (id) => data(api.post(`/api/communities/${id}/join`));
export const leaveCommunity = (id) => data(api.delete(`/api/communities/${id}/join`));
export const getMembers = (id, page) => data(api.get(`/api/communities/${id}/members`, { params: { page } }));
export const getGame = (slug) => data(api.get(`/api/games/${encodeURIComponent(slug)}`));
export const addMember = (id, userId) => data(api.post(`/api/communities/${id}/members`, { userId }));
