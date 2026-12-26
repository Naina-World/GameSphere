import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Share2, UserPlus, UserCheck, Flag } from "lucide-react";
import Avatar from "../components/common/Avatar";
import UserListModal from "../components/common/UserListModal";
import PostList from "../components/posts/PostList";
import { getFeed } from "../services/postService";
import { useAuth } from "../context/AuthContext";
import { getUserProfile, followUser, unfollowUser, getConnections } from "../services/userService";
import { cardClass, mutedText, accentButton, ghostButton } from "../components/appStyles";
import { focusRing } from "../components/auth/authStyles";

import MessageButton from "../components/chat/MessageButton";
import { createReport, reportErrorText } from "../services/reportService";
const gameName = (game) => (game && typeof game === "object" ? game.name || game.title || "Game" : "Game");

const Stat = ({ value, label, onClick }) => (
    <button type="button" onClick={onClick} disabled={!onClick} className="text-left">
        <p className="text-xl font-semibold">{value.toLocaleString()}</p>
        <p className={`text-xs ${mutedText}`}>{label}</p>
    </button>
);

const ProfilePage = () => {
    const { username } = useParams();
    const { user: me } = useAuth();
    const target = username || me.username;

    const [profile, setProfile] = useState(null);
    const [status, setStatus] = useState("loading"); // loading | ready | notfound | error
    const [tab, setTab] = useState("posts");
    const [followBusy, setFollowBusy] = useState(false);
    const [copied, setCopied] = useState(false);

    const [list, setList] = useState(null); // "followers" | "following" | null
    const profileId = profile?.id;
    const fetchPosts = useCallback((p) => getFeed("foryou", p, { author: profileId }), [profileId]);
    const fetchList = useCallback((p) => getConnections(profileId, list, p), [profileId, list]);

    useEffect(() => {
        let active = true;
        setStatus("loading");
        setTab("posts");
        setList(null);
        getUserProfile(target)
            .then((data) => {
                if (!active) return;
                setProfile(data.user);
                setStatus("ready");
            })
            .catch((err) => {
                if (active) setStatus(err.response?.status === 404 ? "notfound" : "error");
            });
        return () => {
            active = false;
        };
    }, [target]);

    const toggleFollow = async () => {
        if (!profile || followBusy) return;
        setFollowBusy(true);
        try {
            const data = profile.isFollowing || profile.isRequested ? await unfollowUser(profile.id) : await followUser(profile.id);
            setProfile((p) => ({
                ...p,
                isFollowing: data.isFollowing,
                isRequested: Boolean(data.isRequested),
                followersCount: data.followersCount,
                canView: !p.isPrivate || data.isFollowing,
            }));
        } catch {
            // keep the current state if the request fails
        } finally {
            setFollowBusy(false);
        }
    };

    const copyLink = async () => {
        try {
            await navigator.clipboard.writeText(`${window.location.origin}/profile/${profile.username}`);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // clipboard can be blocked; ignore
        }
    };

    if (status === "loading") {
        return (
            <div className="flex justify-center py-24">
                <span
                    role="status"
                    aria-label="Loading profile"
                    className="h-8 w-8 animate-spin rounded-full border-2 border-[#CBD5F0] border-t-[#025BF8] dark:border-[#232938] dark:border-t-[#8B7CFF]"
                />
            </div>
        );
    }

    if (status !== "ready") {
        return (
            <div className="mx-auto max-w-md px-4 py-24 text-center">
                <h1 className="text-xl font-semibold">
                    {status === "notfound" ? "Player not found" : "Could not load this profile"}
                </h1>
                <p className={`mt-2 text-sm ${mutedText}`}>
                    {status === "notfound" ? "That username does not exist." : "Check your connection and try again."}
                </p>
                <Link to="/home" className={`${accentButton} mt-5`}>
                    Back to Home
                </Link>
            </div>
        );
    }

    const tabs = [
        { key: "posts", label: "Posts" },
        { key: "games", label: "Games" },
    ];

    return (
        <div className="mx-auto max-w-4xl space-y-4 px-4 py-6 lg:px-6">
            <section className={`${cardClass} overflow-hidden`}>
                <div className="px-5 pt-6 pb-0 sm:px-6">
                    <div className="flex flex-col items-start gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                        <Avatar
                            user={profile}
                            size="h-24 w-24 sm:h-40 sm:w-40"
                            textSize="text-5xl"
                        />
                        <div className="flex flex-wrap items-center gap-2">
                            {profile.isSelf ? (
                                <Link to="/settings" className={accentButton}>
                                    Edit profile
                                </Link>
                            ) : (
                                <>
                                <MessageButton userId={profile.id} />
                                <button
                                    type="button"
                                    onClick={toggleFollow}
                                    disabled={followBusy}
                                    aria-pressed={profile.isFollowing}
                                    className={profile.isFollowing ? ghostButton : accentButton}
                                >
                                    {profile.isFollowing ? (
                                        <UserCheck size={16} aria-hidden="true" />
                                    ) : (
                                        <UserPlus size={16} aria-hidden="true" />
                                    )}
                                    {profile.isFollowing ? "Following" : profile.isRequested ? "Requested" : "Follow"}
                                </button>
                                </>
                            )}
                            {!profile.isSelf && <button
                                type="button"
                                onClick={async () => {
                                    const reason = window.prompt("Why are you reporting this profile? (5-500 characters)");
                                    if (!reason) return;
                                    try {
                                        await createReport({ targetType: "profile", targetId: profile.id, reason });
                                        window.alert("Report submitted to the moderation team.");
                                    } catch (error) { window.alert(reportErrorText(error)); }
                                }}
                                aria-label="Report profile"
                                title="Report profile"
                                className={`flex h-10 w-10 items-center justify-center rounded-xl border border-[#CBD5F0] transition hover:bg-[#F3F6FF] dark:border-[#2E3550] dark:hover:bg-white/5 ${focusRing}`}
                            ><Flag size={16} aria-hidden="true" /></button>}
                            <button
                                type="button"
                                onClick={copyLink}
                                aria-label="Copy profile link"
                                title={copied ? "Link copied" : "Copy profile link"}
                                className={`flex h-10 w-10 items-center justify-center rounded-xl border border-[#CBD5F0] transition hover:bg-[#F3F6FF] dark:border-[#2E3550] dark:hover:bg-white/5 ${focusRing}`}
                            >
                                <Share2 size={16} aria-hidden="true" />
                            </button>
                        </div>
                    </div>

                    <h1 className="mt-3 text-2xl font-semibold tracking-tight">{profile.name}</h1>
                    <p className={`text-sm ${mutedText}`}>@{profile.username}</p>

                    {profile.bio ? (
                        <p className="mt-3 max-w-xl text-[15px] leading-relaxed">{profile.bio}</p>
                    ) : (
                        profile.isSelf && (
                            <p className={`mt-3 text-sm ${mutedText}`}>
                                Add a bio in <Link to="/settings" className="font-semibold text-[#025BF8] hover:underline dark:text-[#A99CFF]">Settings</Link>.
                            </p>
                        )
                    )}

                    <div className="mt-4 flex gap-8">
                        <Stat value={profile.postsCount} label="Posts" />
                        <Stat value={profile.followersCount} label="Followers" onClick={profile.canView ? () => setList("followers") : undefined} />
                        <Stat value={profile.followingCount} label="Following" onClick={profile.canView ? () => setList("following") : undefined} />
                    </div>

                    <div role="tablist" aria-label="Profile sections" className="mt-4 flex gap-6 border-t border-[#E3E8F5] dark:border-[#232938]">
                        {tabs.map(({ key, label }) => (
                            <button
                                key={key}
                                type="button"
                                role="tab"
                                aria-selected={tab === key}
                                onClick={() => setTab(key)}
                                className={`-mb-px border-b-2 py-3 text-sm font-medium transition ${focusRing} ${
                                    tab === key
                                        ? "border-[#025BF8] text-black dark:border-[#8B7CFF] dark:text-white"
                                        : `border-transparent ${mutedText} hover:text-black dark:hover:text-white`
                                }`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                </div>
            </section>

            {!profile.canView && (
                <p className={`${cardClass} p-10 text-center text-sm ${mutedText}`}>This account is private. Follow to see their posts.</p>
            )}

            {profile.canView && tab === "posts" && <PostList key={`${profile.id}-${profile.isFollowing}`} fetchPage={fetchPosts} />}

            {profile.canView && tab === "games" && (
                <section className={`${cardClass} p-5`}>
                    {profile.games?.length ? (
                        <ul className="grid gap-3 sm:grid-cols-2">
                            {profile.games.map((game, i) => (
                                <li
                                    key={game?._id || i}
                                    className="flex items-center gap-3 rounded-xl border border-[#E3E8F5] p-3 dark:border-[#232938]"
                                >
                                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EEF1FF] text-sm font-bold text-[#025BF8] dark:bg-[#1A1F2C] dark:text-[#A99CFF]">
                                        {gameName(game).charAt(0).toUpperCase()}
                                    </span>
                                    <p className="truncate text-sm font-semibold">{gameName(game)}</p>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className={`py-6 text-center text-sm ${mutedText}`}>No games added yet.</p>
                    )}
                </section>
            )}
            {list && <UserListModal title={list === "followers" ? "Followers" : "Following"} fetchPage={fetchList} onClose={() => setList(null)} />}
        </div>
    );
};

export default ProfilePage;