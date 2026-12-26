import api from "./api";

const data = (request) => request.then((res) => res.data);

export const getFeed = (tab, page, filter) => data(api.get("/api/posts", { params: { tab, page, ...filter } }));
export const getSaved = (page) => data(api.get("/api/posts/saved", { params: { page } }));
export const createPost = (formData) => data(api.post("/api/posts", formData));
export const deletePost = (id) => data(api.delete(`/api/posts/${id}`));
export const toggleLike = (id) => data(api.post(`/api/posts/${id}/like`));
export const toggleSave = (id) => data(api.post(`/api/posts/${id}/save`));
export const getComments = (id, page) => data(api.get(`/api/posts/${id}/comments`, { params: { page } }));
export const addComment = (id, text) => data(api.post(`/api/posts/${id}/comments`, { text }));
export const deleteComment = (id, commentId) => data(api.delete(`/api/posts/${id}/comments/${commentId}`));
export const errorText = (error) => error.response?.data?.message || "Something went wrong. Please try again.";
export const getLikes = (id, page) => data(api.get(`/api/posts/${id}/likes`, { params: { page } }));
export const votePoll = (id, option) => data(api.post(`/api/posts/${id}/vote`, { option }));
