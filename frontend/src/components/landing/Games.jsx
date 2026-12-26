// Full class strings are written out so Tailwind can find them
const games = [
    { mark: "V", name: "Valorant", tile: "bg-[#FFE9EE] text-[#C2294B] dark:bg-[#2A1F2C] dark:text-[#FF8FA3]" },
    { mark: "CS", name: "Counter-Strike 2", tile: "bg-[#FFF2DD] text-[#B35B00] dark:bg-[#2B2A1D] dark:text-[#FFB86B]" },
    { mark: "A", name: "Apex Legends", tile: "bg-[#FFE8E0] text-[#C2410C] dark:bg-[#2A1D1D] dark:text-[#FF8F6B]" },
    { mark: "B", name: "BGMI", tile: "bg-[#E3F0FF] text-[#0B5BD3] dark:bg-[#1B2A3A] dark:text-[#6BB8FF]" },
    { mark: "FF", name: "Free Fire", tile: "bg-[#FFF6CC] text-[#8A6A00] dark:bg-[#2B2A1D] dark:text-[#FFD36B]" },
    { mark: "M", name: "Minecraft", tile: "bg-[#DDF7EA] text-[#067A52] dark:bg-[#1D2B22] dark:text-[#46E0B0]" },
];

const Games = () => {
    return (
        <section id="games" className="mx-auto max-w-6xl scroll-mt-28 px-6 py-16 lg:py-20">
            <p className="text-sm font-semibold tracking-wider text-[#025BF8] dark:text-[#8FB4FF]">GAMES</p>
            <h2 className="mt-3 max-w-xl text-4xl font-bold leading-tight tracking-tight text-black dark:text-white md:text-5xl">
                Whatever you play, there is a corner for it
            </h2>

            <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                {games.map((game) => (
                    <div key={game.name} className="group">
                        <div
                            className={`flex h-28 items-center justify-center rounded-2xl text-4xl font-bold transition duration-200 group-hover:-translate-y-1 ${game.tile}`}
                        >
                            {game.mark}
                        </div>
                        <p className="mt-3 text-sm font-semibold text-black dark:text-white">{game.name}</p>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default Games;