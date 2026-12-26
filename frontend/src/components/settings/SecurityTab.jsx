import { useState } from "react";
import PasswordInput from "../auth/PasswordInput";
import { labelClass } from "../auth/authStyles";
import { cardClass, accentButton } from "../appStyles";
import { changePassword } from "../../services/day7Service";
import { errorText } from "../../services/postService";

const empty = { currentPassword: "", newPassword: "", confirm: "" };
const fields = [
    ["currentPassword", "Current password", "current-password"],
    ["newPassword", "New password", "new-password"],
    ["confirm", "Confirm new password", "new-password"],
];

const SecurityTab = () => {
    const [form, setForm] = useState(empty);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const submit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");
        if (form.newPassword !== form.confirm) return setError("New passwords do not match");
        setBusy(true);
        try {
            await changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword });
            setForm(empty);
            setSuccess("Your password has been changed.");
        } catch (err) {
            setError(errorText(err));
        }
        setBusy(false);
    };

    return (
        <form onSubmit={submit} className={`${cardClass} space-y-4 p-5 sm:p-6`}>
            <h2 className="text-base font-semibold">Change password</h2>
            {fields.map(([name, label, autoComplete]) => (
                <label key={name} className="block">
                    <span className={labelClass}>{label}</span>
                    <PasswordInput value={form[name]} onChange={(e) => setForm({ ...form, [name]: e.target.value })} autoComplete={autoComplete} minLength={name === "currentPassword" ? undefined : 8} required />
                </label>
            ))}
            {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
            {success && <p role="status" className="text-sm text-emerald-600 dark:text-emerald-400">{success}</p>}
            <button type="submit" disabled={busy} className={accentButton}>{busy ? "Saving…" : "Change password"}</button>
        </form>
    );
};

export default SecurityTab;
