import { useEffect, useRef, useState } from "react";
import { FILTERS, drawText, Slider, Chips, EditorShell } from "./editorUtils";

const MAX_SECONDS = 60;
const TYPES = ["video/mp4", "video/webm;codecs=vp9,opus", "video/webm"];

// Trim, speed, filter, text and mute. The result is recorded in real time.
const ReelEditor = ({ file, onCancel, onDone }) => {
    const [url, setUrl] = useState("");
    const [length, setLength] = useState(0);
    const [edit, setEdit] = useState({ start: 0, end: 0, speed: "1x", filter: "Normal", text: "", muted: false });
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const audio = useRef(null);
    const recorder = useRef(null);
    const cancelled = useRef(false);
    const set = (key) => (value) => setEdit((e) => ({ ...e, [key]: value }));
    const rate = parseFloat(edit.speed);

    useEffect(() => {
        const objectUrl = URL.createObjectURL(file);
        setUrl(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
    }, [file]);

    useEffect(() => () => { audio.current?.ctx.close(); }, []);

    useEffect(() => {
        if (videoRef.current) videoRef.current.playbackRate = rate;
    }, [rate, url]);

    // Draw every frame and keep playback inside the trimmed part
    useEffect(() => {
        let frame;
        const draw = () => {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            if (video && video.videoWidth) {
                const ctx = canvas.getContext("2d");
                ctx.filter = FILTERS[edit.filter];
                ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                drawText(ctx, edit.text, 82);
                if (video.currentTime >= edit.end || video.ended) {
                    if (recorder.current?.state === "recording") recorder.current.stop();
                    else {
                        video.currentTime = edit.start;
                        video.play().catch(() => {});
                    }
                }
            }
            frame = requestAnimationFrame(draw);
        };
        draw();
        return () => cancelAnimationFrame(frame);
    }, [edit]);

    const loaded = (e) => {
        const video = e.target;
        // Some recorded videos report no length until you seek to the end
        if (!Number.isFinite(video.duration)) {
            video.currentTime = 1e7;
            return;
        }
        if (!video.videoWidth) {
            if (video.readyState >= 1) setError("This video format is not supported. Try an MP4 (H.264) or WebM file.");
            return;
        }
        if (length) return;
        video.currentTime = 0;
        const scale = Math.min(1, 1280 / Math.max(video.videoWidth, video.videoHeight));
        canvasRef.current.width = Math.round(video.videoWidth * scale);
        canvasRef.current.height = Math.round(video.videoHeight * scale);
        setLength(video.duration);
        setEdit((s) => ({ ...s, end: Math.min(video.duration, MAX_SECONDS) }));
        video.playbackRate = rate;
    };

    const trim = (key) => (value) => {
        setEdit((s) => {
            const next = { ...s, [key]: value };
            if (key === "start") next.end = Math.min(length, Math.max(next.end, value + 1));
            else next.start = Math.max(0, Math.min(next.start, value - 1));
            return next;
        });
        videoRef.current.currentTime = value;
    };

    const save = async () => {
        const type = TYPES.find((t) => window.MediaRecorder?.isTypeSupported(t));
        if (!type) return setError("This browser cannot edit videos. Try the latest Chrome.");
        if ((edit.end - edit.start) / rate > MAX_SECONDS) return setError(`Reel must be ${MAX_SECONDS} seconds or shorter`);
        setSaving(true);
        setError("");
        const video = videoRef.current;
        if (!audio.current) {
            const ctx = new AudioContext();
            const out = ctx.createMediaStreamDestination();
            ctx.createMediaElementSource(video).connect(out);
            audio.current = { ctx, out };
        }
        await audio.current.ctx.resume();
        video.pause();
        await new Promise((resolve) => {
            video.addEventListener("seeked", resolve, { once: true });
            video.currentTime = edit.start;
        });
        const tracks = [...canvasRef.current.captureStream(30).getVideoTracks()];
        if (!edit.muted) tracks.push(...audio.current.out.stream.getAudioTracks());
        const chunks = [];
        const rec = new MediaRecorder(new MediaStream(tracks), { mimeType: type, videoBitsPerSecond: 2_200_000 });
        rec.ondataavailable = (e) => chunks.push(e.data);
        rec.onstop = () => {
            if (cancelled.current) return;
            const mime = type.split(";")[0];
            onDone(new File(chunks, `reel.${mime.split("/")[1]}`, { type: mime }));
        };
        recorder.current = rec;
        await video.play();
        rec.start();
    };

    const cancel = () => {
        cancelled.current = true;
        onCancel();
    };

    return (
        <EditorShell title="Edit reel" onCancel={cancel} onDone={save} busy={saving || !length} doneLabel={saving ? "Saving…" : "Done"}>
            <div className="relative w-full overflow-hidden rounded-lg bg-black [container-type:inline-size]">
                <video ref={videoRef} src={url || undefined} playsInline autoPlay controls={!saving} muted={edit.muted} preload="auto"
                    onLoadedMetadata={loaded} onDurationChange={loaded}
                    onError={() => url && setError("This video cannot be played here. Try an MP4 (H.264) or WebM file.")}
                    style={{ filter: FILTERS[edit.filter] }} className="mx-auto block max-h-[45vh] min-h-40 max-w-full" />
                {edit.text && <p className="pointer-events-none absolute inset-x-0 top-[75%] text-center text-[7cqw] font-bold text-white [text-shadow:0_0_4px_black]">{edit.text}</p>}
            </div>
            <canvas ref={canvasRef} className="pointer-events-none absolute h-px w-px opacity-0" />
            {saving && <p className="text-sm">Keep this tab open while the reel is saved.</p>}
            {error && <p role="alert" className="text-sm text-[#F43F5E]">{error}</p>}
            <fieldset disabled={saving} className="space-y-3">
                <Slider label={`Start ${edit.start.toFixed(1)}s`} min={0} max={Math.max(0, length - 1)} step={0.1} value={edit.start} onChange={trim("start")} />
                <Slider label={`End ${edit.end.toFixed(1)}s`} min={1} max={length} step={0.1} value={edit.end} onChange={trim("end")} />
                <p className="text-xs">Final length: {((edit.end - edit.start) / rate).toFixed(1)}s</p>
                <Chips options={["0.5x", "1x", "1.5x", "2x"]} value={edit.speed} onChange={set("speed")} />
                <Chips options={Object.keys(FILTERS)} value={edit.filter} onChange={set("filter")} />
                <input value={edit.text} onChange={(e) => set("text")(e.target.value)} maxLength={40} placeholder="Add text on reel" className="w-full rounded-lg border bg-transparent px-3 py-2 text-sm" />
                <label className="flex gap-2 text-sm">
                    <input type="checkbox" checked={edit.muted} onChange={(e) => set("muted")(e.target.checked)} /> Mute audio
                </label>
            </fieldset>
        </EditorShell>
    );
};

export default ReelEditor;
