
import api from "./api";

export const getNotifications = async (page = 0, size = 20) => {
    const response = await api.get("/api/notifications", {
        params: { page, size }
    });

    return response.data;
};

export const getUnreadCount = async () => {
    const response = await api.get("/api/notifications/unread-count");
    return response.data;
};

export const markNotificationAsRead = async (id) => {
    await api.put(`/api/notifications/${id}/read`);
};

export const markAllNotificationsAsRead = async () => {
    await api.put("/api/notifications/read-all");
};

export const deleteNotification = async (id) => {
    await api.delete(`/api/notifications/${id}`);
};
