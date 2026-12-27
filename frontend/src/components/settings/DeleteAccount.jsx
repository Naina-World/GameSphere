import { useState } from "react";
import { Trash2 } from "lucide-react";
import PasswordInput from "../auth/PasswordInput";
import { labelClass, focusRing } from "../auth/authStyles";
import { cardClass, mutedText, ghostButton } from "../appStyles";
import { deleteAccount } from "../../services/userService";
import { errorText } from "../../services/postService";

const dangerButton = `inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#E11D48] px-4 text-sm font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`;

const DeleteAccount = () => {
    const [open, setOpen] = useState(false);
    const [password, setPassword] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    const submit = async (e) => {
        e.preventDefault();
        setError("");
        setBusy(true);
        try {
            await deleteAccount(password);
            window.location.replace("/"); // a full reload clears everything held in memory
        } catch (err) {
            setError(errorText(err));
            setBusy(false);
        }
    };

    const cancel = () => {
        setOpen(false);
        setPassword("");
        setError("");
    };

    return (
        <section className={`${cardClass} space-y-4 p-5 sm:p-6`}>
            <h2 className="text-base font-semibold">Delete account</h2>
            <p className={`text-sm ${mutedText}`}>
                This permanently removes your profile, posts, stories, comments, likes and followers, plus the squads and events you created.
                Messages you sent stay in other people's chats, shown as "Deleted user". Communities you own pass to the longest-standing member.
                This cannot be undone.
            </p>
            {!open ? (
                <button type="button" onClick={() => setOpen(true)} className={dangerButton}>
                    <Trash2 size={16} aria-hidden="true" />
                    Delete my account
                </button>
            ) : (
                <form onSubmit={submit} className="space-y-4">
                    <label className="block">
                        <span className={labelClass}>Enter your password to confirm</span>
                        <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
                    </label>
                    {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
                    <div className="flex flex-wrap gap-2">
                        <button type="submit" disabled={busy || !password} className={dangerButton}>{busy ? "Deleting…" : "Permanently delete"}</button>
                        <button type="button" onClick={cancel} disabled={busy} className={ghostButton}>Cancel</button>
                    </div>
                </form>
            )}
        </section>
    );
};

export default DeleteAccount;
