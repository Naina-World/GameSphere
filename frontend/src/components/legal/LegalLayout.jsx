import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Gamepad2 } from "lucide-react";
import ThemeToggle from "../auth/ThemeToggle";
import { focusRing, linkClass } from "../auth/authStyles";
import { cardClass, mutedText } from "../appStyles";

// sections: [{ id, title, text?: string, points?: string[] }]
const LegalLayout = ({ title, intro, sections, other }) => {
    const { hash } = useLocation();
    useEffect(() => {
        document.title = `${title} | Game Sphere`;
        if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
        else window.scrollTo(0, 0);
    }, [title, hash]);

    return (
        <div className="min-h-screen bg-[#F3F6FF] text-[#0B1020] dark:bg-[#0A0C11] dark:text-white">
            <header className="border-b border-[#E3E8F5] bg-white dark:border-[#232938] dark:bg-[#0D1017]">
                <div className="mx-auto flex h-16 max-w-3xl items-center justify-between gap-3 px-4">
                    <Link to="/" className={`flex items-center gap-2 rounded-lg ${focusRing}`}>
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#025BF8] to-[#8A11FD] text-white">
                            <Gamepad2 size={18} aria-hidden="true" />
                        </span>
                        <span className="text-lg font-semibold tracking-tight">Game Sphere</span>
                    </Link>
                    <ThemeToggle />
                </div>
            </header>

            <main className="mx-auto max-w-3xl px-4 py-8">
                <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
                <p className={`mt-2 text-sm ${mutedText}`}>Last updated: 27 December 2026</p>
                <p className="mt-4 leading-relaxed">{intro}</p>

                <article className={`${cardClass} mt-6 space-y-7 p-5 sm:p-7`}>
                    {sections.map((s) => (
                        <section key={s.id} id={s.id}>
                            <h2 className="text-lg font-semibold">{s.title}</h2>
                            {s.text && <p className="mt-2 text-sm leading-relaxed">{s.text}</p>}
                            {s.points && (
                                <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed">
                                    {s.points.map((point) => <li key={point}>{point}</li>)}
                                </ul>
                            )}
                        </section>
                    ))}
                </article>

                <p className="mt-6 text-sm">
                    Also read: <Link to={other.to} className={linkClass}>{other.label}</Link>
                </p>
            </main>
        </div>
    );
};

export default LegalLayout;
