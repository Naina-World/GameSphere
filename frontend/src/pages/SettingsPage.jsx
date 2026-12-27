import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DeleteAccount from "../components/settings/DeleteAccount";
import { Camera, Save, UserRound, ShieldCheck } from "lucide-react";
import SecurityTab from "../components/settings/SecurityTab";
import AvatarCropper from "../components/settings/AvatarCropper";
import Avatar from "../components/common/Avatar";
import { useAuth } from "../context/AuthContext";
import { assetUrl, updateUserProfile, uploadAvatar } from "../services/userService";
import { cardClass, mutedText, accentButton } from "../components/appStyles";
import { inputClass, labelClass, focusRing } from "../components/auth/authStyles";

const AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif", "image/bmp"];

const SettingsPage = () => {
    const { user, setUser } = useAuth();
    const [form, setForm] = useState({
        name: user?.name || "",
        username: user?.username || "",
        bio: user?.bio || "",
    });
    const [tab, setTab] = useState("account");
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [cropFile, setCropFile] = useState(null); // picture being adjusted

    useEffect(() => {
        setForm({
            name: user?.name || "",
            username: user?.username || "",
            bio: user?.bio || "",
        });
    }, [user?.name, user?.username, user?.bio]);

    const updateField = (event) => {
        const { name, value } = event.target;
        setForm((current) => ({ ...current, [name]: value }));
        setError("");
        setSuccess("");
    };

    const togglePrivate = async (event) => {
        const isPrivate = event.target.checked;
        setError("");
        setSuccess("");
        try {
            const response = await updateUserProfile(user.id, { isPrivate });
            setUser((current) => ({ ...current, ...response.user }));
            setSuccess(isPrivate ? "Your account is now private." : "Your account is now public.");
        } catch (err) {
            setError(err.response?.data?.message || "Couldn't change your privacy setting.");
        }
    };

    const handleSave = async (event) => {
        event.preventDefault();
        setError("");
        setSuccess("");
        setSaving(true);

        try {
            const response = await updateUserProfile(user.id, {
                name: form.name.trim(),
                username: form.username.trim(),
                bio: form.bio.trim(),
            });
            setUser((current) => ({ ...current, ...response.user }));
            setSuccess("Your profile details have been saved.");
        } catch (err) {
            setError(err.response?.data?.message || "Couldn't save your profile. Please try again.");
        } finally {
            setSaving(false);
        }
    };

    // Choosing a picture opens the editor; it is uploaded when the user saves there
    const handleFileChange = (event) => {
        const input = event.target;
        const file = input.files?.[0];
        input.value = ""; // lets the same file be chosen again
        if (!file) return;
        setError("");
        setSuccess("");

        if (!AVATAR_TYPES.includes(file.type)) {
            setError("Choose a JPG, PNG, WEBP, GIF, AVIF or BMP image.");
            return;
        }
        if (file.size > 20 * 1024 * 1024) {
            setError("Your profile picture must be 20 MB or smaller.");
            return;
        }

        setCropFile(file);
    };

    const handleCropped = async (file) => {
        setCropFile(null);
        setUploading(true);
        try {
            const response = await uploadAvatar(user.id, file);
            setUser((current) => ({ ...current, ...response.user }));
            setSuccess("Your profile picture has been updated.");
        } catch (err) {
            setError(err.response?.data?.message || "Couldn't upload your picture. Please try again.");
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 lg:px-6">
            <header>
                <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
                <p className={`mt-1 text-sm ${mutedText}`}>
                    Manage your Game Sphere account and profile.
                </p>
            </header>

            <div className="flex gap-2 border-b border-[#E3E8F5] dark:border-[#232938]">
                {[["account", "Account", UserRound], ["security", "Security", ShieldCheck]].map(([key, label, Icon]) => (
                    <button
                        key={key}
                        type="button"
                        onClick={() => setTab(key)}
                        aria-current={tab === key ? "page" : undefined}
                        className={`flex items-center gap-2 border-b-2 px-3 py-3 text-sm font-semibold ${focusRing} ${
                            tab === key ? "border-[#025BF8] text-[#025BF8] dark:border-[#8B7CFF] dark:text-[#A99CFF]" : `border-transparent ${mutedText}`
                        }`}
                    >
                        <Icon size={16} aria-hidden="true" />
                        {label}
                    </button>
                ))}
            </div>

            {cropFile && <AvatarCropper file={cropFile} onCancel={() => setCropFile(null)} onSave={handleCropped} />}

            {tab === "security" && (
                <div className="space-y-6">
                    <SecurityTab />
                    {user?.role !== "admin" && <DeleteAccount />}
                </div>
            )}

            {tab === "account" && (
            <section className={`${cardClass} p-5 sm:p-6`}>
                <div className="flex items-center gap-2">
                    <UserRound size={18} aria-hidden="true" />
                    <h2 className="text-base font-semibold">Profile information</h2>
                </div>
                <p className={`mt-1 text-sm ${mutedText}`}>
                    Update the details other players see on your profile.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-4">
                    <Avatar user={user} size="h-20 w-20" textSize="text-2xl" />
                    <div className="space-y-2">
                        <label className={`${accentButton} cursor-pointer`}>
                            <Camera size={16} aria-hidden="true" />
                            {uploading ? "Uploading…" : "Choose picture"}
                            <input
                                type="file"
                                accept={AVATAR_TYPES.join(",")}
                                disabled={uploading}
                                className="sr-only"
                                onChange={handleFileChange}
                            />
                        </label>
                        <p className={`text-xs ${mutedText}`}>JPG, PNG, WEBP, GIF, AVIF or BMP. Maximum 20 MB.</p>
                    </div>
                </div>

                <div className="mt-3">
                    {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
                    {success && <p role="status" className="text-sm text-emerald-600 dark:text-emerald-400">{success}</p>}
                </div>

                <label className="mt-4 flex items-center gap-3 text-sm">
                    <input type="checkbox" checked={Boolean(user?.isPrivate)} onChange={togglePrivate} />
                    Private account (only approved followers see your posts)
                </label>

                <form onSubmit={handleSave} className="mt-7 space-y-5">
                    <div>
                        <label htmlFor="settings-name" className={labelClass}>Display name</label>
                        <input
                            id="settings-name"
                            name="name"
                            value={form.name}
                            onChange={updateField}
                            minLength={2}
                            maxLength={40}
                            required
                            className={inputClass}
                            placeholder="Your display name"
                        />
                    </div>

                    <div>
                        <label htmlFor="settings-username" className={labelClass}>Username</label>
                        <div className="relative">
                            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[#5B647C] dark:text-[#9AA3BA]">@</span>
                            <input
                                id="settings-username"
                                name="username"
                                value={form.username}
                                onChange={updateField}
                                minLength={3}
                                maxLength={20}
                                pattern="[A-Za-z0-9._\-]{3,20}"
                                required
                                className={`${inputClass} pl-8`}
                                placeholder="your.username"
                            />
                        </div>
                        <p className={`mt-1 text-xs ${mutedText}`}>3–20 letters, numbers, dots, underscores or hyphens.</p>
                    </div>

                    <div>
                        <div className="flex items-center justify-between gap-3">
                            <label htmlFor="settings-bio" className={labelClass}>Bio</label>
                            <span className={`text-xs ${mutedText}`}>{form.bio.length}/300</span>
                        </div>
                        <textarea
                            id="settings-bio"
                            name="bio"
                            value={form.bio}
                            onChange={updateField}
                            maxLength={300}
                            rows={4}
                            className={`${inputClass} resize-y`}
                            placeholder="Tell other players a little about yourself…"
                        />
                    </div>

                    <div>
                        <label htmlFor="settings-email" className={labelClass}>Email address</label>
                        <input
                            id="settings-email"
                            value={user?.email || ""}
                            readOnly
                            className={`${inputClass} cursor-not-allowed opacity-70`}
                        />
                        <p className={`mt-1 text-xs ${mutedText}`}>Email changes are not available in this account settings step.</p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E3E8F5] pt-5 dark:border-[#232938]">
                        <p className={`flex items-center gap-2 text-xs ${mutedText}`}>
                            <ShieldCheck size={15} aria-hidden="true" />
                            Your changes are saved to your account.
                        </p>
                        <button type="submit" disabled={saving || uploading} className={`${accentButton} disabled:cursor-not-allowed disabled:opacity-60`}>
                            <Save size={16} aria-hidden="true" />
                            {saving ? "Saving…" : "Save changes"}
                        </button>
                    </div>
                </form>
            </section>
            )}

            <p className={`text-xs ${mutedText}`}>
                <Link to="/terms" className="underline">Terms and privacy</Link>
                {" · "}
                <Link to="/community-guidelines" className="underline">Community guidelines</Link>
            </p>
        </div>
    );
};

export default SettingsPage;
