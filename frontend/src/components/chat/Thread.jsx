import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Send } from "lucide-react";
import Avatar from "../common/Avatar";
import { accentButton, chipButton, mutedText } from "../appStyles";
import { inputClass } from "../auth/authStyles";
import { useAuth } from "../../context/AuthContext";
import { useChat } from "../../context/ChatContext";
import * as api from "../../services/chatService";
import { errorText } from "../../services/postService";

// Joins two lists without duplicates and keeps them oldest first
const merge = (a, b) => [...new Map([...a, ...b].map((m) => [m.id, m])).values()].sort((x, y) => (x.id > y.id ? 1 : -1));

const Thread = ({ chat }) => {
    const { user } = useAuth();
    const { socket, refresh } = useChat();
    const navigate = useNavigate();
    const [messages, setMessages] = useState([]);
    const [hasMore, setHasMore] = useState(false);
    const [text, setText] = useState("");
    const [sending, setSending] = useState(false);
    const [error, setError] = useState("");
    const [showMembers, setShowMembers] = useState(false);
    const bottom = useRef(null);
    const id = chat.id;

    const read = useCallback(() => {
        api.markRead(id).then(refresh).catch(() => {});
    }, [id, refresh]);

    useEffect(() => {
        const latest = () =>
            api.getMessages(id)
                .then((res) => {
                    setMessages((old) => merge(old, res.messages));
                    setHasMore(res.hasMore);
                    read();
                })
                .catch((e) => setError(errorText(e)));
        const receive = (m) => {
            if (m.conversationId !== id) return;
            setMessages((old) => merge(old, [m]));
            if (!document.hidden) read();
        };
        latest();
        socket?.on("message", receive);
        socket?.on("connect", latest);
        document.addEventListener("visibilitychange", latest);
        return () => {
            socket?.off("message", receive);
            socket?.off("connect", latest);
            document.removeEventListener("visibilitychange", latest);
        };
    }, [id, socket, read]);

    const lastId = messages.at(-1)?.id;
    useEffect(() => {
        bottom.current?.scrollIntoView({ block: "nearest" });
    }, [lastId]);

    const older = () =>
        api.getMessages(id, messages[0].id).then((res) => {
            setMessages((old) => merge(res.messages, old));
            setHasMore(res.hasMore);
        }).catch((e) => setError(errorText(e)));

    const send = async (e) => {
        e.preventDefault();
        if (sending || !text.trim()) return;
        setSending(true);
        setError("");
        try {
            const res = await api.sendMessage(id, text);
            setMessages((old) => merge(old, [res.message]));
            setText("");
        } catch (err) {
            setError(errorText(err)); // the text stays in the box for another try
        }
        setSending(false);
    };

    const leave = async () => {
        if (!window.confirm("Leave this group?")) return;
        try {
            await api.leaveGroup(id);
            await refresh();
            navigate("/messages");
        } catch (err) {
            setError(errorText(err));
        }
    };

    return (
        <section className="flex min-h-0 flex-1 flex-col">
            <header className="flex items-center gap-3 border-b border-[#E3E8F5] p-3 dark:border-[#232938]">
                <Link to="/messages" aria-label="Back to conversations" className="md:hidden"><ArrowLeft size={18} /></Link>
                {chat.other ? (
                    <Link to={`/profile/${chat.other.username}`} title="View profile" className="flex min-w-0 flex-1 items-center gap-3">
                        <Avatar user={chat.other} />
                        <span className="min-w-0">
                            <span className="block truncate text-sm font-semibold">{chat.name}</span>
                            <span className={`block truncate text-xs ${mutedText}`}>{chat.other.online ? "Online" : "Offline"}</span>
                        </span>
                    </Link>
                ) : (
                    <button type="button" onClick={() => setShowMembers(!showMembers)} aria-expanded={showMembers} title="View members" className="flex min-w-0 flex-1 items-center gap-3 text-left">
                        <Avatar user={{ name: chat.name }} />
                        <span className="min-w-0">
                            <span className="block truncate text-sm font-semibold">{chat.name}</span>
                            <span className={`block truncate text-xs ${mutedText}`}>{chat.members.map((m) => m.name).join(", ")}</span>
                        </span>
                    </button>
                )}
                {chat.type === "group" && <button type="button" onClick={leave} className={chipButton}>Leave</button>}
            </header>
            {showMembers && (
                <div className="flex flex-wrap gap-2 border-b border-[#E3E8F5] p-3 dark:border-[#232938]">
                    {chat.members.map((m) => (
                        <Link key={m.id} to={`/profile/${m.username}`} className={chipButton}>{m.name}</Link>
                    ))}
                </div>
            )}

            <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-4" aria-live="polite">
                <p className={`text-center text-[11px] ${mutedText}`}>
                    Messages are encrypted when stored. <Link to="/terms#security" className="underline">How this works</Link>
                </p>
                {hasMore && <button type="button" onClick={older} className={`${chipButton} mx-auto flex`}>Older messages</button>}
                {messages.map((m, i) => {
                    const mine = m.senderId === user.id;
                    const inGroup = !mine && chat.type === "group";
                    const first = messages[i - 1]?.senderId !== m.senderId; // first of this sender's run
                    const sender = chat.members.find((p) => p.id === m.senderId);
                    return (
                        <div key={m.id} className={`flex gap-2 ${mine ? "justify-end" : "justify-start"} ${first ? "pt-2" : ""}`}>
                            {inGroup && (first ? <Avatar user={sender || { name: m.senderName }} size="h-8 w-8" textSize="text-xs" /> : <span className="w-8 shrink-0" />)}
                            <div className={`flex max-w-[80%] flex-col ${mine ? "items-end" : "items-start"}`}>
                                {inGroup && first && (
                                    <p className="mb-1 px-1 text-xs font-bold text-[#025BF8] dark:text-[#A99CFF]">
                                        {m.senderName}{sender && <span className={`font-normal ${mutedText}`}> @{sender.username}</span>}
                                    </p>
                                )}
                                <div className={`rounded-2xl px-3.5 py-2 text-sm ${mine ? "bg-[#025BF8] text-white dark:bg-[#8B7CFF] dark:text-[#0A0C11]" : "bg-[#E9EEFC] dark:bg-[#151A24]"}`}>
                                    <p className="whitespace-pre-wrap break-words">{m.text}</p>
                                    <p className="text-right text-[10px] opacity-70">{new Date(m.createdAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</p>
                                </div>
                            </div>
                        </div>
                    );
                })}
                <div ref={bottom} />
            </div>

            {error && <p role="alert" className="px-4 text-sm text-[#F43F5E]">{error}</p>}
            <form onSubmit={send} className="flex gap-2 border-t border-[#E3E8F5] p-3 dark:border-[#232938]">
                <input value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} aria-label="Message" placeholder="Write a message" className={inputClass} />
                <button type="submit" aria-label="Send" disabled={sending || !text.trim()} className={accentButton}><Send size={16} /></button>
            </form>
        </section>
    );
};

export default Thread;