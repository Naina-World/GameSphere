/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";
import api from "../services/api";
import { listChats } from "../services/chatService";
import { getUnreadCount } from "../services/day7Service";

const ChatContext = createContext(null);

// Lives only while someone is signed in, so logging out closes the socket
export const ChatProvider = ({ children }) => {
    const [chats, setChats] = useState([]);
    const [socket, setSocket] = useState(null);
    const [loaded, setLoaded] = useState(false);

    const [noticeCount, setNoticeCount] = useState(0);

    const refreshNotices = useCallback(
        () => getUnreadCount().then((res) => setNoticeCount(res.count)).catch(() => {}),
        []
    );

    const refresh = useCallback(
        () => listChats().then((res) => setChats(res.conversations)).catch(() => {}).finally(() => setLoaded(true)),
        []
    );

    useEffect(() => {
        const connection = io(api.defaults.baseURL, { withCredentials: true });
        connection.on("connect", refresh); // also catches up after a reconnect
        connection.on("connect", refreshNotices);
        connection.on("notification", refreshNotices);
        connection.on("message", refresh);
        connection.on("conversation", refresh);
        connection.on("presence", ({ userId, online }) => {
            const update = (p) => (p && p.id === userId ? { ...p, online } : p);
            setChats((list) => list.map((c) => ({ ...c, other: update(c.other), members: c.members.map(update) })));
        });
        setSocket(connection);
        refresh();
        refreshNotices();
        return () => connection.disconnect();
    }, [refresh, refreshNotices]);

    const unread = chats.reduce((total, c) => total + c.unread, 0);

    return <ChatContext.Provider value={{ chats, loaded, unread, socket, refresh, noticeCount, refreshNotices }}>{children}</ChatContext.Provider>;
};

export const useChat = () => useContext(ChatContext);
