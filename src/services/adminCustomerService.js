import api from "./api";

export const getAdminCustomers = async (keyword = "", page = 0, size = 10) => {
    const response = await api.get("/api/admin/customers", {
        params: {
            keyword,
            page,
            size
        }
    });

    return response.data;
};