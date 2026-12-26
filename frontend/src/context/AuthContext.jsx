/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getMe, loginUser, registerUser, logoutUser } from "../services/authService";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // On every page load, ask the backend who the cookie belongs to
    useEffect(() => {
        let active = true;
        getMe()
            .then((data) => {
                if (active) setUser(data.user);
            })
            .catch(() => {
                if (active) setUser(null);
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, []);

    const login = useCallback(async (credentials) => {
        const data = await loginUser(credentials);
        setUser(data.user);
        return data;
    }, []);

    // The backend sets the login cookie on register too, so signing up logs you in
    const register = useCallback(async (details) => {
        const data = await registerUser(details);
        setUser(data.user);
        return data;
    }, []);

    const logout = useCallback(async () => {
        try {
            await logoutUser();
        } finally {
            // Clear local authentication even if the network request fails.
            setUser(null);
        }
    }, []);

    const value = useMemo(
        () => ({ user, loading, login, register, logout, setUser }),
        [user, loading, login, register, logout]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
    return ctx;
};