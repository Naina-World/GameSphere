import { Link } from "react-router-dom";

// Replace the "#" links with real routes when those pages exist
const footerLinks = [
    { label: "About", href: "#" },
    { label: "Community guidelines", href: "/community-guidelines" },
    { label: "Terms", href: "/terms" },
    { label: "Privacy", href: "/terms#privacy" },
    { label: "Contact", href: "#" },
];

const Footer = () => {
    return (
        <footer className="border-t border-[#E3E8F5] dark:border-[#232938]">
            <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-6 py-8 sm:flex-row sm:items-center">
                <p className="text-lg font-bold text-black dark:text-white">
                    Game Sphere
                    <span className="ml-3 text-sm font-normal text-black/60 dark:text-white/60">
                        © {new Date().getFullYear()}
                    </span>
                </p>
                <nav aria-label="Footer" className="flex flex-wrap gap-x-2">
                    {footerLinks.map((link) => (
                        <Link
                            key={link.label}
                            to={link.href}
                            className="flex h-11 items-center rounded-lg px-3 text-sm text-black/75 transition hover:text-[#025BF8] dark:text-white/75 dark:hover:text-[#8FB4FF]"
                        >
                            {link.label}
                        </Link>
                    ))}
                </nav>
            </div>
        </footer>
    );
};

export default Footer;