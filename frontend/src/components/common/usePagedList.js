import { useCallback, useEffect, useRef, useState } from "react";
import { errorText } from "../../services/postService";

// Loads a paginated list and reloads it when the filters change
const usePagedList = (fetcher, params) => {
    const key = JSON.stringify(params);
    const [items, setItems] = useState([]);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    const [status, setStatus] = useState("Loading…");
    const latest = useRef(0);

    const load = useCallback(async (next = 1) => {
        const request = ++latest.current; // ignore replies to older requests
        if (next === 1) setStatus("Loading…");
        try {
            const res = await fetcher({ ...JSON.parse(key), page: next });
            if (request !== latest.current) return;
            setItems((old) => (next === 1 ? res.items : [...old, ...res.items.filter((i) => !old.some((o) => o.id === i.id))]));
            setPage(next);
            setHasMore(res.hasMore);
            setStatus(next === 1 && res.items.length === 0 ? "Nothing here yet." : "");
        } catch (e) {
            if (request === latest.current) setStatus(errorText(e));
        }
    }, [fetcher, key]);

    useEffect(() => {
        load(1);
    }, [load]);

    return { items, status, hasMore, reload: () => load(1), more: () => load(page + 1) };
};

export default usePagedList;
