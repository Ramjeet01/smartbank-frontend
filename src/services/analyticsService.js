
import api from "./api";

export const getMonthlyAnalytics = async () => {
    const response = await api.get(
        "/api/dashboard/monthly-analytics"
    );

    return response.data;
};
