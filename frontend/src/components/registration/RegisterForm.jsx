import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { inputClass, labelClass, primaryButton, linkClass, focusRing } from "../auth/authStyles";
import PasswordInput from "../auth/PasswordInput";
import GamePicker from "./GamePicker";
// import { registerUser } from "../../services/authService";
import { useAuth } from "../../context/AuthContext";

const strengthLabels = ["", "Weak", "Getting stronger", "Good", "Strong"];

const getStrength = (pw) => {
    if (!pw) return 0;
    let score = 0;
    if (pw.length >= 8) score++;
    if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
    if (/\d/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    return Math.max(score, 1);
};

const RegisterForm = () => {
    const [form, setForm] = useState({
        displayName: "",
        username: "",
        email: "",
        password: "",
        confirmPassword: "",
    });
    const [games, setGames] = useState([]);
    const [agreed, setAgreed] = useState(false);
    const [termsError, setTermsError] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const strength = getStrength(form.password);
    const mismatch = form.confirmPassword !== "" && form.password !== form.confirmPassword;

    const update = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

    const toggleGame = (game) =>
        setGames((list) => (list.includes(game) ? list.filter((g) => g !== game) : [...list, game]));

    const { register } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (form.password !== form.confirmPassword) return;
        if (!agreed) {
            setTermsError(true);
            return;
        }

        setError("");
        setSubmitting(true);
        try {
            const { displayName, username, email, password } = form;
            // await registerUser({ displayName, username, email, password, games, termsAccepted: agreed });
            // navigate("/login");
            await register({ displayName, username, email, password, games, termsAccepted: agreed });
navigate("/home");
        } catch (err) {
            setError(err.response?.data?.message || err.message || "Registration failed. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div>
            <h2 className="text-3xl font-semibold tracking-tight">Create your account</h2>
            <p className="mt-1.5 text-[15px] text-[#5B647C] dark:text-[#9AA3BA]">
                Set up your profile in under a minute.
            </p>

            <form onSubmit={handleSubmit} className="mt-7 flex flex-col gap-5">
                <div className="grid gap-5 sm:grid-cols-2 sm:gap-3">
                    <div>
                        <label htmlFor="displayName" className={labelClass}>Display name</label>
                        <input
                            id="displayName"
                            name="displayName"
                            type="text"
                            autoComplete="name"
                            required
                            value={form.displayName}
                            onChange={update}
                            placeholder="Arjun Rao"
                            className={inputClass}
                        />
                    </div>
                    <div>
                        <label htmlFor="username" className={labelClass}>Username</label>
                        <input
                            id="username"
                            name="username"
                            type="text"
                            autoComplete="username"
                            required
                            value={form.username}
                            onChange={update}
                            placeholder="arjun.gg"
                            className={inputClass}
                        />
                    </div>
                </div>

                <div>
                    <label htmlFor="email" className={labelClass}>Email</label>
                    <input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={form.email}
                        onChange={update}
                        placeholder="you@example.com"
                        className={inputClass}
                    />
                </div>

                <div>
                    <label htmlFor="password" className={labelClass}>Password</label>
                    <PasswordInput
                        id="password"
                        name="password"
                        autoComplete="new-password"
                        required
                        minLength={8}
                        value={form.password}
                        onChange={update}
                        placeholder="At least 8 characters"
                    />
                    <div className="mt-2.5 flex items-center gap-3">
                        <div className="flex flex-1 gap-1.5" aria-hidden="true">
                            {[1, 2, 3, 4].map((n) => (
                                <span
                                    key={n}
                                    className={`h-1 flex-1 rounded-full transition-colors ${
                                        n <= strength ? "bg-[#10B981] dark:bg-[#34D399]" : "bg-[#E3E8F5] dark:bg-[#232938]"
                                    }`}
                                />
                            ))}
                        </div>
                        <span aria-live="polite" className="min-w-[6.5rem] text-right text-xs text-[#5B647C] dark:text-[#9AA3BA]">
                            {strengthLabels[strength]}
                        </span>
                    </div>
                </div>

                <div>
                    <label htmlFor="confirmPassword" className={labelClass}>Confirm password</label>
                    <PasswordInput
                        id="confirmPassword"
                        name="confirmPassword"
                        autoComplete="new-password"
                        required
                        value={form.confirmPassword}
                        onChange={update}
                        placeholder="Re-enter your password"
                        invalid={mismatch}
                        aria-describedby="confirm-error"
                    />
                    <p
                        id="confirm-error"
                        aria-live="polite"
                        className="mt-1.5 min-h-[1rem] text-xs text-red-600 dark:text-red-400"
                    >
                        {mismatch ? "Passwords don't match." : ""}
                    </p>
                </div>

                <GamePicker selected={games} onToggle={toggleGame} />

                <div>
                    <label className="flex items-center gap-2.5 text-sm text-[#3C4560] dark:text-[#C9CEDF]">
                        <input
                            type="checkbox"
                            checked={agreed}
                            onChange={(e) => {
                                setAgreed(e.target.checked);
                                setTermsError(false);
                            }}
                            aria-describedby="terms-error"
                            className={`h-5 w-5 shrink-0 rounded accent-[#025BF8] dark:accent-[#8B7CFF] ${focusRing}`}
                        />
                        <span>
                            I agree to the{" "}
                            <Link to="/terms" target="_blank" rel="noreferrer" className={`rounded ${linkClass}`}>Terms</Link> and{" "}
                            <Link to="/community-guidelines" target="_blank" rel="noreferrer" className={`rounded ${linkClass}`}>Community guidelines</Link>.
                        </span>
                    </label>
                    <p
                        id="terms-error"
                        role="alert"
                        className="mt-1.5 min-h-[1rem] text-xs text-red-600 dark:text-red-400"
                    >
                        {termsError ? "Agree to the Terms and Community guidelines to create your account." : ""}
                    </p>
                </div>

                {error && (
                    <p role="alert" className="text-sm text-red-600 dark:text-red-400">
                        {error}
                    </p>
                )}

                <button type="submit" disabled={submitting} className={`${primaryButton} disabled:cursor-not-allowed disabled:opacity-60`}>
                    {submitting ? "Creating account…" : "Create account"}
                </button>
            </form>

            <p className="mt-6 text-center text-sm text-[#5B647C] dark:text-[#9AA3BA]">
                Already have an account?{" "}
                <Link to="/login" className={`rounded ${linkClass} ${focusRing}`}>Sign in</Link>
            </p>
        </div>
    );
};

export default RegisterForm;