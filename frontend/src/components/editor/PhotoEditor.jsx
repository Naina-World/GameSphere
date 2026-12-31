import { useEffect, useRef, useState } from "react";
import { FILTERS, drawText, Slider, Chips, EditorShell } from "./editorUtils";

const RATIOS = { Original: 0, "1:1": 1, "4:5": 4 / 5, "16:9": 16 / 9 };
const START = { ratio: "Original", filter: "Normal", zoom: 1, x: 0, y: 0, turn: 0, brightness: 100, contrast: 100, saturation: 100, text: "", textY: 85 };

const PhotoEditor = ({ file, onCancel, onDone }) => {
    const [img, setImg] = useState(null);
    const [edit, setEdit] = useState(START);
    const canvasRef = useRef(null);
    const drag = useRef(null);
    const set = (key) => (value) => setEdit((e) => ({ ...e, [key]: value }));

    useEffect(() => {
        const url = URL.createObjectURL(file);
        const picture = new Image();
        picture.onload = () => setImg(picture);
        picture.src = url;
        return () => URL.revokeObjectURL(url);
    }, [file]);

    useEffect(() => {
        if (!img) return;
        const canvas = canvasRef.current;
        const sideways = edit.turn % 180 !== 0;
        const w = sideways ? img.height : img.width;
        const h = sideways ? img.width : img.height;
        const ratio = RATIOS[edit.ratio] || w / h;
        canvas.width = Math.round(ratio >= 1 ? 1080 : 1080 * ratio);
        canvas.height = Math.round(ratio >= 1 ? 1080 / ratio : 1080);
        const scale = Math.max(canvas.width / w, canvas.height / h) * edit.zoom;
        const spareX = (w * scale - canvas.width) / 2;
        const spareY = (h * scale - canvas.height) / 2;
        const ctx = canvas.getContext("2d");
        ctx.save();
        ctx.filter = `${FILTERS[edit.filter] === "none" ? "" : FILTERS[edit.filter]} brightness(${edit.brightness}%) contrast(${edit.contrast}%) saturate(${edit.saturation}%)`;
        ctx.translate(canvas.width / 2 + spareX * edit.x, canvas.height / 2 + spareY * edit.y);
        ctx.rotate((edit.turn * Math.PI) / 180);
        ctx.drawImage(img, (-img.width * scale) / 2, (-img.height * scale) / 2, img.width * scale, img.height * scale);
        ctx.restore();
        drawText(ctx, edit.text, edit.textY);
    }, [img, edit]);

    const clamp = (v) => Math.max(-1, Math.min(1, v));
    const move = (e) => {
        if (!drag.current) return;
        const { px, py, x, y } = drag.current;
        const box = e.currentTarget.getBoundingClientRect();
        setEdit((s) => ({ ...s, x: clamp(x + ((e.clientX - px) / box.width) * 2), y: clamp(y + ((e.clientY - py) / box.height) * 2) }));
    };

    const done = () => canvasRef.current.toBlob((blob) => blob && onDone(new File([blob], "post.jpg", { type: "image/jpeg" })), "image/jpeg", 0.9);

    return (
        <EditorShell title="Edit photo" onCancel={onCancel} onDone={done} busy={!img}>
            <canvas ref={canvasRef} className="mx-auto max-h-[45vh] max-w-full cursor-grab touch-none rounded-lg"
                onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag.current = { px: e.clientX, py: e.clientY, x: edit.x, y: edit.y }; }}
                onPointerMove={move} onPointerUp={() => { drag.current = null; }} />
            <Chips options={Object.keys(RATIOS)} value={edit.ratio} onChange={set("ratio")} />
            <Chips options={Object.keys(FILTERS)} value={edit.filter} onChange={set("filter")} />
            <Slider label="Zoom" min={1} max={3} step={0.01} value={edit.zoom} onChange={set("zoom")} />
            <Slider label="Brightness" min={50} max={150} value={edit.brightness} onChange={set("brightness")} />
            <Slider label="Contrast" min={50} max={150} value={edit.contrast} onChange={set("contrast")} />
            <Slider label="Saturation" min={0} max={200} value={edit.saturation} onChange={set("saturation")} />
            <input value={edit.text} onChange={(e) => set("text")(e.target.value)} maxLength={40} placeholder="Add text on photo" className="w-full rounded-lg border bg-transparent px-3 py-2 text-sm" />
            {edit.text && <Slider label="Text position" min={10} max={95} value={edit.textY} onChange={set("textY")} />}
            <div className="flex gap-4 text-sm underline">
                <button type="button" onClick={() => set("turn")((edit.turn + 90) % 360)}>Rotate</button>
                <button type="button" onClick={() => setEdit(START)}>Reset</button>
            </div>
        </EditorShell>
    );
};

export default PhotoEditor;
