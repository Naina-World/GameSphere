import PhotoEditor from "../components/editor/PhotoEditor";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Avatar from "../components/common/Avatar";
import Tabs from "../components/common/Tabs";
import AddMember from "../components/communities/AddMember";
import PostList from "../components/posts/PostList";
import { cardClass, mutedText, chipButton, accentButton } from "../components/appStyles";
import { inputClass } from "../components/auth/authStyles";
import { getCommunity, getMembers, joinCommunity, leaveCommunity } from "../services/communityService";
import { createPost, errorText, getFeed } from "../services/postService";

const CommunityView = ({ id }) => {
    const [community, setCommunity] = useState(null);
    const [tab, setTab] = useState("Posts");
    const [members, setMembers] = useState([]);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    const [text, setText] = useState("");
    const [image, setImage] = useState(null);
    const [photoDraft, setPhotoDraft] = useState(null);
    const [newPost, setNewPost] = useState(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const fileRef = useRef(null);
    const fetchPage = useCallback((p) => getFeed("foryou", p, { community: id }), [id]);

    const refresh = useCallback(() => getCommunity(id).then((r) => setCommunity(r.community)), [id]);
    useEffect(() => {
        refresh().catch((e) => setError(errorText(e)));
    }, [refresh]);

    useEffect(() => {
        if (tab !== "Members") return;
        getMembers(id, page)
            .then((r) => {
                setMembers((old) => (page === 1 ? r.members : [...old, ...r.members.filter((m) => !old.some((o) => o.id === m.id))]));
                setHasMore(r.hasMore);
            })
            .catch((e) => setError(errorText(e)));
    }, [id, tab, page, community?.membersCount]);

    const run = async (action) => {
        setBusy(true);
        setError("");
        try {
            await action();
        } catch (e) {
            setError(errorText(e));
        } finally {
            setBusy(false);
        }
    };

    const toggleJoin = () =>
        run(async () => {
            await (community.role ? leaveCommunity(id) : joinCommunity(id));
            setPage(1);
            await refresh();
        });

    const submit = (e) => {
        e.preventDefault();
        run(async () => {
            const form = new FormData();
            form.append("text", text);
            form.append("community", id);
            if (image) form.append("image", image);
            const res = await createPost(form);
            setNewPost(res.post);
            setText("");
            setImage(null);
            fileRef.current.value = "";
        });
    };

    if (!community) return <p className={`p-6 text-center text-sm ${mutedText}`}>{error || "Loading…"}</p>;

    return (
        <div className="mx-auto max-w-2xl space-y-4 px-4 py-6">
            <section className={`${cardClass} p-4`}>
                <h1 className="text-2xl font-semibold tracking-tight">{community.name}</h1>
                <p className={`text-sm ${mutedText}`}>
                    <Link to={`/games/${community.game.slug}`} className="hover:underline">{community.game.name}</Link> · {community.membersCount} members
                </p>
                {community.description && <p className="mt-2 break-words text-sm">{community.description}</p>}
                {community.role !== "owner" && (
                    <button type="button" disabled={busy} onClick={toggleJoin} className={`${accentButton} mt-3`}>{community.role ? "Leave" : "Join"}</button>
                )}
            </section>
            {error && <p role="alert" className="text-sm text-[#F43F5E]">{error}</p>}
            <Tabs tabs={["Posts", "Members"]} value={tab} onChange={setTab} />

            {tab === "Posts" && (
                <>
                        {photoDraft && <PhotoEditor file={photoDraft} onCancel={() => setPhotoDraft(null)} onDone={(f) => { setImage(f); setPhotoDraft(null); }} />}
                    {community.role && (
                        <form onSubmit={submit} className={`${cardClass} space-y-3 p-4`}>
                            <input value={text} onChange={(e) => setText(e.target.value)} maxLength={500} aria-label="Write a post" placeholder="Post to this community" className={inputClass} />
                            <div className="flex items-center justify-between gap-2">
                                <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" aria-label="Photo" onChange={(e) => { setPhotoDraft(e.target.files[0] || null); e.target.value = ""; }} className={`min-w-0 text-xs ${mutedText}`} />
                                <button type="submit" disabled={busy || (!text.trim() && !image)} className={accentButton}>Post</button>
                            </div>
                        </form>
                    )}
                    <PostList fetchPage={fetchPage} newPost={newPost} />
                </>
            )}

            {tab === "Members" && (
                <div className={`${cardClass} space-y-3 p-4`}>
                    {community.role && (
                        <AddMember communityId={id} members={members} onAdded={() => { setPage(1); refresh(); }} />
                    )}
                    {members.map((m) => (
                        <Link key={m.id} to={`/profile/${m.username}`} className="flex items-center gap-3">
                            <Avatar user={m} />
                            <div>
                                <p className="text-sm font-semibold">{m.name}</p>
                                <p className={`text-xs ${mutedText}`}>@{m.username}{m.role === "owner" ? " · Owner" : ""}</p>
                            </div>
                        </Link>
                    ))}
                    {hasMore && <button type="button" onClick={() => setPage(page + 1)} className={chipButton}>Load more</button>}
                </div>
            )}
        </div>
    );
};

// The key resets the page when you move to another community
const CommunityPage = () => {
    const { id } = useParams();
    return <CommunityView key={id} id={id} />;
};

export default CommunityPage;
