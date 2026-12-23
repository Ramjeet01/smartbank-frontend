import api from "./api";

export const getMyProfile = async () => {
    const response = await api.get("/api/auth/me");
    return response.data;
};

export const updateMyProfile = async (profileData) => {
    const response = await api.put("/api/auth/me", profileData);
    return response.data;
};

export const changePassword = async (passwordData) => {
    const response = await api.put(
        "/api/auth/change-password",
        passwordData
    );

    return response.data;
};