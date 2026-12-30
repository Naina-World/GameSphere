import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { Heart, MessageCircle, Share2, Bookmark, Trash2, Flag } from "lucide-react";
import Avatar from "../common/Avatar";
import UserListModal from "../common/UserListModal";
import { cardClass, mutedText, chipButton, accentButton } from "../appStyles";
import { inputClass } from "../auth/authStyles";
import { assetUrl } from "../../services/userService";
import * as posts from "../../services/postService";
import { createReport, reportErrorText } from "../../services/reportService";

const formatCount = (n) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k` : String(n));

const timeAgo = (date) => {
    const minutes = Math.floor((Date.now() - new Date(date)) / 60000);
    if (minutes < 1) return "now";
    if (minutes < 60) return `${minutes}m`;
    if (minutes < 1440) return `${Math.floor(minutes / 60)}h`;
    return `${Math.floor(minutes / 1440)}d`;
};

const PostCard = ({ post, onChange, onRemove }) => {
    const [comments, setComments] = useState(null); // null = closed
    const [more, setMore] = useState(false);
    const [page, setPage] = useState(1);
    const [text, setText] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    const [showLikes, setShowLikes] = useState(false);
    const fetchLikes = useCallback((p) => posts.getLikes(post.id, p), [post.id]);

    // Runs one request at a time and shows its error on the card
    const run = async (action) => {
        if (busy) return;
        setBusy(true);
        setError("");
        try {
            await action();
        } catch (e) {
            setError(posts.errorText(e));
        } finally {
            setBusy(false);
        }
    };

    const like = () =>
        run(async () => {
            const { liked, likesCount } = await posts.toggleLike(post.id);
            onChange(post.id, { liked, likesCount });
        });

    // Double click only likes, it never removes a like
    const doubleLike = () => {
        if (!post.liked) like();
    };

    const vote = (option) =>
        run(async () => {
            const { poll } = await posts.votePoll(post.id, option);
            onChange(post.id, { poll });
        });

    const totalVotes = post.poll?.options.reduce((sum, o) => sum + o.votes, 0);

    const load = (next) =>
        run(async () => {
            const res = await posts.getComments(post.id, next);
            setComments((old) => {
                const list = next === 1 ? [] : old || [];
                return [...list, ...res.comments.filter((c) => !list.some((x) => x.id === c.id))];
            });
            setMore(res.hasMore);
            setPage(next);
        });

    const submit = (e) => {
        e.preventDefault();
        if (!text.trim()) return;
        run(async () => {
            const res = await posts.addComment(post.id, text);
            setComments((old) => [res.comment, ...(old || [])]);
            setText("");
            onChange(post.id, { commentsCount: post.commentsCount + 1 });
        });
    };

    const removeComment = (id) =>
        run(async () => {
            await posts.deleteComment(post.id, id);
            setComments((old) => old.filter((c) => c.id !== id));
            onChange(post.id, { commentsCount: Math.max(post.commentsCount - 1, 0) });
        });

    return (
        <article className={`${cardClass} p-4 sm:p-5`}>
            <header className="flex items-start gap-3">
                <Avatar user={post.author} />
                <div className="min-w-0 flex-1">
                    <Link to={`/profile/${post.author.username}`} className="block truncate text-sm font-semibold hover:underline">
                        {post.author.name}
                    </Link>
                    <p className={`truncate text-xs ${mutedText}`}>@{post.author.username} · {timeAgo(post.createdAt)}
                        {post.community && <> · <Link to={`/communities/${post.community.id}`} className="hover:underline">{post.community.name}</Link></>}
                    </p>
                    {post.game && <p className="truncate text-xs font-medium text-[#025BF8] dark:text-[#A99CFF] sm:hidden">{post.game}</p>}
                </div>
                {post.game && (
                    <span className="hidden sm:inline rounded-full bg-[#EEF1FF] px-2.5 py-1 text-xs font-medium text-[#025BF8] dark:bg-[#1A1F2C] dark:text-[#A99CFF]">
                        {post.game}
                    </span>
                )}
                <button
                    type="button"
                    aria-label="Report post"
                    title="Report post"
                    className={chipButton}
                    onClick={async () => {
                        const reason = window.prompt("Why are you reporting this post? (5-500 characters)");
                        if (!reason) return;
                        try {
                            await createReport({ targetType: "post", targetId: post.id, reason });
                            window.alert("Report submitted to the moderation team.");
                        } catch (error) {
                            window.alert(reportErrorText(error));
                        }
                    }}
                >
                    <Flag size={15} aria-hidden="true" />
                </button>
                {post.canDelete && (
                    <button
                        type="button"
                        aria-label="Delete post"
                        className={chipButton}
                        onClick={() => window.confirm("Delete this post?") && run(async () => {
                            await posts.deletePost(post.id);
                            onRemove(post.id);
                        })}
                    >
                        <Trash2 size={15} aria-hidden="true" />
                    </button>
                )}
            </header>

            <div onDoubleClick={doubleLike} className="select-none">
                {post.text && <p className="mt-3 whitespace-pre-wrap break-words text-[15px] leading-relaxed">{post.text}</p>}
                {post.image && <img src={assetUrl(post.image)} alt="" loading="lazy" className="mt-3 max-h-[480px] w-full rounded-xl object-cover lg:max-h-[min(460px,60vh)] lg:bg-[#F3F6FF] lg:object-contain dark:lg:bg-[#0A0C11]" />}
            </div>

            {post.poll && (
                <div className="mt-3 space-y-2">
                    {post.poll.options.map((o, i) => (
                        <button key={i} type="button" aria-pressed={post.poll.myVote === i} disabled={busy} onClick={() => vote(i)}
                            className={`${chipButton} w-full justify-between ${post.poll.myVote === i ? "ring-2 ring-[#025BF8] dark:ring-[#8B7CFF]" : ""}`}>
                            <span className="truncate">{o.text}</span>
                            {post.poll.myVote >= 0 && <span>{Math.round((o.votes / totalVotes) * 100)}%</span>}
                        </button>
                    ))}
                    <p className={`text-xs ${mutedText}`}>{totalVotes} votes</p>
                </div>
            )}

            <footer className="mt-3 flex items-center gap-2">
                <button
                    type="button"
                    aria-label="Like"
                    aria-pressed={post.liked}
                    className={chipButton}
                    onClick={like}
                >
                    <Heart size={16} aria-hidden="true" fill={post.liked ? "currentColor" : "none"} className={post.liked ? "text-[#F43F5E]" : ""} />
                </button>
                <button type="button" aria-label="See who liked this" title="See who liked this" className={chipButton} onClick={() => setShowLikes(true)}>
                    {formatCount(post.likesCount)}
                </button>
                <button type="button" aria-label="Comments" aria-expanded={comments !== null} className={chipButton} onClick={() => (comments ? setComments(null) : load(1))}>
                    <MessageCircle size={16} aria-hidden="true" />
                    {formatCount(post.commentsCount)}
                </button>
                <button type="button" aria-label="Share" disabled title="Coming soon" className={chipButton}>
                    <Share2 size={16} aria-hidden="true" />
                </button>
                <button
                    type="button"
                    aria-label={post.saved ? "Remove from saved" : "Save post"}
                    aria-pressed={post.saved}
                    className={`${chipButton} ml-auto`}
                    onClick={() => run(async () => {
                        const { saved } = await posts.toggleSave(post.id);
                        onChange(post.id, { saved });
                    })}
                >
                    <Bookmark size={16} aria-hidden="true" fill={post.saved ? "currentColor" : "none"} />
                </button>
            </footer>

            {error && <p role="alert" className="mt-2 text-sm text-[#F43F5E]">{error}</p>}

            {comments && (
                <div className="mt-3 space-y-3">
                    <form onSubmit={submit} className="flex gap-2">
                        <input value={text} onChange={(e) => setText(e.target.value)} maxLength={300} aria-label="Write a comment" placeholder="Write a comment" className={inputClass} />
                        <button type="submit" disabled={busy || !text.trim()} className={accentButton}>Send</button>
                    </form>
                    {comments.length === 0 && <p className={`text-sm ${mutedText}`}>No comments yet.</p>}
                    {comments.map((c) => (
                        <div key={c.id} className="flex items-start gap-2">
                            <Avatar user={c.author} size="h-8 w-8" textSize="text-xs" />
                            <div className="min-w-0 flex-1">
                                <p className="text-xs font-semibold">{c.author.name} <span className={mutedText}>· {timeAgo(c.createdAt)}</span></p>
                                <p className="break-words text-sm">{c.text}</p>
                            </div>
                            {c.canDelete && (
                                <button type="button" aria-label="Delete comment" onClick={() => removeComment(c.id)} className={mutedText}>
                                    <Trash2 size={14} aria-hidden="true" />
                                </button>
                            )}
                        </div>
                    ))}
                    {more && <button type="button" onClick={() => load(page + 1)} className={chipButton}>Older comments</button>}
                </div>
            )}

            {showLikes && <UserListModal title="Liked by" fetchPage={fetchLikes} onClose={() => setShowLikes(false)} />}
        </article>
    );
};

export default PostCard;
