import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import CommunityList from "../components/communities/CommunityList";
import { cardClass, accentButton } from "../components/appStyles";
import { inputClass } from "../components/auth/authStyles";
import { createCommunity } from "../services/communityService";
import { getGames } from "../services/gameService";
import { errorText } from "../services/postService";

const CommunitiesPage = () => {
    const navigate = useNavigate();
    const [search, setSearch] = useState("");
    const [open, setOpen] = useState(false);
    const [games, setGames] = useState([]);
    const [form, setForm] = useState({ name: "", game: "", description: "" });
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        getGames().then(setGames).catch(() => {});
    }, []);

    const field = (key) => ({ value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }) });

    const submit = async (e) => {
        e.preventDefault();
        setBusy(true);
        setError("");
        try {
            const res = await createCommunity(form);
            navigate(`/communities/${res.community.id}`);
        } catch (err) {
            setError(errorText(err));
            setBusy(false);
        }
    };

    return (
        <div className="mx-auto max-w-2xl space-y-4 px-4 py-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-semibold tracking-tight">Communities</h1>
                <button type="button" onClick={() => setOpen(!open)} className={accentButton}>{open ? "Close" : "Create community"}</button>
            </div>
            {open && (
                <form onSubmit={submit} className={`${cardClass} space-y-3 p-4`}>
                    <input {...field("name")} required minLength={3} maxLength={40} aria-label="Community name" placeholder="Community name" className={inputClass} />
                    <select {...field("game")} required aria-label="Game" className={inputClass}>
                        <option value="">Choose a game</option>
                        {games.map((g) => <option key={g._id} value={g._id}>{g.name}</option>)}
                    </select>
                    <input {...field("description")} maxLength={300} aria-label="Description" placeholder="Description (optional)" className={inputClass} />
                    {error && <p role="alert" className="text-sm text-[#F43F5E]">{error}</p>}
                    <button type="submit" disabled={busy} className={accentButton}>Create</button>
                </form>
            )}
            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search communities" placeholder="Search communities" className={inputClass} />
            <CommunityList search={search} />
        </div>
    );
};

export default CommunitiesPage;
