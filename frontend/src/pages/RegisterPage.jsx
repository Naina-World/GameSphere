import { Check } from "lucide-react";
import AuthLayout from "../components/auth/AuthLayout";
import RegisterForm from "../components/registration/RegisterForm";

const items = [
    { icon: Check, text: "Match with players by role, rank and schedule" },
    { icon: Check, text: "Join communities for the games you play" },
    { icon: Check, text: "Register for events and tournaments with your squad" },
];

const RegisterPage = () => (
    <AuthLayout
        activeTab="register"
        heading="Join the sphere. Meet your squad."
        items={items}
        footnote="Free to join. No card needed."
    >
        <RegisterForm />
    </AuthLayout>
);

export default RegisterPage;
