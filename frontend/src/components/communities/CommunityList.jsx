import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { cardClass, mutedText, chipButton } from "../appStyles";
import { listCommunities } from "../../services/communityService";
import { errorText } from "../../services/postService";

const CommunityList = ({ search = "", gameId }) => {
    const [items, setItems] = useState([]);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    const [status, setStatus] = useState("Loading…");
    const [failed, setFailed] = useState(false);

    useEffect(() => setPage(1), [search, gameId]);

    useEffect(() => {
        let active = true; // ignore replies to an older search
        setStatus("Loading communities…");
        setFailed(false);
        listCommunities({ q: search, game: gameId, page })
            .then((res) => {
                if (!active) return;
                setItems((old) => (page === 1 ? res.communities : [...old, ...res.communities.filter((c) => !old.some((o) => o.id === c.id))]));
                setHasMore(res.hasMore);
                setStatus("");
            })
            .catch((e) => { if (active) { setFailed(true); setStatus(errorText(e)); } });
        return () => {
            active = false;
        };
    }, [search, gameId, page]);

    return (
        <div className="space-y-3">
            {items.map((c) => (
                <Link key={c.id} to={`/communities/${c.id}`} className={`${cardClass} block p-4`}>
                    <p className="font-semibold">{c.name}</p>
                    <p className={`text-xs ${mutedText}`}>{c.game.name} · {c.membersCount} members{c.role ? " · Joined" : ""}</p>
                    {c.description && <p className="mt-1 break-words text-sm">{c.description}</p>}
                </Link>
            ))}
            {status && <p role={failed ? "alert" : "status"} className={`text-center text-sm ${failed ? "text-rose-400" : mutedText}`}>{status}</p>}
            {!status && !failed && items.length === 0 && <p className={`${cardClass} p-6 text-center text-sm ${mutedText}`}>No communities yet.</p>}
            {hasMore && <button type="button" onClick={() => setPage(page + 1)} className={chipButton}>Load more</button>}
        </div>
    );
};

export default CommunityList;
