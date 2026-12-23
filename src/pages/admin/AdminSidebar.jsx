import { NavLink, useNavigate } from "react-router-dom";

import {
    LayoutDashboard,
    Users,
    Wallet,
    ArrowLeftRight,
    LogOut,
    Landmark
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

function AdminSidebar() {

    const { logout } = useAuth();
    const navigate = useNavigate();

    const menuItems = [
        {
            name: "Dashboard",
            path: "/admin/dashboard",
            icon: LayoutDashboard
        },
        {
            name: "Customers",
            path: "/admin/customers",
            icon: Users
        },
        {
            name: "Accounts",
            path: "/admin/accounts",
            icon: Wallet
        },
        {
            name: "Transactions",
            path: "/admin/transactions",
            icon: ArrowLeftRight
        }
    ];

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <aside className="admin-sidebar">

            <div className="admin-sidebar-logo">
                <Landmark size={28} />
                <h2>SmartBank</h2>
                <span>ADMIN PANEL</span>
            </div>

            <nav className="admin-sidebar-menu">

                <p className="admin-menu-heading">MANAGEMENT</p>

                {menuItems.map((item) => {

                    const Icon = item.icon;

                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                isActive
                                    ? "admin-nav-link active"
                                    : "admin-nav-link"
                            }
                        >
                            <Icon size={20} />
                            <span>{item.name}</span>
                        </NavLink>
                    );

                })}

            </nav>

            <button
                className="admin-logout-button"
                onClick={handleLogout}
            >
                <LogOut size={20} />
                Logout
            </button>

        </aside>
    );
}

export default AdminSidebar;