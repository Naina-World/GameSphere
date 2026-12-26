import axios from "axios";

const api = axios.create({
    // VITE_API_URL should be the backend origin, e.g. http://localhost:5000
    // API paths below already include the /api prefix.
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000",
    withCredentials: true,
});

export default api;
