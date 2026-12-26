import api from "./api";

// GET {VITE_API_URL}/api/games -> { success, count, games: [{ _id, name, slug, ... }] }
export const getGames = async () => {
    const res = await api.get("/api/games");
    if (!Array.isArray(res.data?.games)) {
        throw new Error("Unexpected response from /api/games");
    }
    return res.data.games;
};