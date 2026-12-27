import LegalLayout from "../components/legal/LegalLayout";

const sections = [
    { id: "respect", title: "Respect other players", points: [
        "No harassment, bullying, threats or targeting someone repeatedly.",
        "No hate speech based on race, religion, caste, gender, sexual orientation, disability or nationality.",
        "Trash talk about a match is fine. Attacking the person is not.",
    ] },
    { id: "safety", title: "Keep it safe", points: [
        "No sexual or graphically violent content.",
        "Nothing that sexualises or endangers children. Accounts doing this are removed.",
        "No content that encourages self-harm or dangerous acts.",
        "Do not share anyone's private information, such as their address, phone number or photos, without permission.",
    ] },
    { id: "fair", title: "Play fair", points: [
        "Do not promote cheats, hacks or stolen accounts.",
        "No scams, spam, fake giveaways or requests for someone's password or OTP.",
        "Do not pretend to be another person, a team or Game Sphere staff.",
    ] },
    { id: "squads", title: "Squads, events and communities", points: [
        "Describe them honestly, including skill level and timing.",
        "If you join, show up or cancel in time.",
    ] },
    { id: "report", title: "Reporting and enforcement", points: [
        "Use the report button on a post or profile. Admins review reports.",
        "Breaking these guidelines can lead to content removal or a ban.",
        "If someone is in immediate danger, contact local emergency services first.",
    ] },
];

const GuidelinesPage = () => (
    <LegalLayout
        title="Community guidelines"
        intro="Game Sphere is for finding teammates and sharing the games you love. These rules keep it welcoming."
        sections={sections}
        other={{ to: "/terms", label: "Terms and Privacy" }}
    />
);

export default GuidelinesPage;
