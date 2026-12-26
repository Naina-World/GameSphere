import { focusRing } from "./auth/authStyles";

export const cardClass =
    "rounded-2xl border border-[#E3E8F5] bg-white dark:border-[#232938] dark:bg-[#10131B]";

export const mutedText = "text-[#5B647C] dark:text-[#9AA3BA]";

export const chipButton = `inline-flex h-9 items-center gap-2 rounded-lg border border-[#E3E8F5] bg-[#F3F6FF] px-3 text-[13px] font-medium text-[#3C4560] transition hover:bg-[#E9EEFC] disabled:cursor-not-allowed disabled:opacity-60 dark:border-[#232938] dark:bg-[#151A24] dark:text-[#C9CEDF] dark:hover:bg-[#1B2130] ${focusRing}`;

export const accentButton = `inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#025BF8] px-4 text-sm font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#8B7CFF] dark:text-[#0A0C11] ${focusRing}`;

export const ghostButton = `inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#CBD5F0] px-4 text-sm font-semibold text-black transition hover:bg-[#F3F6FF] disabled:cursor-not-allowed disabled:opacity-60 dark:border-[#2E3550] dark:text-white dark:hover:bg-white/5 ${focusRing}`;