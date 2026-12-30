import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Trash2 } from "lucide-react";
import Avatar from "../components/common/Avatar";
import usePagedList from "../components/common/usePagedList";
import { accentButton, chipButton, mutedText } from "../components/appStyles";
import { assetUrl } from "../services/userService";
import { errorText } from "../services/postService";
import { listReels, createReel, deleteReel } from "../services/reelService";

// Plays only while the reel is on screen
const ReelVideo = ({ src }) => {
    const ref = useRef(null);
    useEffect(() => {
        const video = ref.current;
        const observer = new IntersectionObserver(
            ([entry]) => (entry.isIntersecting ? video.play().catch(() => {}) : video.pause()),
            { threshold: 0.6 }
        );
        observer.observe(video);
        return () => observer.disconnect();
    }, []);
    return <video ref={ref} src={src} loop muted playsInline controls preload="metadata" className="h-full w-full object-contain" />;
};

const ReelsPage = () => {
    const { items, status, hasMore, reload, more } = usePagedList(listReels, {});
    const [caption, setCaption] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    const upload = async (e) => {
        const file = e.target.files[0];
        e.target.value = "";
        if (!file) return;
        if (file.size > 20 * 1024 * 1024) return setError("Video must be 20 MB or smaller");
        const form = new FormData();
        form.append("caption", caption);
        form.append("video", file);
        setBusy(true);
        setError("");
        try {
            await createReel(form);
            setCaption("");
            reload();
        } catch (err) {
            setError(errorText(err));
        }
        setBusy(false);
    };

    const remove = async (id) => {
        try {
            await deleteReel(id);
            reload();
        } catch (err) {
            setError(errorText(err));
        }
    };

    return (
        <div className="mx-auto w-full max-w-sm space-y-3 p-4">
            <div className="flex gap-2">
                <input value={caption} onChange={(e) => setCaption(e.target.value)} maxLength={200} placeholder="Caption (optional)" aria-label="Caption" className="min-w-0 flex-1 rounded-xl border border-[#CBD5F0] bg-transparent px-3 text-sm dark:border-[#2E3550]" />
                <label className={`${accentButton} cursor-pointer`}>
                    <Plus size={16} aria-hidden="true" />
                    {busy ? "Uploading…" : "Add reel"}
                    <input type="file" accept="video/mp4,video/webm" className="sr-only" disabled={busy} onChange={upload} />
                </label>
            </div>
            {error && <p role="alert" className="text-sm text-[#F43F5E]">{error}</p>}

            <ul className="h-[70vh] snap-y snap-mandatory space-y-3 overflow-y-auto" aria-label="Reels">
                {items.map((reel) => (
                    <li key={reel.id} className="relative h-full snap-start overflow-hidden rounded-2xl bg-black text-white">
                        <ReelVideo src={assetUrl(reel.video)} />
                        <div className="absolute inset-x-0 top-0 flex items-start gap-2 bg-gradient-to-b from-black/70 to-transparent p-3">
                            <Link to={`/profile/${reel.author.username}`} className="flex min-w-0 flex-1 items-center gap-2">
                                <Avatar user={reel.author} />
                                <span className="min-w-0">
                                    <span className="block text-sm font-semibold">{reel.author.name}</span>
                                    <span className="block break-words text-xs">{reel.caption}</span>
                                </span>
                            </Link>
                            {reel.canDelete && <button type="button" onClick={() => remove(reel.id)} aria-label="Delete reel" className={chipButton}><Trash2 size={16} /></button>}
                        </div>
                    </li>
                ))}
                {hasMore && <li className="snap-start text-center"><button type="button" onClick={more} className={chipButton}>Load more</button></li>}
            </ul>
            {status && <p className={`text-sm ${mutedText}`}>{status}</p>}
        </div>
    );
};

export default ReelsPage;
