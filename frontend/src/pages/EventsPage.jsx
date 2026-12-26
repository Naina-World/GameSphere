import { useState } from "react";
import Tabs from "../components/common/Tabs";
import CreateForm from "../components/common/CreateForm";
import EventList from "../components/events/EventList";
import { accentButton } from "../components/appStyles";
import { inputClass } from "../components/auth/authStyles";
import { createEvent } from "../services/squadEventService";

const fields = [
    { name: "title", label: "Title", required: true, minLength: 3, maxLength: 60 },
    { name: "type", label: "Type", options: ["scrim", "tournament", "meetup"] },
    { name: "startsAt", label: "Starts at", type: "datetime-local", required: true },
    { name: "capacity", label: "Capacity", type: "number", min: 2, max: 500, required: true },
    { name: "description", label: "Description (optional)", maxLength: 300 },
];

const EventsPage = () => {
    const [tab, setTab] = useState("Upcoming");
    const [type, setType] = useState("");
    const [open, setOpen] = useState(false);
    const [version, setVersion] = useState(0);

    const create = async (values) => {
        // Send the local time as an exact moment, so the server's time zone does not matter
        await createEvent({ ...values, startsAt: new Date(values.startsAt).toISOString() });
        setOpen(false);
        setTab("My Events");
        setVersion((v) => v + 1);
    };

    return (
        <div className="mx-auto max-w-2xl space-y-4 px-4 py-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-semibold tracking-tight">Events</h1>
                <button type="button" onClick={() => setOpen(!open)} className={accentButton}>{open ? "Close" : "Create event"}</button>
            </div>
            {open && <CreateForm fields={fields} onSubmit={create} />}
            <Tabs tabs={["Upcoming", "My Events"]} value={tab} onChange={setTab} />
            <select value={type} onChange={(e) => setType(e.target.value)} aria-label="Event type" className={inputClass}>
                <option value="">All types</option>
                <option value="scrim">Scrims</option>
                <option value="tournament">Tournaments</option>
                <option value="meetup">Meetups</option>
            </select>
            <EventList key={`${tab}-${version}`} params={{ mine: tab === "My Events", type }} />
        </div>
    );
};

export default EventsPage;
