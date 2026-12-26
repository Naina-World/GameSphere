export const focusRing =
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#025BF8] dark:focus-visible:outline-[#8B7CFF]";

export const labelClass =
    "mb-1.5 block text-[13px] font-medium text-[#3C4560] dark:text-[#B4BBD0]";

export const inputClass =
    "h-11 w-full rounded-xl border border-[#CBD5F0] bg-white px-3.5 text-sm text-black placeholder:text-[#8A93AD] transition focus:border-[#025BF8] focus:outline-none focus:ring-2 focus:ring-[#025BF8]/25 dark:border-[#232938] dark:bg-[#10131B] dark:text-white dark:placeholder:text-[#5B647C] dark:focus:border-[#8B7CFF] dark:focus:ring-[#8B7CFF]/30";

export const primaryButton = `flex h-12 w-full items-center justify-center rounded-xl bg-gradient-to-r from-[#025BF8] to-[#8A11FD] text-sm font-semibold text-white transition hover:brightness-110 dark:from-[#8B7CFF] dark:to-[#8B7CFF] dark:text-[#0A0C11] ${focusRing}`;

export const outlineButton = `flex h-12 w-full items-center justify-center rounded-xl border border-[#CBD5F0] text-sm font-semibold text-black transition hover:bg-[#F3F6FF] dark:border-[#2E3550] dark:text-white dark:hover:bg-white/5 ${focusRing}`;

export const linkClass =
    "font-semibold text-[#025BF8] hover:underline dark:text-[#A99CFF]";