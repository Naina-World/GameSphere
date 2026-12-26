import { Link } from "react-router-dom";
import logo from "../../assets/logo.png";
import logoDark from "../../assets/logo-dark.png";
import ThemeToggle from "./ThemeToggle";
import { focusRing } from "./authStyles";

const BrandLogo = ({ className = "" }) => (
    <Link
        to="/"
        aria-label="Game Sphere home"
        className={`inline-flex rounded-lg ${focusRing} ${className}`}
    >
        {/* Colored logo in light mode, "Game" white logo in dark mode */}
        <img src={logo} alt="Game Sphere" className="h-14 w-auto max-w-none dark:hidden" />
        <img src={logoDark} alt="Game Sphere" className="hidden h-14 w-auto max-w-none dark:block" />
    </Link>
);

const tabClass = (active) =>
    `flex h-10 flex-1 items-center justify-center rounded-lg text-sm font-medium transition ${focusRing} ${
        active
            ? "bg-white text-black shadow-sm dark:bg-[#232938] dark:text-white"
            : "text-[#5B647C] hover:text-black dark:text-[#9AA3BA] dark:hover:text-white"
    }`;

/**
 * items: [{ icon: LucideIcon, title?: string, text: string }]
 * activeTab: "login" | "register"
 */
const AuthLayout = ({ activeTab, heading, items, footnote, children }) => {
    return (
        <main className="relative grid min-h-screen bg-white text-black dark:bg-[#0A0C11] dark:text-white lg:grid-cols-[48fr_52fr]">
            <ThemeToggle className="absolute right-4 top-4 z-10" />

            {/* Left panel (desktop only) */}
            <aside className="hidden flex-col justify-between bg-[#F3F6FF] p-14 dark:bg-[#131629] lg:flex">
                <BrandLogo className="self-start" />

                <div>
                    <h1 className="max-w-md text-5xl font-semibold leading-[1.1] tracking-tight">
                        {heading}
                    </h1>
                    <ul className="mt-10 flex flex-col gap-5">
                        {items.map(({ icon: Icon, title, text }) => (
                            <li key={text} className="flex items-start gap-4">
                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#025BF8] dark:bg-[#1F2440] dark:text-[#A99CFF]">
                                    <Icon size={18} aria-hidden="true" />
                                </span>
                                <span className="pt-1.5 text-[15px] leading-snug text-[#3C4560] dark:text-[#C9CEDF]">
                                    {title && (
                                        <strong className="block text-base font-semibold text-black dark:text-white">
                                            {title}
                                        </strong>
                                    )}
                                    {text}
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>

                <p className="text-sm text-[#5B647C] dark:text-[#9AA3BA]">{footnote}</p>
            </aside>

            {/* Form panel */}
            <section className="flex items-center justify-center px-6 py-20">
                <div className="w-full max-w-[26rem]">
                    <BrandLogo className="mb-8 lg:hidden" />

                    <div
                        role="tablist"
                        aria-label="Account"
                        className="mb-8 flex gap-1 rounded-xl border border-[#E3E8F5] bg-[#F3F6FF] p-1 dark:border-[#232938] dark:bg-[#10131B]"
                    >
                        <Link
                            to="/login"
                            role="tab"
                            aria-selected={activeTab === "login"}
                            className={tabClass(activeTab === "login")}
                        >
                            Sign in
                        </Link>
                        <Link
                            to="/register"
                            role="tab"
                            aria-selected={activeTab === "register"}
                            className={tabClass(activeTab === "register")}
                        >
                            Create account
                        </Link>
                    </div>

                    {children}
                </div>
            </section>
        </main>
    );
};

export default AuthLayout;