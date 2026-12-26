import { Link } from "react-router-dom";
import { Trophy, UserPlus } from "lucide-react";
import Avatar from "../common/Avatar";
import MessageButton from "../chat/MessageButton";
import { cardClass, mutedText, chipButton, accentButton } from "../appStyles";
import * as api from "../../services/squadEventService";

const badge = "inline-flex items-center gap-1 rounded-full bg-[#EEF1FF] px-2.5 py-1 text-xs font-medium text-[#025BF8] dark:bg-[#1A1F2C] dark:text-[#A99CFF]";

const SquadCard = ({ squad: s, busy, run }) => {
    const isOpen = s.status === "open";

    return (
        <article className={`${cardClass} p-4 transition hover:-translate-y-0.5 hover:border-[#025BF8] dark:hover:border-[#8B7CFF]`}>
            <div className="flex items-center gap-3">
                <Avatar user={s.author} />
                <Link to={`/profile/${s.author.username}`} className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{s.author.name}</p>
                    <p className={`truncate text-xs ${mutedText}`}>@{s.author.username}</p>
                </Link>
                <span className={badge}>{s.game}</span>
            </div>

            <p className="mt-3 text-lg font-semibold">Looking for {s.role}</p>
            {s.description && <p className="mt-1 break-words text-sm">{s.description}</p>}

            <div className="mt-3 flex flex-wrap items-center gap-2">
                {s.rank && <span className={badge}><Trophy size={12} aria-hidden="true" />{s.rank}</span>}
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${isOpen ? "bg-[#3EE0B0]/20 text-[#0F8A69] dark:text-[#3EE0B0]" : `bg-black/5 dark:bg-white/5 ${mutedText}`}`}>
                    {!isOpen ? "Squad closed" : s.slots === 1 ? "Last slot!" : `${s.slots} slots open`}
                </span>
            </div>

            <div className="mt-4 flex flex-wrap justify-end gap-2">
                {s.canDelete && <button type="button" disabled={busy} className={chipButton} onClick={() => window.confirm("Delete this post?") && run(() => api.deleteSquad(s.id))}>Delete</button>}
                {!s.isOwner && <MessageButton userId={s.author.id} />}
                {!s.isOwner && (s.myRequest ? (
                    <span className={badge}>Request {s.myRequest}</span>
                ) : isOpen && (
                    <button type="button" disabled={busy} className={accentButton} onClick={() => run(() => api.requestJoin(s.id))}>
                        <UserPlus size={16} aria-hidden="true" />
                        Request to join
                    </button>
                ))}
            </div>

            {s.requests.map((r) => (
                <div key={r.id} className="mt-3 flex flex-wrap items-center gap-2">
                    <Avatar user={r} size="h-8 w-8" textSize="text-xs" />
                    <Link to={`/profile/${r.username}`} className="mr-auto text-sm hover:underline">{r.name}</Link>
                    <MessageButton userId={r.id} />
                    {r.status !== "pending" ? <span className={`text-xs ${mutedText}`}>{r.status}</span> : (
                        <>
                            <button type="button" disabled={busy || s.slots === 0} className={chipButton} onClick={() => run(() => api.answerRequest(s.id, r.id, "accepted"))}>Accept</button>
                            <button type="button" disabled={busy} className={chipButton} onClick={() => run(() => api.answerRequest(s.id, r.id, "declined"))}>Decline</button>
                        </>
                    )}
                </div>
            ))}
        </article>
    );
};

export default SquadCard;
