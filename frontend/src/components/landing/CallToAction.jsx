import { Link } from "react-router-dom";

const focusRing =
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#025BF8] dark:focus-visible:outline-[#8FB4FF]";

const CallToAction = () => {
    return (
        <section className="mx-auto max-w-6xl px-6 pb-20 pt-6 lg:pb-24">
            <div className="rounded-[28px] border border-[#DCE6FF] bg-[#F5F8FF] px-6 py-14 text-center dark:border-[#2B3246] dark:bg-[#14172A] sm:py-16">
                <h2 className="mx-auto max-w-xl text-4xl font-bold leading-tight tracking-tight text-black dark:text-white md:text-5xl">
                    Your next squad is one tap away
                </h2>
                <p className="mx-auto mt-4 max-w-md text-lg text-black/75 dark:text-white/75">
                    Create a free account, pick your games and start matching.
                </p>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                    <Link
                        to="/register"
                        className={`flex h-14 items-center rounded-2xl bg-gradient-to-r from-[#025BF8] to-[#8A11FD] px-7 text-base font-semibold text-white transition hover:brightness-110 ${focusRing}`}
                    >
                        Join Game Sphere
                    </Link>
                    <Link
                        to="/login"
                        className={`flex h-14 items-center rounded-2xl border border-[#CBD5F0] px-7 text-base font-semibold text-black transition hover:bg-white dark:border-[#3A4259] dark:text-white dark:hover:bg-white/10 ${focusRing}`}
                    >
                        Sign in
                    </Link>
                </div>
            </div>
        </section>
    );
};

export default CallToAction;