import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { X } from "lucide-react";
import Avatar from "./Avatar";
import { cardClass, mutedText, chipButton } from "../appStyles";
import { errorText } from "../../services/postService";

// fetchPage(page) must resolve to { players, hasMore } and be stable (useCallback)
const UserListModal = ({ title, fetchPage, onClose, inline }) => {
    const [players, setPlayers] = useState([]);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    const [status, setStatus] = useState("Loading…");

    useEffect(() => {
        let active = true;
        fetchPage(page)
            .then((res) => {
                if (!active) return;
                setPlayers((old) => (page === 1 ? res.players : [...old, ...res.players]));
                setHasMore(res.hasMore);
                setStatus("");
            })
            .catch((e) => active && setStatus(errorText(e)));
        return () => {
            active = false;
        };
    }, [fetchPage, page]);

    return (
        <div className={inline ? "flex w-full justify-center" : "fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"} onClick={inline ? undefined : onClose}>
            <div role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()} className={`${cardClass} ${inline ? "max-h-[30vh] text-[#0B1020] dark:text-white" : "max-h-[70vh]"} w-full max-w-sm space-y-3 overflow-y-auto p-4`}>
                <div className="flex items-center justify-between">
                    <h2 className="font-semibold">{title}</h2>
                    <button type="button" aria-label="Close" onClick={onClose} className={chipButton}><X size={15} /></button>
                </div>
                {players.map((p) => (
                    <Link key={p.id} to={`/profile/${p.username}`} onClick={onClose} className="flex items-center gap-3">
                        <Avatar user={p} />
                        <span>
                            <span className="block text-sm font-semibold">{p.name}</span>
                            <span className={`block text-xs ${mutedText}`}>@{p.username}</span>
                        </span>
                    </Link>
                ))}
                {!status && players.length === 0 && <p className={`text-sm ${mutedText}`}>No one yet.</p>}
                {status && <p className={`text-sm ${mutedText}`}>{status}</p>}
                {hasMore && <button type="button" onClick={() => setPage(page + 1)} className={chipButton}>Load more</button>}
            </div>
        </div>
    );
};

export default UserListModal;
