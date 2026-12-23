
import { useEffect, useState } from "react";
import {
    Bell,
    CheckCheck,
    Trash2,
    ArrowLeft,
    ArrowRight,
    Wallet,
    ArrowLeftRight,
    ShieldAlert,
    UserPlus,
    CircleAlert
} from "lucide-react";

import {
    getNotifications,
    getUnreadCount,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    deleteNotification
} from "../services/notificationService";

function Notifications() {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [loading, setLoading] = useState(true);

    const loadNotifications = async () => {
        try {
            setLoading(true);

            const [notificationData, count] = await Promise.all([
                getNotifications(page, 10),
                getUnreadCount()
            ]);

            setNotifications(notificationData.content || []);
            setTotalPages(notificationData.totalPages || 0);
            setUnreadCount(count);
        } catch (error) {
            console.error("Unable to load notifications", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadNotifications();
    }, [page]);

    const handleMarkAsRead = async (id) => {
        try {
            await markNotificationAsRead(id);
            await loadNotifications();
        } catch (error) {
            console.error("Unable to mark notification as read", error);
        }
    };

    const handleMarkAllAsRead = async () => {
        try {
            await markAllNotificationsAsRead();
            await loadNotifications();
        } catch (error) {
            console.error("Unable to mark all notifications as read", error);
        }
    };

    const handleDelete = async (id) => {
        try {
            await deleteNotification(id);
            await loadNotifications();
        } catch (error) {
            console.error("Unable to delete notification", error);
        }
    };

    const isRead = (notification) =>
        notification.isRead ?? notification.read ?? false;

    const getNotificationIcon = (type) => {
        switch (type) {
            case "DEPOSIT":
            case "WITHDRAWAL":
                return <Wallet size={20} />;

            case "TRANSFER_RECEIVED":
            case "TRANSFER_SENT":
                return <ArrowLeftRight size={20} />;

            case "ACCOUNT_CREATED":
                return <UserPlus size={20} />;

            case "SECURITY_ALERT":
                return <ShieldAlert size={20} />;

            default:
                return <Bell size={20} />;
        }
    };

    return (
        <div className="notifications-page">

            <div className="notifications-page-header">
                <div>
                    <h1>Notifications</h1>
                    <p>Stay updated with your banking activities.</p>
                </div>

                <button
                    className="mark-all-read-btn"
                    onClick={handleMarkAllAsRead}
                    disabled={unreadCount === 0}
                >
                    <CheckCheck size={18} />
                    Mark all as read
                </button>
            </div>

            <div className="notification-summary-card">
                <div className="notification-summary-icon">
                    <Bell size={24} />
                </div>

                <div>
                    <h2>{unreadCount}</h2>
                    <p>Unread notifications</p>
                </div>
            </div>

            <div className="notifications-list-card">

                <div className="notifications-list-header">
                    <h2>All Notifications</h2>
                    <span>{notifications.length} shown</span>
                </div>

                {loading ? (
                    <div className="notifications-message">
                        Loading notifications...
                    </div>
                ) : notifications.length === 0 ? (
                    <div className="notifications-message">
                        <CircleAlert size={35} />
                        <h3>No notifications found</h3>
                        <p>Your banking notifications will appear here.</p>
                    </div>
                ) : (
                    notifications.map((notification) => (
                        <div
                            key={notification.id}
                            className={`notification-row ${
                                !isRead(notification) ? "notification-unread" : ""
                            }`}
                        >
                            <div className="notification-row-icon">
                                {getNotificationIcon(notification.type)}
                            </div>

                            <div className="notification-row-content">
                                <div className="notification-row-title">
                                    <h3>{notification.title}</h3>

                                    {!isRead(notification) && (
                                        <span className="unread-indicator">
                                            New
                                        </span>
                                    )}
                                </div>

                                <p>{notification.message}</p>

                                <small>
                                    {new Date(notification.createdAt).toLocaleString(
                                        "en-IN",
                                        {
                                            dateStyle: "medium",
                                            timeStyle: "short"
                                        }
                                    )}
                                </small>
                            </div>

                            <div className="notification-row-actions">
                                {!isRead(notification) && (
                                    <button
                                        title="Mark as read"
                                        onClick={() =>
                                            handleMarkAsRead(notification.id)
                                        }
                                    >
                                        <CheckCheck size={18} />
                                    </button>
                                )}

                                <button
                                    title="Delete notification"
                                    onClick={() =>
                                        handleDelete(notification.id)
                                    }
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>
                    ))
                )}

                {!loading && totalPages > 0 && (
                    <div className="notification-pagination">
                        <button
                            disabled={page === 0}
                            onClick={() => setPage((current) => current - 1)}
                        >
                            <ArrowLeft size={17} />
                            Previous
                        </button>

                        <span>
                            Page {page + 1} of {totalPages}
                        </span>

                        <button
                            disabled={page + 1 >= totalPages}
                            onClick={() => setPage((current) => current + 1)}
                        >
                            Next
                            <ArrowRight size={17} />
                        </button>
                    </div>
                )}

            </div>
        </div>
    );
}

export default Notifications;
