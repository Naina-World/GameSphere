import { useEffect, useState } from "react";
import { accentButton, chipButton, mutedText } from "../appStyles";
import { inputClass } from "../auth/authStyles";
import { createChat } from "../../services/chatService";
import { searchPlayers } from "../../services/squadEventService";
import { errorText } from "../../services/postService";

const NewGroup = ({ onCreated }) => {
    const [name, setName] = useState("");
    const [q, setQ] = useState("");
    const [found, setFound] = useState([]);
    const [picked, setPicked] = useState([]);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;
        const timer = setTimeout(() => {
            searchPlayers({ q }).then((res) => active && setFound(res.players.slice(0, 6))).catch(() => {});
        }, 300);
        return () => {
            active = false;
            clearTimeout(timer);
        };
    }, [q]);

    const toggle = (p) => setPicked((list) => (list.some((x) => x.id === p.id) ? list.filter((x) => x.id !== p.id) : [...list, p]));

    const submit = async (e) => {
        e.preventDefault();
        setError("");
        try {
            const res = await createChat({ name, memberIds: picked.map((p) => p.id) });
            onCreated(res.conversation.id);
        } catch (err) {
            setError(errorText(err));
        }
    };

    return (
        <form onSubmit={submit} className="space-y-2 border-b border-[#E3E8F5] p-3 dark:border-[#232938]">
            <input value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={40} aria-label="Group name" placeholder="Group name" className={inputClass} />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} maxLength={30} aria-label="Find members" placeholder="Find members" className={inputClass} />
            <div className="flex flex-wrap gap-1">
                {[...picked, ...found.filter((p) => !picked.some((x) => x.id === p.id))].map((p) => (
                    <button key={p.id} type="button" aria-pressed={picked.some((x) => x.id === p.id)} onClick={() => toggle(p)}
                        className={`${chipButton} ${picked.some((x) => x.id === p.id) ? "ring-2 ring-[#025BF8] dark:ring-[#8B7CFF]" : ""}`}>
                        {p.username}
                    </button>
                ))}
            </div>
            <p className={`text-xs ${mutedText}`}>Pick at least 2 players.</p>
            {error && <p role="alert" className="text-sm text-[#F43F5E]">{error}</p>}
            <button type="submit" disabled={picked.length < 2} className={accentButton}>Create group</button>
        </form>
    );
};

export default NewGroup;
