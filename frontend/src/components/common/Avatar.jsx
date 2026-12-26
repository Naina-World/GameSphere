import { assetUrl } from "../../services/userService";

const palette = ["#3EE0B0", "#FDB36B", "#FF8FA3", "#6DB5FF", "#C0B0FF"];

const initials = (name = "") =>
    name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => word[0])
        .join("")
        .toUpperCase() || "?";

const colorFor = (seed = "") => {
    let hash = 0;
    for (const ch of seed) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
    return palette[hash % palette.length];
};

// Shows the uploaded picture, or coloured initials when there is none
const Avatar = ({ user, size = "h-10 w-10", textSize = "text-sm", className = "" }) => {
    const src = assetUrl(user?.avatar);

    if (src) {
        return <img src={src} alt="" className={`${size} shrink-0 rounded-full object-cover ${className}`} />;
    }

    return (
        <span
            aria-hidden="true"
            className={`flex ${size} shrink-0 items-center justify-center rounded-full font-semibold text-[#0A0C11] ${textSize} ${className}`}
            style={{ backgroundColor: colorFor(user?.username || user?.name) }}
        >
            {initials(user?.name)}
        </span>
    );
};

export default Avatar;