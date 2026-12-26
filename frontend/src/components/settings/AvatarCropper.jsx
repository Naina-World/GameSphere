import { useEffect, useRef, useState } from "react";
import { accentButton, ghostButton, cardClass, mutedText } from "../appStyles";

const VIEW = 280; // size of the crop area on screen
const OUTPUT = 512; // size of the saved picture
const MAX_ZOOM = 4;
const BACKGROUND = "#10131B"; // shows where the photo does not cover the square

const zoomButton = "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#CBD5F0] text-xl disabled:opacity-40 dark:border-[#2E3550]";

// Instagram-style editor: drag to move, slide to zoom. Returns a square JPG.
const AvatarCropper = ({ file, onCancel, onSave }) => {
    const [url, setUrl] = useState("");
    const [size, setSize] = useState(null);
    const [view, setView] = useState({ zoom: 1, x: 0, y: 0 });
    const [failed, setFailed] = useState(false);
    const imgRef = useRef(null);
    const pointers = useRef(new Map()); // fingers or mouse currently down
    const boxRef = useRef(null);

    useEffect(() => {
        const objectUrl = URL.createObjectURL(file);
        setUrl(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
    }, [file]);

    // At zoom 1 the shorter side exactly fills the circle
    const base = size ? VIEW / Math.min(size.w, size.h) : 1;
    const scale = base * view.zoom;
    // Zoomed all the way out, the whole photo fits even inside a round avatar
    const minZoom = size ? Math.min(size.w, size.h) / Math.hypot(size.w, size.h) : 1;

    // A large photo cannot leave a gap; a small one cannot leave the square
    const limit = (value, spare) => Math.min(Math.max(0, spare), Math.max(Math.min(0, spare), value));
    const clamp = (x, y, s) => ({ x: limit(x, VIEW - size.w * s), y: limit(y, VIEW - size.h * s) });

    const handleLoad = (e) => {
        const { naturalWidth: w, naturalHeight: h } = e.target;
        const s = VIEW / Math.max(w, h); // start with the whole photo in view
        setSize({ w, h });
        setView({ zoom: Math.min(w, h) / Math.max(w, h), x: (VIEW - w * s) / 2, y: (VIEW - h * s) / 2 });
    };

    // Zooms around the middle of the square
    const zoomTo = (getZoom) => {
        if (!size) return;
        setView((v) => {
            const zoom = Math.min(MAX_ZOOM, Math.max(minZoom, getZoom(v.zoom)));
            const ratio = zoom / v.zoom;
            return { zoom, ...clamp(VIEW / 2 - (VIEW / 2 - v.x) * ratio, VIEW / 2 - (VIEW / 2 - v.y) * ratio, base * zoom) };
        });
    };

    const move = (dx, dy) => {
        if (size) setView((v) => ({ zoom: v.zoom, ...clamp(v.x + dx, v.y + dy, base * v.zoom) }));
    };

    // Mouse wheel. Added by hand so the page behind does not scroll.
    useEffect(() => {
        const box = boxRef.current;
        const onWheel = (e) => {
            e.preventDefault();
            zoomTo((z) => z * (e.deltaY < 0 ? 1.1 : 1 / 1.1));
        };
        box.addEventListener("wheel", onWheel, { passive: false });
        return () => box.removeEventListener("wheel", onWheel);
    });

    const startDrag = (e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    };
    const moveDrag = (e) => {
        const last = pointers.current.get(e.pointerId);
        if (!last) return;
        const now = { x: e.clientX, y: e.clientY };
        const other = [...pointers.current].find(([id]) => id !== e.pointerId)?.[1];
        pointers.current.set(e.pointerId, now);
        if (!other) return move(now.x - last.x, now.y - last.y);
        // Two fingers: pinch to zoom
        const before = Math.hypot(last.x - other.x, last.y - other.y);
        const after = Math.hypot(now.x - other.x, now.y - other.y);
        if (before > 0) zoomTo((z) => z * (after / before));
    };
    const endDrag = (e) => { pointers.current.delete(e.pointerId); };

    const handleKey = (e) => {
        const step = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[e.key];
        if (step) move(...step);
        else if (e.key === "+" || e.key === "=") zoomTo((z) => z + 0.2);
        else if (e.key === "-") zoomTo((z) => z - 0.2);
        else return;
        e.preventDefault();
    };

    const save = () => {
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = OUTPUT;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = BACKGROUND;
        ctx.fillRect(0, 0, OUTPUT, OUTPUT);
        const out = OUTPUT / VIEW;
        ctx.drawImage(imgRef.current, view.x * out, view.y * out, size.w * scale * out, size.h * scale * out);
        canvas.toBlob((blob) => blob && onSave(new File([blob], "avatar.jpg", { type: "image/jpeg" })), "image/jpeg", 0.9);
    };

    return (
        <div role="dialog" aria-modal="true" aria-label="Adjust profile picture" className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
            <div className={`${cardClass} w-full max-w-sm p-5`}>
                <h2 className="text-base font-semibold">Adjust profile picture</h2>
                <p className={`mt-1 text-sm ${mutedText}`}>Drag to move. Zoom with the buttons, slider, mouse wheel or two fingers.</p>

                <div
                    ref={boxRef}
                    tabIndex={0}
                    onPointerDown={startDrag}
                    onPointerMove={moveDrag}
                    onPointerUp={endDrag}
                    onPointerCancel={endDrag}
                    onKeyDown={handleKey}
                    style={{ width: VIEW, height: VIEW, background: BACKGROUND, boxSizing: "content-box" }}
                    className="relative mx-auto mt-4 cursor-grab touch-none select-none overflow-hidden rounded-lg border border-white/30 active:cursor-grabbing"
                >
                    {url && (
                        <img
                            ref={imgRef}
                            src={url}
                            alt=""
                            draggable={false}
                            onLoad={handleLoad}
                            onError={() => setFailed(true)}
                            style={size ? { left: view.x, top: view.y, width: size.w * scale, height: size.h * scale } : { opacity: 0 }}
                            className="absolute max-w-none"
                        />
                    )}
                </div>

                {failed && <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">This picture could not be opened.</p>}

                <div className="mt-4 flex items-center gap-3">
                    <button type="button" onClick={() => zoomTo((z) => z / 1.25)} disabled={view.zoom <= minZoom} aria-label="Zoom out" title="Zoom out" className={zoomButton}>−</button>
                    <input
                        type="range"
                        min={minZoom}
                        max={MAX_ZOOM}
                        step="any"
                        value={view.zoom}
                        onChange={(e) => { const value = Number(e.target.value); zoomTo(() => value); }}
                        aria-label="Zoom"
                        className="min-w-0 flex-1 accent-[#025BF8] dark:accent-[#8B7CFF]"
                    />
                    <button type="button" onClick={() => zoomTo((z) => z * 1.25)} disabled={view.zoom >= MAX_ZOOM} aria-label="Zoom in" title="Zoom in" className={zoomButton}>+</button>
                </div>

                <div className="mt-4 flex justify-end gap-2">
                    <button type="button" onClick={onCancel} className={ghostButton}>Cancel</button>
                    <button type="button" onClick={save} disabled={!size} className={`${accentButton} disabled:opacity-60`}>Save picture</button>
                </div>
            </div>
        </div>
    );
};

export default AvatarCropper;