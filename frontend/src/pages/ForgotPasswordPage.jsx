import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail } from "lucide-react";
import AuthLayout from "../components/auth/AuthLayout";
import { inputClass, labelClass, primaryButton, linkClass, focusRing } from "../components/auth/authStyles";

// Change this if your project names the backend address differently
const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const items = [{ icon: Mail, title: "Check your inbox", text: "We email you a link that works for 30 minutes." }];

const ForgotPasswordPage = () => {
    const [email, setEmail] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");
        setSubmitting(true);
        try {
            const res = await fetch(`${API}/api/auth/forgot-password`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message);
            setMessage(data.message);
        } catch (err) {
            setError(err.message || "Something went wrong. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AuthLayout activeTab="login" heading="Get back in the game." items={items} footnote="Never share your reset link.">
            <h2 className="text-3xl font-semibold tracking-tight">Forgot password?</h2>
            <p className="mt-1.5 text-[15px] text-[#5B647C] dark:text-[#9AA3BA]">Enter your account email.</p>

            <form onSubmit={handleSubmit} className="mt-7 flex flex-col gap-5">
                <div>
                    <label htmlFor="email" className={labelClass}>Email</label>
                    <input id="email" type="email" autoComplete="email" required value={email}
                        onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={inputClass} />
                </div>
                {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
                {message && <p role="status" className="text-sm text-green-700 dark:text-green-400">{message}</p>}
                <button type="submit" disabled={submitting} className={`${primaryButton} disabled:cursor-not-allowed disabled:opacity-60`}>
                    {submitting ? "Sending…" : "Send reset link"}
                </button>
            </form>

            <p className="mt-6 text-center text-sm">
                <Link to="/login" className={`rounded ${linkClass} ${focusRing}`}>Back to sign in</Link>
            </p>
        </AuthLayout>
    );
};

export default ForgotPasswordPage;