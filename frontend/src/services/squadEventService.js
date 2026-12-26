import api from "./api";

const data = (request) => request.then((res) => res.data);

export const listSquads = (params) => data(api.get("/api/squads", { params }));
export const createSquad = (body) => data(api.post("/api/squads", body));
export const requestJoin = (id) => data(api.post(`/api/squads/${id}/requests`));
export const answerRequest = (id, userId, status) => data(api.put(`/api/squads/${id}/requests/${userId}`, { status }));
export const deleteSquad = (id) => data(api.delete(`/api/squads/${id}`));
export const searchPlayers = (params) => data(api.get("/api/users", { params }));
export const listEvents = (params) => data(api.get("/api/events", { params }));
export const createEvent = (body) => data(api.post("/api/events", body));
export const registerEvent = (id) => data(api.post(`/api/events/${id}/register`));
export const unregisterEvent = (id) => data(api.delete(`/api/events/${id}/register`));
export const deleteEvent = (id) => data(api.delete(`/api/events/${id}`));
