
import api from "./api";

export const getTransactionHistory = async (accountId) => {
    const response = await api.get(
        `/api/transactions/history/${accountId}`,
        {
            params: {
                page: 0,
                size: 5,
                sortBy: "transactionDate",
                direction: "DESC"
            }
        }
    );

    return response.data;
};
