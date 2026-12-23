
import { useEffect, useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";

import {
    getNotifications,
    getUnreadCount,
    markNotificationAsRead,
    markAllNotificationsAsRead
} from "../services/notificationService";

function NotificationBell() {

    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [open, setOpen] = useState(false);

    const navigate = useNavigate();

    const loadNotifications = async () => {
        try {
            const [notificationData, count] = await Promise.all([
                getNotifications(0, 5),
                getUnreadCount()
            ]);

            setNotifications(notificationData.content || []);
            setUnreadCount(count);
        } catch (error) {
            console.error("Unable to load notifications", error);
        }
    };

    useEffect(() => {
        loadNotifications();

        const interval = setInterval(loadNotifications, 30000);

        return () => clearInterval(interval);
    }, []);

    const handleNotificationClick = async (notification) => {
        try {
            if ((notification.isRead ?? notification.read)) {
                await markNotificationAsRead(notification.id);
            }

            await loadNotifications();
            setOpen(false);
            navigate("/notifications");
        } catch (error) {
            console.error("Unable to mark notification as read", error);
        }
    };

    const handleMarkAllRead = async () => {
        try {
            await markAllNotificationsAsRead();
            await loadNotifications();
        } catch (error) {
            console.error("Unable to mark all notifications as read", error);
        }
    };

    return (
        <div className="notification-wrapper">

            <button
                className="notification-bell"
                onClick={() => setOpen(!open)}
                aria-label="Notifications"
            >
                <Bell size={21} />

                {unreadCount > 0 && (
                    <span className="notification-badge">
                        {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                )}
            </button>

            {open && (
                <div className="notification-dropdown">

                    <div className="notification-dropdown-header">
                        <div>
                            <h3>Notifications</h3>
                            <span>{unreadCount} unread</span>
                        </div>

                        <button
                            onClick={handleMarkAllRead}
                            title="Mark all as read"
                        >
                            <CheckCheck size={18} />
                        </button>
                    </div>

                    <div className="notification-dropdown-list">

                        {notifications.length === 0 ? (
                            <p className="notification-empty">
                                No notifications yet.
                            </p>
                        ) : (
                            notifications.map((notification) => (
                                <button
                                    key={notification.id}
                                    className={`notification-item ${
                                        !notification.read ? "unread" : ""
                                    }`}
                                    onClick={() =>
                                        handleNotificationClick(notification)
                                    }
                                >
                                    <div className="notification-item-content">
                                        <strong>{notification.title}</strong>
                                        <p>{notification.message}</p>

                                        <small>
                                            {new Date(
                                                notification.createdAt
                                            ).toLocaleString("en-IN")}
                                        </small>
                                    </div>
                                </button>
                            ))
                        )}

                    </div>

                    <button
                        className="view-all-notifications"
                        onClick={() => {
                            setOpen(false);
                            navigate("/notifications");
                        }}
                    >
                        View all notifications
                    </button>

                </div>
            )}

        </div>
    );
}

export default NotificationBell;
