import { useState } from "react";
import usePagedList from "../common/usePagedList";
import { cardClass, mutedText, chipButton, accentButton } from "../appStyles";
import { errorText } from "../../services/postService";
import { listEvents, registerEvent, unregisterEvent, deleteEvent } from "../../services/squadEventService";

const EventList = ({ params = {} }) => {
    const { items, status, hasMore, reload, more } = usePagedList(listEvents, params);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    const run = async (action) => {
        setBusy(true);
        setError("");
        try {
            await action();
        } catch (e) {
            setError(errorText(e));
        }
        await reload();
        setBusy(false);
    };

    return (
        <div className="space-y-3">
            {error && <p role="alert" className="text-sm text-[#F43F5E]">{error}</p>}
            {items.map((e) => {
                const started = new Date(e.startsAt) <= new Date();
                const full = e.registeredCount >= e.capacity;
                return (
                    <article key={e.id} className={`${cardClass} p-4`}>
                        <p className="font-semibold">{e.title}</p>
                        <p className={`text-xs ${mutedText}`}>{e.game} · {e.type} · {new Date(e.startsAt).toLocaleString()} · Host: {e.host}</p>
                        {e.description && <p className="mt-1 break-words text-sm">{e.description}</p>}
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                            <span className={`mr-auto text-xs ${mutedText}`}>{e.registeredCount}/{e.capacity} registered</span>
                            {e.canDelete && (
                                <button type="button" disabled={busy} className={chipButton} onClick={() => window.confirm("Delete this event?") && run(() => deleteEvent(e.id))}>Delete</button>
                            )}
                            {started ? (
                                <span className="text-xs">Started</span>
                            ) : e.registered ? (
                                <button type="button" disabled={busy} className={chipButton} onClick={() => run(() => unregisterEvent(e.id))}>Cancel registration</button>
                            ) : (
                                <button type="button" disabled={busy || full} className={accentButton} onClick={() => run(() => registerEvent(e.id))}>{full ? "Full" : "Register"}</button>
                            )}
                        </div>
                    </article>
                );
            })}
            {status && <p className={`text-center text-sm ${mutedText}`}>{status}</p>}
            {hasMore && <button type="button" onClick={more} className={chipButton}>Load more</button>}
        </div>
    );
};

export default EventList;
