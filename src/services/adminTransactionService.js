import api from "./api";

export const getAdminTransactions = async (
    keyword = "",
    page = 0,
    size = 10
) => {
    const response = await api.get("/api/admin/transactions", {
        params: {
            keyword,
            page,
            size
        }
    });

    return response.data;
};