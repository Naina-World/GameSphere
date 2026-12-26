import { useEffect, useState } from "react";
import { Users } from "lucide-react";
import { Link } from "react-router-dom";
import Avatar from "../components/common/Avatar";
import Tabs from "../components/common/Tabs";
import MessageButton from "../components/chat/MessageButton";
import CreateForm from "../components/common/CreateForm";
import SquadCard from "../components/squads/SquadCard";
import squadFields from "../components/squads/squadFields";
import usePagedList from "../components/common/usePagedList";
import { cardClass, mutedText, chipButton, accentButton } from "../components/appStyles";
import { inputClass } from "../components/auth/authStyles";
import { getGames } from "../services/gameService";
import { errorText } from "../services/postService";
import * as api from "../services/squadEventService";

const SquadList = ({ params, onPost }) => {
    const { items, status, hasMore, reload, more } = usePagedList(api.listSquads, params);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    const run = async (action) => {
        setBusy(true);
        setError("");
        try {
            await action();
        } catch (e) {
            setError(errorText(e));
        }
        await reload();
        setBusy(false);
    };

    return (
        <div className="space-y-3">
            {error && <p role="alert" className="text-sm text-[#F43F5E]">{error}</p>}
            {items.map((s) => <SquadCard key={s.id} squad={s} busy={busy} run={run} />)}
            {status === "Nothing here yet." ? (
                <div className={`${cardClass} p-8 text-center`}>
                    <Users size={32} aria-hidden="true" className={`mx-auto ${mutedText}`} />
                    <p className="mt-3 font-semibold">No squads here yet</p>
                    <p className={`mt-1 text-sm ${mutedText}`}>Start one and let players come to you.</p>
                    <button type="button" onClick={onPost} className={`${accentButton} mt-4`}>Post a squad</button>
                </div>
            ) : (
                status && <p className={`text-center text-sm ${mutedText}`}>{status}</p>
            )}
            {hasMore && <button type="button" onClick={more} className={chipButton}>Load more</button>}
        </div>
    );
};

const Players = ({ game }) => {
    const [q, setQ] = useState("");
    const [players, setPlayers] = useState([]);
    const [status, setStatus] = useState("Loading…");

    useEffect(() => {
        let active = true;
        // Wait for a short pause in typing before searching
        const timer = setTimeout(() => {
            api.searchPlayers({ q, game })
                .then((res) => {
                    if (!active) return;
                    setPlayers(res.players);
                    setStatus(res.players.length ? "" : "No players found.");
                })
                .catch((e) => active && setStatus(errorText(e)));
        }, 300);
        return () => {
            active = false;
            clearTimeout(timer);
        };
    }, [q, game]);

    return (
        <div className="space-y-3">
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} maxLength={30} aria-label="Search players" placeholder="Search players by name or username" className={inputClass} />
            {players.map((p) => (
                <Link key={p.id} to={`/profile/${p.username}`} className={`${cardClass} flex items-center gap-3 p-3`}>
                    <Avatar user={p} />
                    <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{p.name}</p>
                        <p className={`truncate text-xs ${mutedText}`}>@{p.username} · {p.games.join(", ")}</p>
                    </div>
                </Link>
            ))}
            {status && <p className={`text-center text-sm ${mutedText}`}>{status}</p>}
        </div>
    );
};

const SquadPage = () => {
    const [tab, setTab] = useState("Open squads");
    const [filter, setFilter] = useState({ game: "", role: "", rank: "" });
    const [games, setGames] = useState([]);
    const [open, setOpen] = useState(false);
    const [version, setVersion] = useState(0);

    useEffect(() => {
        getGames().then(setGames).catch(() => {});
    }, []);

    const set = (key) => (e) => setFilter({ ...filter, [key]: e.target.value });

    const create = async (values) => {
        await api.createSquad(values);
        setOpen(false);
        setTab("My squads");
        setVersion((v) => v + 1);
    };

    return (
        <div className="mx-auto max-w-2xl space-y-4 px-4 py-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-semibold tracking-tight">Find Squad</h1>
                <button type="button" onClick={() => setOpen(!open)} className={accentButton}>{open ? "Close" : "Post LFG"}</button>
            </div>
            {open && <CreateForm fields={squadFields} onSubmit={create} />}
            <Tabs tabs={["Open squads", "My squads", "Players"]} value={tab} onChange={setTab} />
            <p className={`text-sm ${mutedText}`}>
                {tab === "Open squads" && "Players looking for teammates right now. Send a request to join."}
                {tab === "My squads" && "Squads you posted or asked to join."}
                {tab === "Players" && "Find players and open their profile."}
            </p>
            <select value={filter.game} onChange={set("game")} aria-label="Filter by game" className={inputClass}>
                <option value="">All games</option>
                {games.map((g) => <option key={g._id} value={g._id}>{g.name}</option>)}
            </select>
            {tab !== "Players" && (
                <div className="flex gap-2">
                    <input value={filter.role} onChange={set("role")} maxLength={30} aria-label="Filter by role" placeholder="Role" className={inputClass} />
                    <input value={filter.rank} onChange={set("rank")} maxLength={30} aria-label="Filter by rank" placeholder="Rank" className={inputClass} />
                </div>
            )}
            {tab === "Players" ? <Players game={filter.game} /> : <SquadList key={`${tab}-${version}`} params={{ ...filter, mine: tab === "My squads" }} onPost={() => { setOpen(true); window.scrollTo({ top: 0, behavior: "smooth" }); }} />}
        </div>
    );
};

export default SquadPage;
