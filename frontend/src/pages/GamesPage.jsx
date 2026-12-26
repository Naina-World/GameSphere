import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { cardClass, mutedText } from "../components/appStyles";
import { inputClass } from "../components/auth/authStyles";
import { getGames } from "../services/gameService";
import { errorText } from "../services/postService";

const GamesPage = () => {
    const [games, setGames] = useState([]);
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("Loading…");

    useEffect(() => {
        getGames()
            .then((list) => {
                setGames(list);
                setStatus(list.length ? "" : "No games yet. Run the seed script.");
            })
            .catch((e) => setStatus(errorText(e)));
    }, []);

    const shown = games.filter((g) => g.name.toLowerCase().includes(search.trim().toLowerCase()));

    return (
        <div className="mx-auto max-w-5xl space-y-4 px-4 py-6">
            <h1 className="text-2xl font-semibold tracking-tight">Games</h1>
            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search games" placeholder="Search games" className={inputClass} />
            {status && <p className={`text-sm ${mutedText}`}>{status}</p>}
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                {shown.map((g) => (
                    <Link key={g._id} to={`/games/${g.slug}`} className={`${cardClass} p-4`}>
                        <p className="font-semibold">{g.name}</p>
                        <p className={`text-xs ${mutedText}`}>{g.genre?.join(", ")}</p>
                    </Link>
                ))}
            </div>
        </div>
    );
};

export default GamesPage;
