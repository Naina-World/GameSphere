import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Tabs from "../components/common/Tabs";
import PostList from "../components/posts/PostList";
import EventList from "../components/events/EventList";
import CommunityList from "../components/communities/CommunityList";
import { cardClass, mutedText } from "../components/appStyles";
import { getGame } from "../services/communityService";
import { errorText, getFeed } from "../services/postService";

const GameView = ({ slug }) => {
    const [game, setGame] = useState(null);
    const [tab, setTab] = useState("Posts");
    const [error, setError] = useState("");
    const fetchPage = useCallback((page) => getFeed("foryou", page, { game: game?._id }), [game]);

    useEffect(() => {
        getGame(slug).then((r) => setGame(r.game)).catch((e) => setError(errorText(e)));
    }, [slug]);

    if (!game) return <p className={`p-6 text-center text-sm ${mutedText}`}>{error || "Loading…"}</p>;

    return (
        <div className="mx-auto max-w-2xl space-y-4 px-4 py-6">
            <section className={`${cardClass} p-4`}>
                <h1 className="text-2xl font-semibold tracking-tight">{game.name}</h1>
                <p className={`text-sm ${mutedText}`}>{game.genre?.join(", ")} · {game.platforms?.join(", ")}</p>
                {game.description && <p className="mt-2 text-sm">{game.description}</p>}
            </section>
            <Tabs tabs={["Posts", "Communities", "Events"]} value={tab} onChange={setTab} />
            {tab === "Posts" && <PostList fetchPage={fetchPage} />}
            {tab === "Communities" && <CommunityList gameId={game._id} />}
            {tab === "Events" && <EventList params={{ game: game._id }} />}
        </div>
    );
};

const GamePage = () => {
    const { slug } = useParams();
    return <GameView key={slug} slug={slug} />;
};

export default GamePage;
