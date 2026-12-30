import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Trash2 } from "lucide-react";
import Avatar from "../components/common/Avatar";
import usePagedList from "../components/common/usePagedList";
import { chipButton, mutedText } from "../components/appStyles";
import { assetUrl } from "../services/userService";
import { errorText } from "../services/postService";
import { listReels, deleteReel } from "../services/reelService";

// Plays only while the reel is on screen
const ReelVideo = ({ src, onSeen }) => {
    const ref = useRef(null);
    const seen = useRef(onSeen);
    useEffect(() => {
        seen.current = onSeen;
    });
    useEffect(() => {
        const video = ref.current;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return video.pause();
                video.play().catch(() => {});
                seen.current?.();
            },
            { threshold: 0.6 }
        );
        observer.observe(video);
        return () => observer.disconnect();
    }, []);
    return <video ref={ref} src={src} loop muted playsInline controls preload="metadata" className="h-full w-full object-contain" />;
};

const ReelsPage = () => {
    const { items, status, hasMore, reload, more } = usePagedList(listReels, {});
    const [error, setError] = useState("");

    const remove = async (id) => {
        try {
            await deleteReel(id);
            reload();
        } catch (err) {
            setError(errorText(err));
        }
    };

    return (
        <div className="mx-auto flex h-[calc(100dvh-8.5rem)] w-full max-w-sm flex-col lg:h-screen lg:py-4">
            {error && <p role="alert" className="px-3 text-sm text-[#F43F5E]">{error}</p>}
            {status && <p className={`p-3 text-sm ${mutedText}`}>{status}</p>}

            <ul className="min-h-0 flex-1 snap-y snap-mandatory overflow-y-auto" aria-label="Reels">
                {items.map((reel, i) => (
                    <li key={reel.id} className="relative h-full snap-start snap-always overflow-hidden bg-black text-white lg:rounded-2xl">
                        <ReelVideo src={assetUrl(reel.video)} onSeen={hasMore && i === items.length - 1 ? more : undefined} />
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
            </ul>
        </div>
    );
};

export default ReelsPage;