import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import PostList from "../components/posts/PostList";
import { cardClass, mutedText, accentButton } from "../components/appStyles";
import { inputClass } from "../components/auth/authStyles";
import { explore } from "../services/day7Service";
import { errorText, getFeed } from "../services/postService";

const Section = ({ title, items }) =>
    items.length > 0 && (
        <section className={`${cardClass} p-4`}>
            <h2 className="text-sm font-semibold">{title}</h2>
            <ul className="mt-2 space-y-2">
                {items.map((i) => (
                    <li key={i.id}>
                        <Link to={i.to} className="block text-sm hover:underline">
                            {i.label} <span className={`text-xs ${mutedText}`}>{i.meta}</span>
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );

const Results = ({ data }) => {
    const fetchPage = useCallback(async () => ({ posts: data.posts, hasMore: false }), [data]);
    const empty = ["posts", "players", "games", "communities", "events"].every((k) => data[k].length === 0);
    if (empty) return <p className={`text-center text-sm ${mutedText}`}>No results.</p>;

    return (
        <>
            <Section title="Players" items={data.players.map((p) => ({ id: p.id, to: `/profile/${p.username}`, label: p.name, meta: `@${p.username}` }))} />
            <Section title="Games" items={data.games.map((g) => ({ id: g.id, to: `/games/${g.slug}`, label: g.name, meta: g.genre }))} />
            <Section title="Communities" items={data.communities.map((c) => ({ id: c.id, to: `/communities/${c.id}`, label: c.name, meta: `${c.membersCount} members` }))} />
            <Section title="Events" items={data.events.map((e) => ({ id: e.id, to: "/events", label: e.title, meta: new Date(e.startsAt).toLocaleString() }))} />
            {data.posts.length > 0 && <PostList fetchPage={fetchPage} />}
        </>
    );
};

const latestPosts = (page) => getFeed("foryou", page);

const ExplorePage = () => {
    const [params, setParams] = useSearchParams();
    const q = params.get("q"); // || ""
    const [text, setText] = useState(q ?? "");
    const [data, setData] = useState(null);
    const [status, setStatus] = useState("");

    useEffect(() => {
        let active = true;
        setText(q ?? "");
        setData(null);
        if (!q) return setStatus("Search posts, players, games, communities and events.");
        setStatus("Searching…");
        explore(q)
            .then((res) => {
                if (!active) return;
                setData(res);
                setStatus("");
            })
            .catch((e) => active && setStatus(errorText(e)));
        return () => {
            active = false;
        };
    }, [q]);

    const submit = (e) => {
        e.preventDefault();
        setParams(text.trim() ? { q: text.trim() } : {});
    };

    return (
        <div className="mx-auto max-w-2xl space-y-4 px-4 py-6">
            <h1 className="text-2xl font-semibold tracking-tight">Explore</h1>
            <form onSubmit={submit} className="flex gap-2">
                <input type="search" value={text} onChange={(e) => setText(e.target.value)} maxLength={30} aria-label="Search" placeholder="Search" className={inputClass} />
                <button type="submit" className={accentButton}>Search</button>
            </form>
            {status && <p className={`text-center text-sm ${mutedText}`}>{status}</p>}
            {data && <Results data={data} />}
            {!q && <PostList fetchPage={latestPosts} />}
        </div>
    );
};

export default ExplorePage;
