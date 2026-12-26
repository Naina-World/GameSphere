import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, Sun, Moon } from "lucide-react";
import logo from "../../assets/logo.png";
import logoDark from "../../assets/logo-dark.png";
import { useTheme } from "../../context/ThemeContext";

const navLinks = [
    { label: "Features", href: "#features" },
    { label: "How it works", href: "#how-it-works" },
    { label: "Games", href: "#games" },
];

const focusRing =
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#025BF8] dark:focus-visible:outline-[#8FB4FF]";

const iconButton = `flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#CBD5F0] text-black transition hover:bg-[#F3F6FF] dark:border-[#3A4259] dark:text-white dark:hover:bg-white/10 ${focusRing}`;

const Navbar = () => {
    const [open, setOpen] = useState(false);
    const { theme, toggleTheme } = useTheme();
    const close = () => setOpen(false);
    const isDark = theme === "dark";

    const themeButton = (
        <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className={iconButton}
        >
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
        </button>
    );

    return (
        <header className="sticky top-0 z-50 w-full border-b border-[#E3E8F5] bg-white/90 backdrop-blur dark:border-[#232938] dark:bg-[#0A0C11]/90">
            {/* min-h grows with the logo, so the logo never overflows the bar */}
            <nav
                aria-label="Main"
                className="mx-auto flex min-h-[88px] max-w-6xl items-center justify-between gap-4 px-6 py-1"
            >
                {/* Logo: colored version in light mode, white "Game" version in dark mode */}
                <Link
                    to="/"
                    onClick={close}
                    aria-label="Game Sphere home"
                    className={`flex shrink-0 items-center rounded-lg ${focusRing}`}
                >
                    <img src={logo} alt="Game Sphere" className="h-20 w-auto max-w-none dark:hidden" />
                    <img src={logoDark} alt="Game Sphere" className="hidden h-20 w-auto max-w-none dark:block" />
                </Link>

                {/* Desktop links */}
                <div className="hidden items-center gap-1 md:flex">
                    {navLinks.map((link) => (
                        <a
                            key={link.href}
                            href={link.href}
                            className={`flex h-11 items-center rounded-xl px-4 text-[15px] font-medium text-black transition hover:bg-[#EEF3FF] hover:text-[#025BF8] dark:text-white dark:hover:bg-white/10 dark:hover:text-[#8FB4FF] ${focusRing}`}
                        >
                            {link.label}
                        </a>
                    ))}
                </div>

                {/* Desktop actions */}
                <div className="hidden items-center gap-3 md:flex">
                    {themeButton}
                    <Link
                        to="/login"
                        className={`flex h-11 items-center rounded-xl border border-[#CBD5F0] px-5 text-sm font-semibold text-black transition hover:bg-[#F3F6FF] dark:border-[#3A4259] dark:text-white dark:hover:bg-white/10 ${focusRing}`}
                    >
                        Sign in
                    </Link>
                    <Link
                        to="/register"
                        className={`flex h-11 items-center rounded-xl bg-gradient-to-r from-[#025BF8] to-[#8A11FD] px-5 text-sm font-semibold text-white transition hover:brightness-110 ${focusRing}`}
                    >
                        Join free
                    </Link>
                </div>

                {/* Mobile actions */}
                <div className="flex items-center gap-2 md:hidden">
                    {themeButton}
                    <button
                        type="button"
                        onClick={() => setOpen((v) => !v)}
                        aria-label={open ? "Close menu" : "Open menu"}
                        aria-expanded={open}
                        className={iconButton}
                    >
                        {open ? <X size={20} /> : <Menu size={20} />}
                    </button>
                </div>
            </nav>

            {/* Mobile menu */}
            {open && (
                <div className="border-t border-[#E3E8F5] bg-white px-6 pb-6 pt-3 dark:border-[#232938] dark:bg-[#0A0C11] md:hidden">
                    <div className="flex flex-col">
                        {navLinks.map((link) => (
                            <a
                                key={link.href}
                                href={link.href}
                                onClick={close}
                                className="flex h-12 items-center text-base font-medium text-black transition hover:text-[#025BF8] dark:text-white dark:hover:text-[#8FB4FF]"
                            >
                                {link.label}
                            </a>
                        ))}
                    </div>
                    <div className="mt-3 flex flex-col gap-3">
                        <Link
                            to="/login"
                            onClick={close}
                            className="flex h-12 items-center justify-center rounded-xl border border-[#CBD5F0] text-sm font-semibold text-black dark:border-[#3A4259] dark:text-white"
                        >
                            Sign in
                        </Link>
                        <Link
                            to="/register"
                            onClick={close}
                            className="flex h-12 items-center justify-center rounded-xl bg-gradient-to-r from-[#025BF8] to-[#8A11FD] text-sm font-semibold text-white"
                        >
                            Join free
                        </Link>
                    </div>
                </div>
            )}
        </header>
    );
};

export default Navbar;