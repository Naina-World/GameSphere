import { useCallback, useEffect, useState } from "react";
import PostCard from "./PostCard";
import { cardClass, mutedText, chipButton } from "../appStyles";
import { errorText } from "../../services/postService";

// Paginated list. Give it a "key" so it restarts when the feed tab changes.
const PostList = ({ fetchPage, newPost, savedOnly = false }) => {
    const [posts, setPosts] = useState([]);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const load = useCallback(async (next) => {
        setLoading(true);
        setError("");
        try {
            const res = await fetchPage(next);
            setPosts((old) => {
                const list = next === 1 ? [] : old;
                return [...list, ...res.posts.filter((p) => !list.some((x) => x.id === p.id))];
            });
            setPage(next);
            setHasMore(res.hasMore);
        } catch (e) {
            setError(errorText(e));
        } finally {
            setLoading(false);
        }
    }, [fetchPage]);

    useEffect(() => {
        load(1);
    }, [load]);

    useEffect(() => {
        if (newPost) setPosts((old) => [newPost, ...old.filter((p) => p.id !== newPost.id)]);
    }, [newPost]);

    const remove = (id) => setPosts((old) => old.filter((p) => p.id !== id));
    const change = (id, patch) => {
        if (savedOnly && patch.saved === false) return remove(id);
        setPosts((old) => old.map((p) => (p.id === id ? { ...p, ...patch } : p)));
    };

    return (
        <div className="space-y-4" aria-busy={loading}>
            {posts.map((post) => <PostCard key={post.id} post={post} onChange={change} onRemove={remove} />)}
            {error && <p role="alert" className="text-center text-sm text-[#F43F5E]">{error}</p>}
            {loading && <p role="status" className={`text-center text-sm ${mutedText}`}>Loading…</p>}
            {!loading && !error && posts.length === 0 && <p className={`${cardClass} p-8 text-center text-sm ${mutedText}`}>Nothing here yet. Try creating the first post.</p>}
            {!loading && hasMore && <button type="button" onClick={() => load(page + 1)} className={`${chipButton} mx-auto flex`}>Load more</button>}
        </div>
    );
};

export default PostList;
