import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { inputClass, focusRing } from "./authStyles";

const PasswordInput = ({ invalid = false, ...props }) => {
    const [visible, setVisible] = useState(false);

    return (
        <div className="relative">
            <input
                {...props}
                type={visible ? "text" : "password"}
                aria-invalid={invalid || undefined}
                className={`${inputClass} pr-12 ${
                    invalid ? "border-red-500 focus:border-red-500 focus:ring-red-500/25 dark:border-red-400" : ""
                }`}
            />
            <button
                type="button"
                onClick={() => setVisible((v) => !v)}
                aria-label={visible ? "Hide password" : "Show password"}
                aria-pressed={visible}
                className={`absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-[#5B647C] transition hover:text-black dark:text-[#9AA3BA] dark:hover:text-white ${focusRing}`}
            >
                {visible ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
        </div>
    );
};

export default PasswordInput;