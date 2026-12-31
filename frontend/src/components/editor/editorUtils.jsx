import { accentButton, ghostButton, cardClass } from "../appStyles";

export const FILTERS = {
    Normal: "none",
    Clarendon: "contrast(1.2) saturate(1.35)",
    Juno: "saturate(1.5) contrast(1.1) sepia(0.15)",
    Lark: "brightness(1.12) saturate(1.15)",
    Gingham: "brightness(1.05) sepia(0.2) contrast(0.9)",
    Moon: "grayscale(1) brightness(1.1) contrast(1.1)",
};

export const drawText = (ctx, text, y) => {
    if (!text) return;
    const { width, height } = ctx.canvas;
    ctx.filter = "none";
    ctx.font = `bold ${Math.round(width / 14)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.lineWidth = width / 110;
    ctx.strokeStyle = "black";
    ctx.fillStyle = "white";
    ctx.strokeText(text, width / 2, (height * y) / 100, width * 0.92);
    ctx.fillText(text, width / 2, (height * y) / 100, width * 0.92);
};

export const Slider = ({ label, value, onChange, min, max, step = 1 }) => (
    <label className="flex items-center gap-3 text-sm">
        <span className="w-24 shrink-0">{label}</span>
        <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="min-w-0 flex-1" />
    </label>
);

export const Chips = ({ options, value, onChange }) => (
    <div className="flex gap-2 overflow-x-auto pb-1">
        {options.map((o) => (
            <button key={o} type="button" aria-pressed={o === value} onClick={() => onChange(o)}
                className={`shrink-0 rounded-full border px-3 py-1 text-xs ${o === value ? "border-[#025BF8] bg-[#025BF8] text-white" : "border-[#CBD5F0] dark:border-[#2E3550]"}`}>
                {o}
            </button>
        ))}
    </div>
);

export const EditorShell = ({ title, onCancel, onDone, busy, doneLabel = "Done", children }) => (
    <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-50 overflow-y-auto bg-black/80 p-4">
        <div className={`${cardClass} mx-auto w-full max-w-md space-y-3 p-4`}>
            <h2 className="font-semibold">{title}</h2>
            {children}
            <div className="flex justify-end gap-2">
                <button type="button" onClick={onCancel} disabled={busy} className={ghostButton}>Cancel</button>
                <button type="button" onClick={onDone} disabled={busy} className={accentButton}>{doneLabel}</button>
            </div>
        </div>
    </div>
);
