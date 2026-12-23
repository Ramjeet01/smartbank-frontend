import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ allowedRoles }) {

    const {
        isAuthenticated,
        user,
        loading
    } = useAuth();

    if (loading) {
        return <div className="admin-loading">Loading...</div>;
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (
        allowedRoles &&
        !allowedRoles.includes(user?.role)
    ) {
        if (user?.role === "ADMIN") {
            return <Navigate to="/admin/dashboard" replace />;
        }

        return <Navigate to="/dashboard" replace />;
    }

    return <Outlet />;
}

export default ProtectedRoute;