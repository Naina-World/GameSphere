import { useEffect, useMemo, useState } from "react";
import { Search, Check, X } from "lucide-react";
import { getGames } from "../../services/gameService";
import { inputClass, labelClass, focusRing } from "../auth/authStyles";

const mutedText = "text-sm text-[#5B647C] dark:text-[#9AA3BA]";

const GamePicker = ({ selected, onToggle }) => {
    const [games, setGames] = useState([]);
    const [status, setStatus] = useState("loading"); // loading | ready | error
    const [query, setQuery] = useState("");

    useEffect(() => {
        let active = true;
        getGames()
            .then((list) => {
                if (!active) return;
                setGames(list);
                setStatus("ready");
            })
            .catch(() => {
                if (active) setStatus("error");
            });
        return () => {
            active = false;
        };
    }, []);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        return q ? games.filter((g) => g.name.toLowerCase().includes(q)) : games;
    }, [games, query]);

    return (
        <fieldset>
            <legend className={labelClass}>What do you play?</legend>

            {selected.length > 0 && (
                <ul className="mb-3 flex flex-wrap gap-2">
                    {selected.map((name) => (
                        <li key={name}>
                            <button
                                type="button"
                                onClick={() => onToggle(name)}
                                aria-label={`Remove ${name}`}
                                className={`flex h-9 items-center gap-1.5 rounded-full bg-[#025BF8] pl-4 pr-3 text-sm font-medium text-white transition hover:brightness-110 dark:bg-[#8B7CFF] dark:text-[#0A0C11] ${focusRing}`}
                            >
                                {name}
                                <X size={14} aria-hidden="true" />
                            </button>
                        </li>
                    ))}
                </ul>
            )}

            {status === "loading" && <p className={mutedText}>Loading games…</p>}
            {status === "error" && (
                <p role="alert" className="text-sm text-red-600 dark:text-red-400">
                    Couldn't load games. Refresh the page to try again.
                </p>
            )}

            {status === "ready" && (
                <>
                    <div className="relative">
                        <Search
                            size={18}
                            aria-hidden="true"
                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5B647C] dark:text-[#9AA3BA]"
                        />
                        <input
                            type="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder={`Search ${games.length} games`}
                            aria-label="Search games"
                            className={`${inputClass} pl-10`}
                        />
                    </div>

                    <ul className="mt-2 max-h-48 overflow-y-auto rounded-xl border border-[#CBD5F0] dark:border-[#232938]">
                        {filtered.map((game) => {
                            const isSelected = selected.includes(game.name);
                            return (
                                <li key={game._id}>
                                    <button
                                        type="button"
                                        aria-pressed={isSelected}
                                        onClick={() => onToggle(game.name)}
                                        className={`flex w-full items-center justify-between px-3.5 py-2.5 text-left text-sm transition hover:bg-[#F3F6FF] dark:hover:bg-white/5 ${focusRing} ${
                                            isSelected
                                                ? "font-semibold text-[#025BF8] dark:text-[#A99CFF]"
                                                : "text-black dark:text-white"
                                        }`}
                                    >
                                        {game.name}
                                        {isSelected && <Check size={16} aria-hidden="true" />}
                                    </button>
                                </li>
                            );
                        })}
                        {filtered.length === 0 && (
                            <li className={`px-3.5 py-3 ${mutedText}`}>No games match your search.</li>
                        )}
                    </ul>
                </>
            )}
        </fieldset>
    );
};

export default GamePicker;