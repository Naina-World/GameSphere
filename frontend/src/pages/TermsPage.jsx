import LegalLayout from "../components/legal/LegalLayout";

const sections = [
    { id: "account", title: "Your account", points: [
        "You must be at least 13 years old. If you are under 18, you need a parent or guardian's permission.",
        "Give accurate sign-up details and keep your password to yourself.",
        "You are responsible for what happens on your account. Change your password if you think someone else knows it.",
    ] },
    { id: "content", title: "Your content", points: [
        "What you post stays yours. You allow Game Sphere to store and show it so the service can work.",
        "Only upload content you have the right to share.",
        "We may remove content or suspend accounts that break these terms or the Community guidelines.",
    ] },
    { id: "privacy", title: "Your data and privacy", text: "We store what is needed to run Game Sphere:", points: [
        "Account details: name, username, email, and the games and profile information you add.",
        "What you create: posts, stories, comments, messages, squads, events and communities.",
        "A login cookie that keeps you signed in for up to 7 days.",
        "Our service providers handle this data for us: Vercel (website), Render (server), MongoDB Atlas (database), Cloudinary (images and videos) and an email service (password reset).",
    ] },
    { id: "security", title: "How we protect you", points: [
        "Passwords are never stored as plain text. They are hashed with bcrypt.",
        "Message text is encrypted with AES-256 before it is saved in our database.",
        "Messages are not end-to-end encrypted. The server can decrypt them to deliver them, so whoever operates the server has the technical ability to read them.",
        "The admin panel has no screen for reading private messages.",
        "Data travels between your device and Game Sphere over HTTPS.",
        "No system is perfectly secure, so avoid sending passwords or payment details in messages.",
    ] },
    { id: "deleting", title: "Deleting your account", text: "You can delete your account at any time from Settings, under Security.", points: [
        "Your profile, posts, stories, comments, likes, followers, squads and events are removed.",
        "Messages you sent stay in the recipients' chats, shown as from a deleted user.",
        "Communities you own pass to another member, or are removed if there is none.",
    ] },
    { id: "service", title: "The service", points: [
        "Game Sphere is provided as it is, and may sometimes be unavailable or change.",
        "We may update these terms. The date at the top shows the latest version.",
    ] },
];

const TermsPage = () => (
    <LegalLayout
        title="Terms and Privacy"
        intro="By creating an account or using Game Sphere, you agree to these terms."
        sections={sections}
        other={{ to: "/community-guidelines", label: "Community guidelines" }}
    />
);

export default TermsPage;
