const squadFields = [
    { name: "role", label: "Role needed", required: true, minLength: 2, maxLength: 30 },
    { name: "rank", label: "Rank (optional)", maxLength: 30 },
    { name: "slots", label: "Open slots", type: "number", min: 1, max: 10, required: true },
    { name: "description", label: "Description (optional)", maxLength: 300 },
];

export default squadFields;
