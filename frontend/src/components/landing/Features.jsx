import { Crosshair, Users, Calendar, MessageSquare, Video, Trophy } from "lucide-react";

const features = [
    {
        icon: Crosshair,
        title: "Squad finder",
        text: "Filter by game, role, rank, region and playstyle, then invite players who fit.",
    },
    {
        icon: Users,
        title: "Communities",
        text: "Join groups for your game with posts, guides, events and chat in one place.",
    },
    {
        icon: Calendar,
        title: "Events and tournaments",
        text: "Browse scrims and cups, register your squad and get reminders before check-in.",
    },
    {
        icon: MessageSquare,
        title: "Real-time chat",
        text: "Direct, group and squad chats so you can plan the match without leaving the app.",
    },
    {
        icon: Video,
        title: "Posts and clips",
        text: "Share highlights, like and comment, and save the guides you want to come back to.",
    },
    {
        icon: Trophy,
        title: "Profiles and achievements",
        text: "Show your games, ranks and badges so teammates know who they are playing with.",
    },
];

const Features = () => {
    return (
        <section id="features" className="mx-auto max-w-6xl scroll-mt-28 px-6 py-16 lg:py-20">
            <p className="text-sm font-semibold tracking-wider text-[#025BF8] dark:text-[#8FB4FF]">FEATURES</p>
            <h2 className="mt-3 max-w-xl text-4xl font-bold leading-tight tracking-tight text-black dark:text-white md:text-5xl">
                Everything a player needs, in one sphere
            </h2>

            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {features.map(({ icon: Icon, title, text }) => (
                    <article
                        key={title}
                        className="rounded-3xl border border-[#E3E8F5] bg-white p-7 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-[#025BF8]/40 hover:shadow-md dark:border-[#232938] dark:bg-[#12151D] dark:shadow-none dark:hover:border-[#8FB4FF]/40"
                    >
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EEF3FF] text-[#025BF8] dark:bg-[#1B2030] dark:text-[#8FB4FF]">
                            <Icon size={22} aria-hidden="true" />
                        </div>
                        <h3 className="mt-5 text-xl font-semibold text-black dark:text-white">{title}</h3>
                        <p className="mt-2 text-[15px] leading-relaxed text-black/75 dark:text-white/75">{text}</p>
                    </article>
                ))}
            </div>
        </section>
    );
};

export default Features;