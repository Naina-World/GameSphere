import { useState } from "react";
import { NavLink, useLocation, Outlet, useNavigate } from "react-router-dom";
import {
    House,
    Compass,
    Users,
    Gamepad2,
    Crosshair,
    Calendar,
    MessageSquare,
    Bell,
    User,
    Bookmark,
    Settings,
    LogOut,
    Menu,
    X,
    Plus,
    Clapperboard,
} from "lucide-react";
import Avatar from "../common/Avatar";
import { useChat } from "../../context/ChatContext";
import { useAuth } from "../../context/AuthContext";
import { focusRing } from "../auth/authStyles";
import { mutedText } from "../appStyles";

const baseLink = `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${focusRing}`;
const activeLink = "bg-[#E9EEFC] text-[#025BF8] dark:bg-[#1A1F2C] dark:text-white";
const idleLink =
    "text-[#5B647C] hover:bg-[#F0F3FC] hover:text-black dark:text-[#9AA3BA] dark:hover:bg-white/5 dark:hover:text-white";

const MOBILE_TABS = ["home", "explore", "squad", "messages", "profile"];

const AppLayout = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const { unread, noticeCount } = useChat();

    // Items without a "to" are pages that are not built yet
    const navItems = [
        { key: "home", label: "Home", to: "/home", icon: House },
        { key: "explore", label: "Explore", to: "/explore", icon: Compass },
        { key: "reels", label: "Reels", to: "/reels", icon: Clapperboard },
        { key: "communities", label: "Communities", to: "/communities", icon: Users },
        { key: "games", label: "Games", to: "/games", icon: Gamepad2 },
        { key: "squad", label: "Find Squad", to: "/squad", icon: Crosshair },
        { key: "events", label: "Events", to: "/events", icon: Calendar },
        { key: "messages", label: "Messages", to: "/messages", icon: MessageSquare },
        { key: "notifications", label: "Notifications", to: "/notifications", icon: Bell },
        { key: "profile", label: "Profile", to: `/profile/${user.username}`, icon: User },
        { key: "saved", label: "Saved", to: "/saved", icon: Bookmark },
        { key: "settings", label: "Settings", to: "/settings", icon: Settings },
    ];

    // Phones: five tabs at the bottom, alerts and the menu in the top bar
    const { pathname } = useLocation();
    const [menuOpen, setMenuOpen] = useState(false);
    const menuItems = navItems.filter((item) => !MOBILE_TABS.includes(item.key) && item.key !== "notifications");

    const handleLogout = async () => {
        try {
            await logout();
        } finally {
            navigate("/", { replace: true });
        }
    };

    const navClass = ({ isActive }) => `${baseLink} ${isActive ? activeLink : idleLink}`;

    return (
        <div className="min-h-screen bg-[#F3F6FF] text-[#0B1020] dark:bg-[#0A0C11] dark:text-white">
            {/* Desktop sidebar */}
            <aside className="fixed inset-y-0 left-0 z-20 hidden w-60 flex-col border-r border-[#E3E8F5] bg-white px-3 py-5 dark:border-[#232938] dark:bg-[#0D1017] lg:flex">
                <div className="mb-6 flex items-center gap-2.5 px-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#025BF8] to-[#8A11FD] text-white">
                        <Gamepad2 size={18} aria-hidden="true" />
                    </span>
                    <span className="text-lg font-semibold tracking-tight">Game Sphere</span>
                </div>

                <nav aria-label="Main" className="flex flex-1 flex-col gap-0.5 overflow-y-auto">
                    {navItems.map(({ key, label, to, icon: Icon }) =>
                        to ? (
                            <NavLink key={key} to={to} end={key !== "messages"} className={navClass}>
                                <Icon size={18} aria-hidden="true" />
                                {label}
                                {key === "notifications" && noticeCount > 0 && (
                                    <span className="ml-auto rounded-full bg-[#025BF8] px-2 text-xs text-white dark:bg-[#8B7CFF] dark:text-[#0A0C11]">{noticeCount}</span>
                                )}
                                {key === "messages" && unread > 0 && (
                                    <span className="ml-auto rounded-full bg-[#025BF8] px-2 text-xs text-white dark:bg-[#8B7CFF] dark:text-[#0A0C11]">{unread}</span>
                                )}
                            </NavLink>
                        ) : (
                            <span
                                key={key}
                                title="Coming soon"
                                aria-disabled="true"
                                className={`${baseLink} ${idleLink} cursor-not-allowed opacity-50 hover:bg-transparent`}
                            >
                                <Icon size={18} aria-hidden="true" />
                                {label}
                            </span>
                        )
                    )}
                </nav>

                <div className="mt-4 flex items-center gap-3 rounded-xl border border-[#E3E8F5] p-2.5 dark:border-[#232938] dark:bg-[#10131B]">
                    <Avatar user={user} size="h-9 w-9" textSize="text-xs" />
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{user.name}</p>
                        <p className={`truncate text-xs ${mutedText}`}>@{user.username}</p>
                    </div>
                    <button
                        type="button"
                        onClick={handleLogout}
                        aria-label="Log out"
                        title="Log out"
                        className={`rounded-lg p-2 ${mutedText} transition hover:bg-[#F0F3FC] dark:hover:bg-white/5 ${focusRing}`}
                    >
                        <LogOut size={16} aria-hidden="true" />
                    </button>
                </div>
            </aside>

            {/* Mobile top bar */}
            <header className="sticky top-0 z-20 flex h-14 items-center gap-1 border-b border-[#E3E8F5] bg-white px-4 dark:border-[#232938] dark:bg-[#0D1017] lg:hidden">
                <NavLink to="/home" aria-label="Game Sphere home" className={`mr-auto flex min-w-0 items-center gap-2 rounded-lg ${focusRing}`}>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#025BF8] to-[#8A11FD] text-white">
                        <Gamepad2 size={18} aria-hidden="true" />
                    </span>
                    <span className="truncate text-lg font-semibold tracking-tight">Game Sphere</span>
                </NavLink>
                {["/home", "/profile", `/profile/${user.username}`].includes(pathname) && (
                    <button type="button" aria-label="Create post" onClick={() => navigate("/home", { state: { compose: true } })} className={`rounded-lg p-2 ${focusRing}`}>
                        <Plus size={22} aria-hidden="true" />
                    </button>
                )}
                <NavLink to="/notifications" aria-label="Notifications" className={`relative rounded-lg p-2 ${focusRing}`}>
                    <Bell size={22} aria-hidden="true" />
                    {noticeCount > 0 && <span className="absolute right-0 top-0 rounded-full bg-[#025BF8] px-1.5 text-[10px] text-white dark:bg-[#8B7CFF] dark:text-[#0A0C11]">{noticeCount}</span>}
                </NavLink>
                <button type="button" onClick={() => setMenuOpen(true)} aria-label="Open menu" aria-expanded={menuOpen} className={`rounded-lg p-2 ${focusRing}`}>
                    <Menu size={22} aria-hidden="true" />
                </button>
            </header>

            <main className="relative min-h-screen pb-20 lg:pb-0 lg:pl-60">
                <Outlet />
            </main>

            {/* Mobile bottom bar */}
            <nav
                aria-label="Main"
                className="fixed inset-x-0 bottom-0 z-20 flex items-center gap-1 border-t border-[#E3E8F5] bg-white px-2 py-1.5 dark:border-[#232938] dark:bg-[#0D1017] lg:hidden"
            >
                {MOBILE_TABS.map((tab) => navItems.find((item) => item.key === tab)).map(({ key, label, to, icon: Icon }) => (
                    <NavLink
                        key={key}
                        to={to}
                        end={key !== "messages"}
                        className={({ isActive }) =>
                            `relative flex flex-1 flex-col items-center gap-0.5 rounded-lg py-1.5 text-[10px] font-medium ${focusRing} ${
                                isActive ? "text-[#025BF8] dark:text-[#A99CFF]" : mutedText
                            }`
                        }
                    >
                        <Icon size={20} aria-hidden="true" />
                        <span className="max-w-full truncate">{label}</span>
                        {key === "messages" && unread > 0 && (
                            <span className="absolute left-1/2 top-0 ml-1 rounded-full bg-[#025BF8] px-1.5 text-[10px] text-white dark:bg-[#8B7CFF] dark:text-[#0A0C11]">{unread}</span>
                        )}
                    </NavLink>
                ))}
            </nav>

            {/* Phones: the other sections, as a sheet from the bottom */}
            {menuOpen && (
                <div className="fixed inset-0 z-40 flex items-end bg-black/60 lg:hidden" onClick={() => setMenuOpen(false)}>
                    <nav aria-label="More" onClick={(e) => e.stopPropagation()} className="w-full rounded-t-3xl bg-white p-4 pb-6 dark:bg-[#10131B]">
                        <div className="flex items-center justify-between">
                            <h2 className="text-base font-semibold">Menu</h2>
                            <button type="button" onClick={() => setMenuOpen(false)} aria-label="Close menu" className={`rounded-lg p-2 ${focusRing}`}>
                                <X size={20} aria-hidden="true" />
                            </button>
                        </div>
                        <div className="mt-3 grid grid-cols-3 gap-3">
                            {menuItems.map(({ key, label, to, icon: Icon }) => (
                                <NavLink key={key} to={to} onClick={() => setMenuOpen(false)}
                                    className={({ isActive }) => `flex flex-col items-center gap-2 rounded-2xl border border-[#E3E8F5] p-3 text-xs font-medium dark:border-[#232938] ${focusRing} ${isActive ? activeLink : ""}`}>
                                    <Icon size={22} aria-hidden="true" />
                                    {label}
                                </NavLink>
                            ))}
                        </div>
                        <button type="button" onClick={handleLogout} className={`mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-[#E3E8F5] py-3 text-sm font-semibold text-[#F43F5E] dark:border-[#232938] ${focusRing}`}>
                            <LogOut size={18} aria-hidden="true" />
                            Log out
                        </button>
                    </nav>
                </div>
            )}
        </div>
    );
};

export default AppLayout; 