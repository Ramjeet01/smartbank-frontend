
import { Bell, UserCircle } from "lucide-react";
import NotificationBell from "./NotificationBell";

function Navbar() {
    return (
        <header className="navbar">
            <div>
                <h3>Overview</h3>
                <p>Welcome back to SmartBank</p>
            </div>

            <div className="navbar-right">
                <NotificationBell />
            
            </div>

            <div className="navbar-profile">
                <Bell size={21} />
                <UserCircle size={30} />
            </div>
        </header>
    );
}

export default Navbar;
