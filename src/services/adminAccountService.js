import api from "./api";

export const getAdminAccounts = async (keyword = "", page = 0, size = 10) => {
    const response = await api.get("/api/admin/accounts", {
        params: { keyword, page, size }
    });

    return response.data;
};

export const updateAdminAccountStatus = async (accountId, status) => {
    const response = await api.put(
        `/api/admin/accounts/${accountId}/status`,
        null,
        { params: { status } }
    );

    return response.data;
};