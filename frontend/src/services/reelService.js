import api from "./api";

const data = (request) => request.then((res) => res.data);

export const listReels = (params) => data(api.get("/api/reels", { params }));
export const createReel = (formData) => data(api.post("/api/reels", formData));
export const deleteReel = (id) => data(api.delete(`/api/reels/${id}`));
