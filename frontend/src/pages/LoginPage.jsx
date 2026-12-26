import { Crosshair, Users, Trophy } from "lucide-react";
import AuthLayout from "../components/auth/AuthLayout";
import LoginForm from "../components/login/LoginForm";

const items = [
    {
        icon: Crosshair,
        title: "Find players who fit",
        text: "Match by game, role, rank and the hours you actually play.",
    },
    {
        icon: Users,
        title: "Join communities",
        text: "Guides, scrims and chat for every game you care about.",
    },
    {
        icon: Trophy,
        title: "Compete together",
        text: "Register your squad for events and tournaments in a few taps.",
    },
];

const LoginPage = () => (
    <AuthLayout
        activeTab="login"
        heading="Your squad is already here."
        items={items}
        footnote="Made for players who want a better way to find each other."
    >
        <LoginForm />
    </AuthLayout>
);

export default LoginPage;