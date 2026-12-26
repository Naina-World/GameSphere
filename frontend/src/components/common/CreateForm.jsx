import { useEffect, useState } from "react";
import { cardClass, mutedText, accentButton } from "../appStyles";
import { inputClass, labelClass } from "../auth/authStyles";
import { getGames } from "../../services/gameService";
import { errorText } from "../../services/postService";

// A small form built from a list of fields. The game list is always included.
const CreateForm = ({ fields, onSubmit }) => {
    const [games, setGames] = useState([]);
    const [values, setValues] = useState({});
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        getGames().then(setGames).catch(() => {});
    }, []);

    const bind = (name) => ({ name, value: values[name] || "", onChange: (e) => setValues({ ...values, [name]: e.target.value }) });

    const submit = async (e) => {
        e.preventDefault();
        setBusy(true);
        setError("");
        try {
            await onSubmit(values);
        } catch (err) {
            setError(errorText(err));
            setBusy(false);
        }
    };

    return (
        <form onSubmit={submit} className={`${cardClass} space-y-3 p-4`}>
            <label className="block">
                <span className={labelClass}>Game</span>
                <select {...bind("game")} required className={inputClass}>
                    <option value="">Choose a game</option>
                    {games.map((g) => <option key={g._id} value={g._id}>{g.name}</option>)}
                </select>
            </label>
            {fields.map(({ name, label, options, ...input }) => (
                <label key={name} className="block">
                    <span className={labelClass}>{label}</span>
                    {options ? (
                        <select {...bind(name)} required className={inputClass}>
                            <option value="">Choose</option>
                            {options.map((o) => <option key={o} value={o}>{o}</option>)}
                        </select>
                    ) : (
                        <input {...bind(name)} {...input} className={inputClass} />
                    )}
                </label>
            ))}
            {error && <p role="alert" className={`text-sm text-[#F43F5E] ${mutedText}`}>{error}</p>}
            <button type="submit" disabled={busy} className={accentButton}>Create</button>
        </form>
    );
};

export default CreateForm;
