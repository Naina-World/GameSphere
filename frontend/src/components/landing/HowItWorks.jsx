const steps = [
    { title: "Create your profile", text: "Add your games, roles and the hours you usually play." },
    { title: "Join communities", text: "Follow the games you love and find people who play them." },
    { title: "Match with a squad", text: "Search players or post an LFG and review the matches." },
    { title: "Play and share", text: "Chat, compete in events and post your best moments." },
];

const HowItWorks = () => {
    return (
        <section
            id="how-it-works"
            className="scroll-mt-20 border-y border-[#E3E8F5] bg-[#F5F8FF] dark:border-[#232938] dark:bg-[#0D1017]"
        >
            <div className="mx-auto max-w-6xl px-6 py-16 lg:py-20">
                <p className="text-sm font-semibold tracking-wider text-[#067A52] dark:text-[#46E0B0]">HOW IT WORKS</p>
                <h2 className="mt-3 max-w-xl text-4xl font-bold leading-tight tracking-tight text-black dark:text-white md:text-5xl">
                    From signing up to your first match in minutes
                </h2>

                <ol className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
                    {steps.map((step, i) => (
                        <li key={step.title}>
                            <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#025BF8] text-lg font-bold text-[#025BF8] dark:border-[#8FB4FF] dark:text-[#8FB4FF]">
                                {i + 1}
                            </span>
                            <h3 className="mt-4 text-xl font-semibold text-black dark:text-white">{step.title}</h3>
                            <p className="mt-2 text-[15px] leading-relaxed text-black/75 dark:text-white/75">{step.text}</p>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
};

export default HowItWorks;