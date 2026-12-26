import { chipButton } from "../appStyles";

const Tabs = ({ tabs, value, onChange }) => (
    <div role="tablist" className="flex gap-2">
        {tabs.map((tab) => (
            <button key={tab} type="button" role="tab" aria-selected={value === tab} onClick={() => onChange(tab)}
                className={`${chipButton} ${value === tab ? "ring-2 ring-[#025BF8] dark:ring-[#8B7CFF]" : ""}`}>
                {tab}
            </button>
        ))}
    </div>
);

export default Tabs;
