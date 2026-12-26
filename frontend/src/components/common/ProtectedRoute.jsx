import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const FullScreenLoader = () => (
    <div className="flex min-h-screen items-center justify-center bg-[#F3F6FF] dark:bg-[#0A0C11]">
        <span
            role="status"
            aria-label="Loading"
            className="h-8 w-8 animate-spin rounded-full border-2 border-[#CBD5F0] border-t-[#025BF8] dark:border-[#232938] dark:border-t-[#8B7CFF]"
        />
    </div>
);

// Logged-out visitors are sent to /login
const ProtectedRoute = () => {
    const { user, loading } = useAuth();
    if (loading) return <FullScreenLoader />;
    if (!user) return <Navigate to="/login" replace />;
    return <Outlet />;
};

// Logged-in users skip the login and register pages
export const GuestRoute = () => {
    const { user, loading } = useAuth();
    if (loading) return <FullScreenLoader />;
    if (user) return <Navigate to="/home" replace />;
    return <Outlet />;
};

export default ProtectedRoute;