import { Sun, Moon } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { focusRing } from "./authStyles";

const ThemeToggle = ({ className = "" }) => {
    const { theme, toggleTheme } = useTheme();
    const isDark = theme === "dark";

    return (
        <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#CBD5F0] bg-white/80 text-black backdrop-blur transition hover:bg-[#F3F6FF] dark:border-[#3A4259] dark:bg-[#0A0C11]/80 dark:text-white dark:hover:bg-white/10 ${focusRing} ${className}`}
        >
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
        </button>
    );
};

export default ThemeToggle;