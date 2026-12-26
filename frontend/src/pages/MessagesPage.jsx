import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Avatar from "../components/common/Avatar";
import Thread from "../components/chat/Thread";
import NewGroup from "../components/chat/NewGroup";
import { chipButton, mutedText } from "../components/appStyles";
import { useChat } from "../context/ChatContext";

const MessagesPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { chats, loaded, refresh } = useChat();
    const [creating, setCreating] = useState(false);
    const chat = chats.find((c) => c.id === id);

    const created = async (newId) => {
        await refresh();
        setCreating(false);
        navigate(`/messages/${newId}`);
    };

    return (
        <div className="flex h-[calc(100dvh-8.5rem)] lg:h-screen">
            {/* On phones the list and the open chat are separate screens */}
            <aside className={`w-full shrink-0 flex-col overflow-y-auto border-r border-[#E3E8F5] dark:border-[#232938] md:flex md:w-80 ${id ? "hidden" : "flex"}`}>
                <div className="flex items-center justify-between p-4">
                    <h1 className="text-2xl font-semibold tracking-tight">Messages</h1>
                    <button type="button" onClick={() => setCreating(!creating)} className={chipButton}>{creating ? "Close" : "New group"}</button>
                </div>
                {creating && <NewGroup onCreated={created} />}
                {chats.map((c) => (
                    <Link key={c.id} to={`/messages/${c.id}`} className={`flex items-center gap-3 px-4 py-3 hover:bg-[#E9EEFC] dark:hover:bg-white/5 ${c.id === id ? "bg-[#E9EEFC] dark:bg-[#1A1F2C]" : ""}`}>
                        <span className="relative">
                            <Avatar user={c.other || { name: c.name }} />
                            {c.other?.online && <span role="img" aria-label="Online" className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-[#3EE0B0] dark:border-[#0A0C11]" />}
                        </span>
                        <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold">{c.name}</span>
                            <span className={`block truncate text-xs ${mutedText}`}>{c.lastMessage?.text || "No messages yet"}</span>
                        </span>
                        {c.unread > 0 && <span className="rounded-full bg-[#025BF8] px-2 text-xs text-white dark:bg-[#8B7CFF] dark:text-[#0A0C11]">{c.unread}</span>}
                    </Link>
                ))}
                {loaded && chats.length === 0 && <p className={`p-4 text-sm ${mutedText}`}>No chats yet. Open a player’s profile and press Message.</p>}
            </aside>
            <div className={`min-w-0 flex-1 flex-col md:flex ${id ? "flex" : "hidden"}`}>
                {chat ? (
                    <Thread key={chat.id} chat={chat} />
                ) : (
                    <p className={`m-auto p-6 text-sm ${mutedText}`}>{!id ? "Select a conversation" : loaded ? "Conversation not found" : "Loading…"}</p>
                )}
            </div>
        </div>
    );
};

export default MessagesPage;
