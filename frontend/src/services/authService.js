import api from "./api";

// POST {VITE_API_URL}/api/auth/register
export const registerUser = async (data) => {
    const res = await api.post("/api/auth/register", data);
    return res.data;
};

// POST {VITE_API_URL}/api/auth/login -> { success, message, user } (token is set as a cookie by the backend)
export const loginUser = async (data) => {
    const res = await api.post("/api/auth/login", data);
    return res.data;
};

// GET {VITE_API_URL}/api/auth/me -> { success, user } (reads the login cookie)
export const getMe = async () => {
    const res = await api.get("/api/auth/me");
    return res.data;
};

// POST {VITE_API_URL}/api/auth/logout (clears the login cookie)
export const logoutUser = async () => {
    const res = await api.post("/api/auth/logout");
    return res.data;
};