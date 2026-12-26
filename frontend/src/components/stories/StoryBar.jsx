import { useCallback, useEffect, useRef, useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import Avatar from "../common/Avatar";
import { chipButton, mutedText } from "../appStyles";
import { useAuth } from "../../context/AuthContext";
import { assetUrl } from "../../services/userService";
import { errorText } from "../../services/postService";
import { listStories, createStory, deleteStory } from "../../services/day7Service";

// The white line: fills over 6 seconds for images, or follows the video (progress 0 to 1)
const ImageProgress = () => {
    const ref = useRef(null);
    useEffect(() => {
        const animation = ref.current.animate([{ width: "0%" }, { width: "100%" }], { duration: 6000, fill: "forwards" });
        return () => animation.cancel();
    }, []);
    return <span ref={ref} className="block h-full bg-white" />;
};

const StoryBar = () => {
    const { user } = useAuth();
    const [stories, setStories] = useState([]);
    const [view, setView] = useState(null); // { authorId, index }
    const [busy, setBusy] = useState(false);
    const [videoProgress, setVideoProgress] = useState(0);
    const [error, setError] = useState("");

    const load = useCallback(() => listStories().then((res) => setStories(res.stories)).catch((e) => setError(errorText(e))), []);
    useEffect(() => {
        load();
    }, [load]);

    // One circle per author
    const byAuthor = new Map();
    for (const s of stories) byAuthor.set(s.author.id, [...(byAuthor.get(s.author.id) ?? []), s]);
    const groups = [...byAuthor.values()];
    const open = view ? groups.find((g) => g[0].author.id === view.authorId) : null;
    const story = open?.[view.index];

    // Images move on after 6 seconds; videos move on when they end
    const storyId = story?.id;
    const isVideo = story?.isVideo;
    const count = open?.length;
    useEffect(() => {
        if (!storyId || isVideo) return;
        const timer = setTimeout(() => setView((v) => (v && v.index + 1 < count ? { ...v, index: v.index + 1 } : null)), 6000);
        return () => clearTimeout(timer);
    }, [storyId, isVideo, count]);

    useEffect(() => setVideoProgress(0), [storyId]);

    const add = async (e) => {
        const file = e.target.files[0];
        e.target.value = "";
        if (!file) return;
        const maxMb = file.type.startsWith("video/") ? 20 : 5;
        if (file.size > maxMb * 1024 * 1024) return setError(`File must be ${maxMb} MB or smaller`);
        const form = new FormData();
        form.append("image", file);
        setBusy(true);
        setError("");
        try {
            await createStory(form);
            await load();
        } catch (err) {
            setError(errorText(err));
        }
        setBusy(false);
    };

    const next = () => setView(view.index + 1 < open.length ? { ...view, index: view.index + 1 } : null);

    const remove = async () => {
        try {
            await deleteStory(story.id);
            setView(null);
            await load();
        } catch (err) {
            setError(errorText(err));
        }
    };

    return (
        <div>
            <ul className="flex gap-4 overflow-x-auto p-1" aria-label="Stories">
                <li className="shrink-0">
                    <label className="flex cursor-pointer flex-col items-center gap-1.5">
                        <span className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-dashed border-[#CBD5F0] dark:border-[#2E3550]">
                            <Plus size={18} aria-hidden="true" className={mutedText} />
                        </span>
                        <span className={`text-xs ${mutedText}`}>{busy ? "Uploading…" : "Add story"}</span>
                        <input type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" className="sr-only" disabled={busy} onChange={add} />
                    </label>
                </li>
                {groups.map(([{ author }]) => (
                    <li key={author.id} className="shrink-0">
                        <button type="button" onClick={() => setView({ authorId: author.id, index: 0 })} className="flex flex-col items-center gap-1.5">
                            <Avatar user={author} size="h-14 w-14" textSize="text-base" className="ring-2 ring-[#025BF8] dark:ring-[#8B7CFF]" />
                            <span className={`text-xs ${mutedText}`}>{author.id === user.id ? "Your story" : author.name}</span>
                        </button>
                    </li>
                ))}
            </ul>
            {error && <p role="alert" className="text-sm text-[#F43F5E]">{error}</p>}

            {story && (
                <div role="dialog" aria-modal="true" aria-label="Story" className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 bg-black/90 p-4 text-white">
                    <div aria-hidden="true" className="flex w-full max-w-md gap-1">
                        {open.map((item, i) => (
                            <span key={item.id} className="h-1 flex-1 overflow-hidden rounded-full bg-white/30">
                                {i < view.index && <span className="block h-full bg-white" />}
                                {i === view.index && (item.isVideo
                                    ? <span className="block h-full bg-white" style={{ width: `${videoProgress * 100}%` }} />
                                    : <ImageProgress key={item.id} />)}
                            </span>
                        ))}
                    </div>
                    <p className="text-sm font-semibold">{story.author.name} · {view.index + 1}/{open.length}</p>
                    {story.isVideo ? (
                        <video key={story.id} src={assetUrl(story.image)} autoPlay playsInline controls onEnded={next} onTimeUpdate={(e) => setVideoProgress(e.target.currentTime / e.target.duration)} className="max-h-[75vh] min-h-0 max-w-full rounded-xl" />
                    ) : (
                        <button type="button" onClick={next} aria-label="Next story" className="min-h-0">
                            <img src={assetUrl(story.image)} alt="" className="max-h-[75vh] max-w-full rounded-xl" />
                        </button>
                    )}
                    <div className="flex gap-2">
                        {story.canDelete && <button type="button" onClick={remove} aria-label="Delete story" className={chipButton}><Trash2 size={16} /></button>}
                        <button type="button" onClick={() => setView(null)} aria-label="Close" className={chipButton}><X size={16} /></button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default StoryBar;
