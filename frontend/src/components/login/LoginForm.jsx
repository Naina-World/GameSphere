import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { inputClass, labelClass, primaryButton, linkClass, focusRing } from "../auth/authStyles";
import PasswordInput from "../auth/PasswordInput";
// import { loginUser } from "../../services/authService";
import { useAuth } from "../../context/AuthContext";

const LoginForm = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const navigate = useNavigate();
    const { login } = useAuth();
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSubmitting(true);
        try {
            await login({ email, password });
            navigate("/home");
        } catch (err) {
            setError(err.response?.data?.message || err.message || "Sign in failed. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div>
            <h2 className="text-3xl font-semibold tracking-tight">Welcome back</h2>
            <p className="mt-1.5 text-[15px] text-[#5B647C] dark:text-[#9AA3BA]">
                Sign in to pick up where you left off.
            </p>

            <form onSubmit={handleSubmit} className="mt-7 flex flex-col gap-5">
                <div>
                    <label htmlFor="email" className={labelClass}>Email or username</label>
                    <input
                        id="email"
                        type="text"
                        autoComplete="username"
                        autoCapitalize="none"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com or arjun.gg"
                        className={inputClass}
                    />
                </div>

                <div>
                    <div className="mb-1.5 flex items-center justify-between">
                        <label htmlFor="password" className="text-[13px] font-medium text-[#3C4560] dark:text-[#B4BBD0]">
                            Password
                        </label>
                        <Link to="/forgot-password" className={`rounded text-[13px] ${linkClass} ${focusRing}`}>
                            Forgot password?
                        </Link>
                    </div>
                    <PasswordInput
                        id="password"
                        autoComplete="current-password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Your password"
                    />
                </div>

                {error && (
                    <p role="alert" className="text-sm text-red-600 dark:text-red-400">
                        {error}
                    </p>
                )}

                <button type="submit" disabled={submitting} className={`${primaryButton} disabled:cursor-not-allowed disabled:opacity-60`}>
                    {submitting ? "Signing in…" : "Sign in"}
                </button>
            </form>

            <p className="mt-6 text-center text-sm text-[#5B647C] dark:text-[#9AA3BA]">
                New to Game Sphere?{" "}
                <Link to="/register" className={`rounded ${linkClass} ${focusRing}`}>Create an account</Link>
            </p>
        </div>
    );
};

export default LoginForm;