
import { NavLink, useNavigate } from "react-router-dom";

import {
    LayoutDashboard,
    Wallet,
    ArrowLeftRight,
    Receipt,
    LogOut,
    Landmark,
    LockKeyhole,
    UserCircle
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

function Sidebar() {
    const { logout } = useAuth();
    const navigate = useNavigate();

    const menuItems = [
        { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
        { name: "Accounts", path: "/accounts", icon: Wallet },
        { name: "Transfer", path: "/transfer", icon: ArrowLeftRight },
        { name: "Transactions", path: "/transactions", icon: Receipt },
        { name: "Profile", path: "/profile", icon: UserCircle },
        { name: "Change Password", path: "/change-password", icon: LockKeyhole }
    ];

    function handleLogout() {
        logout();
        navigate("/login");
    }

    return (
        <aside className="sidebar">

            <div className="sidebar-logo">
                <Landmark size={28} />
                <h2>SmartBank</h2>
            </div>

            <nav className="sidebar-menu">
                {menuItems.map((item) => {
                    const Icon = item.icon;

                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                isActive ? "menu-item active" : "menu-item"
                            }
                        >
                            <Icon size={20} />
                            <span>{item.name}</span>
                        </NavLink>
                    );
                })}
            </nav>

            <button className="logout-button" onClick={handleLogout}>
                <LogOut size={20} />
                Logout
            </button>

        </aside>
    );
}

export default Sidebar;
