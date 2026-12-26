import { Link } from "react-router-dom";
import { Play } from "lucide-react";

const focusRing =
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#025BF8] dark:focus-visible:outline-[#8FB4FF]";

const Hero = () => {
    return (
        <section className="mx-auto max-w-6xl px-6 py-14 lg:py-24">
            <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
                {/* Text */}
                <div className="min-w-0">
                    <span className="inline-flex rounded-full bg-[#EEF3FF] px-3.5 py-1.5 text-sm font-semibold text-[#025BF8] dark:bg-[#1B2030] dark:text-[#8FB4FF]">
                        The social network for gamers
                    </span>

                    <h1 className="mt-6 text-5xl font-bold leading-[1.05] tracking-tight text-black dark:text-white sm:text-6xl lg:text-[68px]">
                        Find your squad. Share the win.
                    </h1>

                    <p className="mt-6 max-w-lg text-lg leading-relaxed text-black/75 dark:text-white/75">
                        Game Sphere brings players, communities and tournaments into one place.
                        Match with people who fit how you play, then post the clutch.
                    </p>

                    <div className="mt-8 flex flex-wrap gap-3">
                        <Link
                            to="/register"
                            className={`flex h-14 items-center rounded-2xl bg-gradient-to-r from-[#025BF8] to-[#8A11FD] px-7 text-base font-semibold text-white transition hover:brightness-110 ${focusRing}`}
                        >
                            Create your account
                        </Link>
                        <a
                            href="#features"
                            className={`flex h-14 items-center rounded-2xl border border-[#CBD5F0] px-7 text-base font-semibold text-black transition hover:bg-[#F3F6FF] dark:border-[#3A4259] dark:text-white dark:hover:bg-white/10 ${focusRing}`}
                        >
                            Explore the app
                        </a>
                    </div>
                </div>

                {/* App preview: stacked on small screens, overlapping on large screens */}
                <div aria-hidden="true" className="relative min-w-0 lg:h-[460px]">
                    {/* Post card */}
                    <div className="rounded-3xl border border-[#E3E8F5] bg-white p-5 shadow-sm dark:border-[#232938] dark:bg-[#12151D] dark:shadow-none lg:absolute lg:left-0 lg:right-12 lg:top-0">
                        <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#46E0B0] text-[15px] font-semibold text-[#0A0C11]">
                                NK
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-[15px] font-semibold text-black dark:text-white">Neha Kapoor</p>
                                <p className="truncate text-[13px] text-black/60 dark:text-white/60">@neha.clutch · 2h</p>
                            </div>
                            <span className="rounded-full bg-[#EEF3FF] px-3 py-1 text-[13px] font-medium text-[#025BF8] dark:bg-[#1B2030] dark:text-[#8FB4FF]">
                                Valorant
                            </span>
                        </div>
                        <p className="mt-4 text-[15px] leading-relaxed text-black dark:text-white">
                            1v4 on the last round. Who wants to run ranked tonight?
                        </p>
                        <div className="mt-4 flex h-40 items-center justify-center rounded-2xl bg-[#DCE9FF] dark:bg-[#1B2A3A] sm:h-44">
                            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-[#0A0C11] shadow dark:bg-[#EEF0F6]">
                                <Play size={20} fill="currentColor" />
                            </span>
                        </div>
                    </div>

                    {/* Squad match card */}
                    <div className="mt-4 rounded-2xl border border-[#E3E8F5] bg-white p-4 shadow-lg dark:border-[#2B3246] dark:bg-[#181C27] dark:shadow-none lg:absolute lg:right-0 lg:top-[250px] lg:mt-0 lg:w-[290px]">
                        <p className="text-xs font-semibold tracking-wider text-[#067A52] dark:text-[#46E0B0]">SQUAD MATCH</p>
                        <div className="mt-3 flex items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FF8FA3] text-[15px] font-semibold text-[#0A0C11]">
                                TM
                            </div>
                            <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-black dark:text-white">Tanya Mehra</p>
                                <p className="truncate text-[13px] text-black/60 dark:text-white/60">Duelist · Platinum 2</p>
                            </div>
                        </div>
                        <div className="mt-4 flex h-10 items-center justify-center rounded-xl bg-gradient-to-r from-[#025BF8] to-[#8A11FD] text-sm font-semibold text-white">
                            Invite to squad
                        </div>
                    </div>

                    {/* Event card */}
                    <div className="mt-4 flex items-center gap-3 rounded-2xl border border-[#E3E8F5] bg-white p-4 shadow-lg dark:border-[#2B3246] dark:bg-[#181C27] dark:shadow-none lg:absolute lg:bottom-0 lg:left-6 lg:mt-0 lg:w-[260px]">
                        <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-[#EEF3FF] dark:bg-[#1B2030]">
                            <span className="text-[10px] font-semibold tracking-wider text-[#025BF8] dark:text-[#8FB4FF]">NOV</span>
                            <span className="text-[17px] font-bold leading-none text-black dark:text-white">28</span>
                        </div>
                        <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-black dark:text-white">BGMI Community Cup</p>
                            <p className="truncate text-[13px] text-black/60 dark:text-white/60">Registration open</p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Hero;