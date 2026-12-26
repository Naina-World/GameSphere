import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { KeyRound } from "lucide-react";
import AuthLayout from "../components/auth/AuthLayout";
import PasswordInput from "../components/auth/PasswordInput";
import { labelClass, primaryButton, linkClass, focusRing } from "../components/auth/authStyles";

// Change this if your project names the backend address differently
const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const items = [{ icon: KeyRound, title: "Choose a new password", text: "Use at least 8 characters." }];

const ResetPasswordPage = () => {
    const { token } = useParams();
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [done, setDone] = useState(false);
    const mismatch = confirm !== "" && password !== confirm;

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (password !== confirm) return;
        setError("");
        setSubmitting(true);
        try {
            const res = await fetch(`${API}/api/auth/reset-password`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ token, password }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message);
            setDone(true);
        } catch (err) {
            setError(err.message || "Something went wrong. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AuthLayout activeTab="login" heading="Almost there." items={items} footnote="Never share your reset link.">
            <h2 className="text-3xl font-semibold tracking-tight">Set a new password</h2>

            {done ? (
                <p role="status" className="mt-5 text-sm text-green-700 dark:text-green-400">Password updated.</p>
            ) : (
                <form onSubmit={handleSubmit} className="mt-7 flex flex-col gap-5">
                    <div>
                        <label htmlFor="password" className={labelClass}>New password</label>
                        <PasswordInput id="password" autoComplete="new-password" required minLength={8}
                            value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" />
                    </div>
                    <div>
                        <label htmlFor="confirm" className={labelClass}>Confirm password</label>
                        <PasswordInput id="confirm" autoComplete="new-password" required invalid={mismatch}
                            value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Re-enter your password" />
                        {mismatch && <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">Passwords don't match.</p>}
                    </div>
                    {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
                    <button type="submit" disabled={submitting} className={`${primaryButton} disabled:cursor-not-allowed disabled:opacity-60`}>
                        {submitting ? "Saving…" : "Update password"}
                    </button>
                </form>
            )}

            <p className="mt-6 text-center text-sm">
                <Link to="/login" className={`rounded ${linkClass} ${focusRing}`}>Back to sign in</Link>
            </p>
        </AuthLayout>
    );
};

export default ResetPasswordPage;