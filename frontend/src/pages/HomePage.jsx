import PhotoEditor from "../components/editor/PhotoEditor";
import ReelEditor from "../components/editor/ReelEditor";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Clapperboard, Crosshair, ImagePlus, ListChecks, Plus, Search, X } from "lucide-react";
import Avatar from "../components/common/Avatar";
import CreateForm from "../components/common/CreateForm";
import squadFields from "../components/squads/squadFields";
import StoryBar from "../components/stories/StoryBar";
import PostList from "../components/posts/PostList";
import { useAuth } from "../context/AuthContext";
import { cardClass, mutedText, chipButton, accentButton } from "../components/appStyles";
import { focusRing, inputClass } from "../components/auth/authStyles";
import { createPost, errorText, getFeed } from "../services/postService";
import { createReel } from "../services/reelService";
import { createSquad, listEvents } from "../services/squadEventService";
import { getGames } from "../services/gameService";
import { followUser, unfollowUser, getSuggestions } from "../services/userService";

const RightRail = ({ newPost, open }) => {
    const [followed, setFollowed] = useState({}); // id -> "Following" | "Requested"
    const [suggestions, setSuggestions] = useState([]);
    const [trending, setTrending] = useState([]);
    const [events, setEvents] = useState([]);

    useEffect(() => {
        getSuggestions().then((res) => setSuggestions(res.players)).catch(() => {});
    }, []);

    const toggleFollow = async (id) => {
        try {
            const res = followed[id] ? await unfollowUser(id) : await followUser(id);
            setFollowed((f) => ({ ...f, [id]: res.isRequested ? "Requested" : res.isFollowing ? "Following" : "" }));
        } catch {
            // keep the button as it is if the request fails
        }
    };

    useEffect(() => {
        listEvents({ page: 1 })
            .then((res) =>
                setEvents(res.items.slice(0, 3).map((e) => {
                    const date = new Date(e.startsAt);
                    return {
                        id: e.id,
                        title: e.title,
                        month: date.toLocaleString("en", { month: "short" }).toUpperCase(),
                        day: date.getDate(),
                        when: date.toLocaleString("en", { weekday: "long", hour: "numeric", minute: "2-digit" }),
                    };
                }))
            )
            .catch(() => {});
    }, []);

    useEffect(() => {
        getFeed("trending", 1).then((res) => setTrending(res.posts.slice(0, 4))).catch(() => {});
    }, [newPost]);

    return (
        <aside className={`${open ? "block" : "hidden"} w-full shrink-0 space-y-4 xl:sticky xl:top-6 xl:block xl:w-72 xl:self-start`}>
            <section className={`${cardClass} p-4`}>
                <h2 className="text-sm font-semibold">Trending now</h2>
                <ul className="mt-3 space-y-3">
                    {trending.length === 0 && <li className={`text-xs ${mutedText}`}>No posts this week.</li>}
                    {trending.map((p) => (
                        <li key={p.id}>
                            <p className="truncate text-sm font-semibold">{p.text || "Image post"}</p>
                            <p className={`text-xs ${mutedText}`}>{p.game || `@${p.author.username}`} · {p.likesCount} likes</p>
                        </li>
                    ))}
                </ul>
            </section>

            <section className={`${cardClass} p-4`}>
                <h2 className="text-sm font-semibold">Squad suggestions</h2>
                <ul className="mt-3 space-y-3">
                    {suggestions.length === 0 && <li className={`text-xs ${mutedText}`}>No suggestions right now.</li>}
                    {suggestions.map((s) => (
                        <li key={s.id} className="flex items-center gap-3">
                            <Avatar user={s} size="h-9 w-9" textSize="text-xs" />
                            <Link to={`/profile/${s.username}`} className="min-w-0 flex-1">
                                <p className="truncate text-sm font-semibold">{s.name}</p>
                                <p className={`truncate text-xs ${mutedText}`}>{s.meta}</p>
                            </Link>
                            <button
                                type="button"
                                aria-pressed={Boolean(followed[s.id])}
                                onClick={() => toggleFollow(s.id)}
                                className={`rounded-lg border border-[#CBD5F0] px-3 py-1.5 text-xs font-semibold transition hover:bg-[#F3F6FF] dark:border-[#2E3550] dark:hover:bg-white/5 ${focusRing}`}
                            >
                                {followed[s.id] ? followed[s.id] : "Follow"}
                            </button>
                        </li>
                    ))}
                </ul>
            </section>

            <section className={`${cardClass} p-4`}>
                <h2 className="text-sm font-semibold">Upcoming events</h2>
                <ul className="mt-3 space-y-3">
                    {events.length === 0 && <li className={`text-xs ${mutedText}`}>No upcoming events.</li>}
                    {events.map((e) => (
                        <li key={e.id} className="flex items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-lg bg-[#EEF1FF] dark:bg-[#1A1F2C]">
                                <span className="text-[10px] font-semibold text-[#025BF8] dark:text-[#A99CFF]">{e.month}</span>
                                <span className="text-sm font-bold leading-none">{e.day}</span>
                            </div>
                            <div className="min-w-0">
                                <p className="truncate text-sm font-semibold">{e.title}</p>
                                <p className={`text-xs ${mutedText}`}>{e.when}</p>
                            </div>
                        </li>
                    ))}
                </ul>
            </section>
        </aside>
    );
};

/* ---------- Page ---------- */

const HomePage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [tab, setTab] = useState("foryou");
    const [discover, setDiscover] = useState(false); // right rail on screens below xl
    const [text, setText] = useState("");
    const [image, setImage] = useState(null);
    const [photoDraft, setPhotoDraft] = useState(null);
    const [reelDraft, setReelDraft] = useState(null);
    const [game, setGame] = useState("");
    const [games, setGames] = useState([]);
    const [newPost, setNewPost] = useState(null);
    const [posting, setPosting] = useState(false);
    const [error, setError] = useState("");
    const [poll, setPoll] = useState(null); // null = no poll, else array of option texts
    const [lfg, setLfg] = useState(false);
    const [lfgPosted, setLfgPosted] = useState(false);
    const [composing, setComposing] = useState(false);
    const fileRef = useRef(null);
    const [video, setVideo] = useState(null); // a chosen video turns the post into a reel
    const videoRef = useRef(null);
    const fetchPage = useCallback((page) => getFeed(tab, page), [tab]);

    // The ＋ button in the top bar (Home or your profile) opens the post popup
    const { state } = useLocation();
    useEffect(() => {
        if (!state?.compose) return;
        setComposing(true);
        navigate("/home", { replace: true, state: null }); // so a refresh does not reopen it
    }, [state, navigate]);

    useEffect(() => {
        if (!composing) return;
        const close = (e) => e.key === "Escape" && setComposing(false);
        document.addEventListener("keydown", close);
        return () => document.removeEventListener("keydown", close);
    }, [composing]);

    useEffect(() => {
        getGames().then(setGames).catch(() => {});
    }, []);

    const clearImage = () => {
        setImage(null);
        if (fileRef.current) fileRef.current.value = "";
    };

    const clearVideo = () => {
        setVideo(null);
        if (videoRef.current) videoRef.current.value = "";
    };

    const chooseReel = (file) => {
        if (!file) return;
        setVideo(file);
        setError("");
        clearImage();
        setPoll(null);
        setGame("");
        setLfg(false);
    };

    const postReel = async () => {
        if (video.size > 20 * 1024 * 1024) return setError("Video must be 20 MB or smaller");
        if (text.trim().length > 200) return setError("Reel caption must be 200 characters or less");
        const form = new FormData();
        form.append("caption", text);
        form.append("video", video);
        setPosting(true);
        setError("");
        try {
            await createReel(form);
            setText("");
            clearVideo();
            setComposing(false);
            navigate("/reels");
        } catch (err) {
            setError(errorText(err));
        } finally {
            setPosting(false);
        }
    };

    const handlePost = async (e) => {
        e.preventDefault();
        if (posting || (!text.trim() && !image && !video)) return;
        if (video) return postReel();
        if (image && image.size > 5 * 1024 * 1024) return setError("Image must be 5 MB or smaller");
        const form = new FormData();
        form.append("text", text);
        form.append("game", game);
        if (image) form.append("image", image);
        if (poll) poll.forEach((option) => form.append("pollOptions", option));
        setPosting(true);
        setError("");
        try {
            const res = await createPost(form);
            setNewPost(res.post);
            setTab("foryou");
            setDiscover(false);
            setText("");
            setGame("");
            clearImage();
            setPoll(null);
            setComposing(false);
        } catch (err) {
            setError(errorText(err));
        } finally {
            setPosting(false);
        }
    };

    const tabs = [
        { key: "foryou", label: "For you" },
        { key: "following", label: "Following" },
        { key: "trending", label: "Trending" },
    ];

    return (
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-6 lg:px-6 xl:flex-row xl:justify-center">
            <div className="min-w-0 flex-1 space-y-4 lg:mx-auto lg:w-full lg:max-w-2xl">
                {/* Header */}
                <div className="flex flex-wrap items-center gap-3">
                    <h1 className="text-2xl font-semibold tracking-tight">Home</h1>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            const q = e.target.q.value.trim();
                            if (q) navigate(`/explore?q=${encodeURIComponent(q)}`);
                        }}
                        className="relative order-3 w-full sm:order-none sm:w-auto sm:flex-1"
                    >
                        <Search
                            size={16}
                            aria-hidden="true"
                            className={`pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 ${mutedText}`}
                        />
                        <input
                            type="search"
                            aria-label="Search players, games, communities"
                            placeholder="Search players, games, communities"
                            name="q"
                            maxLength={30}
                            className={`${inputClass} pl-10 pr-24`}
                        />
                        <button type="submit" className={`absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg bg-[#025BF8] px-3 py-1.5 text-xs font-semibold text-white dark:bg-[#8B7CFF] dark:text-[#0A0C11] ${focusRing}`}>
                            Search
                        </button>
                    </form>
                    <button type="button" onClick={() => setComposing(true)} className={`${accentButton} hidden lg:inline-flex`}>
                        <Plus size={16} aria-hidden="true" />
                        Create post
                    </button>
                </div>

                <StoryBar />

                {composing && (
                    <div className="fixed inset-0 z-40 overflow-y-auto bg-black/60 p-4" onClick={() => setComposing(false)}>
                        <div role="dialog" aria-modal="true" aria-label="Create post" onClick={(e) => e.stopPropagation()} className="mx-auto mt-12 max-w-2xl space-y-3 pb-24">
                            <div className={`${cardClass} flex items-center justify-between px-4 py-3`}>
                                <h2 className="font-semibold">Create post</h2>
                                <button type="button" aria-label="Close" onClick={() => setComposing(false)} className={chipButton}>
                                    <X size={15} aria-hidden="true" />
                                </button>
                            </div>
                        {/* Composer */}
                        {photoDraft && <PhotoEditor file={photoDraft} onCancel={() => setPhotoDraft(null)} onDone={(f) => { setImage(f); setPhotoDraft(null); }} />}
                        {reelDraft && <ReelEditor file={reelDraft} onCancel={() => setReelDraft(null)} onDone={(f) => { chooseReel(f); setReelDraft(null); }} />}
                        <form onSubmit={handlePost} className={`${cardClass} p-4`}>
                            <div className="flex items-center gap-3">
                                <Avatar user={user} />
                                <input
                                    autoFocus
                                    value={text}
                                    onChange={(e) => setText(e.target.value)}
                                    maxLength={500}
                                    aria-label="Write a post"
                                    placeholder="Share a clutch, a clip or a squad call"
                                    className={inputClass}
                                />
                            </div>
                            <div className="mt-3 grid grid-cols-2 gap-2 *:justify-center sm:flex sm:flex-wrap sm:items-center">
                                <input ref={videoRef} type="file" accept="video/mp4,video/webm" className="hidden" onChange={(e) => { setReelDraft(e.target.files[0] || null); e.target.value = ""; }} />
                                <button type="button" onClick={() => videoRef.current.click()} className={chipButton}>
                                    <Clapperboard size={15} aria-hidden="true" />
                                    Reel
                                </button>
                                {!video && (
                                    <>
                                        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => { setPhotoDraft(e.target.files[0] || null); e.target.value = ""; }} />
                                        <button type="button" onClick={() => fileRef.current.click()} className={chipButton}>
                                            <ImagePlus size={15} aria-hidden="true" />
                                            Photo
                                        </button>
                                        <select value={game} onChange={(e) => setGame(e.target.value)} aria-label="Game" className={chipButton}>
                                            <option value="">No game</option>
                                            {games.map((g) => <option key={g._id} value={g._id}>{g.name}</option>)}
                                        </select>
                                        <button type="button" aria-pressed={Boolean(poll)} onClick={() => setPoll(poll ? null : ["", ""])} className={chipButton}>
                                            <ListChecks size={15} aria-hidden="true" />
                                            Poll
                                        </button>
                                        <button type="button" aria-expanded={lfg} onClick={() => { setLfg(!lfg); setLfgPosted(false); }} className={chipButton}>
                                            <Crosshair size={15} aria-hidden="true" />
                                            Looking for group
                                        </button>
                                    </>
                                )}
                                <button type="submit" disabled={posting || (!text.trim() && !image && !video)} className={`${accentButton} col-span-2 sm:ml-auto`}>
                                    {posting ? "Posting…" : "Post"}
                                </button>
                            </div>
                            {poll && (
                                <div className="mt-3 space-y-2">
                                    {poll.map((option, i) => (
                                        <input key={i} value={option} maxLength={60} aria-label={`Poll option ${i + 1}`} placeholder={`Option ${i + 1}`} className={inputClass}
                                            onChange={(e) => setPoll(poll.map((o, j) => (j === i ? e.target.value : o)))} />
                                    ))}
                                    {poll.length < 4 && <button type="button" onClick={() => setPoll([...poll, ""])} className={chipButton}>Add option</button>}
                                </div>
                            )}
                            {image && (
                                <p className={`mt-2 text-xs ${mutedText}`}>
                                    {image.name} <button type="button" onClick={clearImage} className="underline">Remove</button>
                                </p>
                            )}
                            {video && (
                                <p className={`mt-2 text-xs ${mutedText}`}>
                                    {video.name} <button type="button" onClick={clearVideo} className="underline">Remove</button>
                                </p>
                            )}
                            {error && <p role="alert" className="mt-2 text-sm text-[#F43F5E]">{error}</p>}
                        </form>

                        {/* Looking for group, posted without leaving Home */}
                        {lfg && (
                            <CreateForm
                                fields={squadFields}
                                onSubmit={async (values) => {
                                    await createSquad(values);
                                    setLfg(false);
                                    setLfgPosted(true);
                                    setComposing(false);
                                }}
                            />
                        )}
                        </div>
                    </div>
                )}

                {lfgPosted && (
                    <p role="status" className={`${cardClass} p-3 text-sm`}>
                        Your squad post is live. <Link to="/squad" className="font-semibold underline">View it in Find Squad</Link>
                    </p>
                )}

                {/* Feed tabs */}
                <div role="tablist" aria-label="Feed" className="flex flex-wrap gap-2">
                    {tabs.map(({ key, label }) => (
                        <button
                            key={key}
                            type="button"
                            role="tab"
                            aria-selected={!discover && tab === key}
                            onClick={() => { setTab(key); setDiscover(false); }}
                            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${focusRing} ${
                                !discover && tab === key
                                    ? "border-transparent bg-[#0B1020] text-white dark:bg-white dark:text-[#0A0C11]"
                                    : "border-[#E3E8F5] text-[#5B647C] hover:bg-white dark:border-[#232938] dark:text-[#9AA3BA] dark:hover:bg-white/5"
                            }`}
                        >
                            {label}
                        </button>
                    ))}
                    <button
                        type="button"
                        role="tab"
                        aria-selected={discover}
                        onClick={() => setDiscover(true)}
                        className={`rounded-full border px-4 py-1.5 text-sm font-medium transition xl:hidden ${focusRing} ${
                            discover
                                ? "border-transparent bg-[#0B1020] text-white dark:bg-white dark:text-[#0A0C11]"
                                : "border-[#E3E8F5] text-[#5B647C] hover:bg-white dark:border-[#232938] dark:text-[#9AA3BA] dark:hover:bg-white/5"
                        }`}
                    >
                        Discover
                    </button>
                </div>

                {/* Feed */}
                <div className={discover ? "hidden xl:block" : ""}>
                    <PostList key={tab} fetchPage={fetchPage} newPost={tab === "foryou" ? newPost : null} />
                </div>
            </div>

            <RightRail newPost={newPost} open={discover} />
        </div>
    );
};

export default HomePage;