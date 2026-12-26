import { useEffect, useState } from "react";
import { chipButton, mutedText } from "../appStyles";
import { inputClass } from "../auth/authStyles";
import { addMember } from "../../services/communityService";
import { searchPlayers } from "../../services/squadEventService";
import { errorText } from "../../services/postService";

const AddMember = ({ communityId, members, onAdded }) => {
    const [q, setQ] = useState("");
    const [found, setFound] = useState([]);
    const [added, setAdded] = useState([]);
    const [message, setMessage] = useState("");

    useEffect(() => {
        if (!q.trim()) return setFound([]);
        let active = true;
        const timer = setTimeout(() => {
            searchPlayers({ q }).then((res) => active && setFound(res.players.slice(0, 6))).catch(() => {});
        }, 300);
        return () => {
            active = false;
            clearTimeout(timer);
        };
    }, [q]);

    const add = async (player) => {
        setMessage("");
        try {
            await addMember(communityId, player.id);
            setAdded((list) => [...list, player.id]);
            setMessage(`${player.name} added`);
            onAdded();
        } catch (e) {
            setMessage(errorText(e));
        }
    };

    const joined = new Set([...members.map((m) => m.id), ...added]);

    return (
        <div className="space-y-2">
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} maxLength={30} aria-label="Add members" placeholder="Search players to add" className={inputClass} />
            <div className="flex flex-wrap gap-2">
                {found.filter((p) => !joined.has(p.id)).map((p) => (
                    <button key={p.id} type="button" onClick={() => add(p)} className={chipButton}>Add @{p.username}</button>
                ))}
            </div>
            {message && <p role="status" className={`text-xs ${mutedText}`}>{message}</p>}
        </div>
    );
};

export default AddMember;
