import api from "./api";

const data = (request) => request.then((res) => res.data);

export const listNotifications = (params) => data(api.get("/api/notifications", { params }));
export const getUnreadCount = () => data(api.get("/api/notifications/unread-count"));
export const readNotification = (id) => data(api.post(`/api/notifications/${id}/read`));
export const readAllNotifications = () => data(api.post("/api/notifications/read"));
export const listStories = (params = {}) => data(api.get("/api/stories", { params }));
export const createStory = (formData) => data(api.post("/api/stories", formData));
export const deleteStory = (id) => data(api.delete(`/api/stories/${id}`));
export const viewStory = (id) => data(api.post(`/api/stories/${id}/view`));
export const getStoryViewers = (id, page) => data(api.get(`/api/stories/${id}/viewers`, { params: { page } }));
export const explore = (q, page = 1, limit = 8) => data(api.get("/api/explore", { params: { q, page, limit } }));
export const changePassword = (body) => data(api.put("/api/auth/password", body));
