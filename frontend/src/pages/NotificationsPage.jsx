import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Avatar from "../components/common/Avatar";
import usePagedList from "../components/common/usePagedList";
import { cardClass, mutedText, chipButton } from "../components/appStyles";
import { useChat } from "../context/ChatContext";
import { getFollowRequests, answerFollowRequest } from "../services/userService";
import { listNotifications, readNotification, readAllNotifications } from "../services/day7Service";

const message = {
    follow: () => "started following you",
    follow_request: () => "wants to follow you",
    follow_accept: () => "accepted your follow request",
    community_add: (n) => `added you to ${n.detail}`,
    like: () => "liked your post",
    comment: () => "commented on your post",
    squad_request: () => "asked to join your squad",
    squad_answer: (n) => `${n.detail} your squad request`,
    event_register: (n) => `registered for ${n.detail}`,
    event_cancelled: (n) => `cancelled ${n.detail}`,
};

const linkFor = (n) => {
    if (n.type === "community_add") return `/communities/${n.target}`;
    if (n.type.startsWith("squad")) return "/squad";
    if (n.type.startsWith("event")) return "/events";
    return `/profile/${n.actor.username}`;
};

const NotificationsPage = () => {
    const navigate = useNavigate();
    const { noticeCount, refreshNotices } = useChat();
    const { items, status, hasMore, reload, more } = usePagedList(listNotifications, {});

    const [requests, setRequests] = useState([]);

    useEffect(() => {
        getFollowRequests().then((res) => setRequests(res.players)).catch(() => {});
    }, [noticeCount]);

    const answer = (id, accept) =>
        answerFollowRequest(id, accept).then(() => setRequests((list) => list.filter((r) => r.id !== id))).catch(() => {});

    // A new live notification, or a read one, reloads the list
    useEffect(() => {
        reload();
    }, [noticeCount]); // eslint-disable-line react-hooks/exhaustive-deps

    const open = async (n) => {
        if (!n.read) await readNotification(n.id).then(refreshNotices).catch(() => {});
        if (n.actor.username) navigate(linkFor(n));
    };

    const readAll = () => readAllNotifications().then(refreshNotices).catch(() => {});

    return (
        <div className="mx-auto max-w-2xl space-y-3 px-4 py-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-semibold tracking-tight">Notifications</h1>
                {noticeCount > 0 && <button type="button" onClick={readAll} className={chipButton}>Mark all read</button>}
            </div>
            {requests.map((r) => (
                <div key={r.id} className={`${cardClass} flex flex-wrap items-center justify-end gap-3 p-3`}>
                    <Avatar user={r} />
                    <span className="min-w-[60%] flex-1 text-sm"><b>{r.name}</b> wants to follow you</span>
                    <button type="button" onClick={() => answer(r.id, true)} className={chipButton}>Accept</button>
                    <button type="button" onClick={() => answer(r.id, false)} className={chipButton}>Decline</button>
                </div>
            ))}
            {items.map((n) => (
                <button key={n.id} type="button" onClick={() => open(n)} className={`${cardClass} flex w-full items-center gap-3 p-3 text-left`}>
                    <Avatar user={n.actor} />
                    <span className="min-w-0 flex-1">
                        <span className="block text-sm"><b>{n.actor.name}</b> {message[n.type]?.(n)}</span>
                        <span className={`block text-xs ${mutedText}`}>{new Date(n.createdAt).toLocaleString()}</span>
                    </span>
                    {!n.read && <span role="img" aria-label="Unread" className="h-2.5 w-2.5 rounded-full bg-[#025BF8] dark:bg-[#8B7CFF]" />}
                </button>
            ))}
            {status && <p className={`text-center text-sm ${mutedText}`}>{status}</p>}
            {hasMore && <button type="button" onClick={more} className={`${chipButton} mx-auto flex`}>Load more</button>}
        </div>
    );
};

export default NotificationsPage;
