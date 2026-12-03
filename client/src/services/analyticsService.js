import api, { getErrorMessage } from "./api";
export const analyticsService = {
    async getOverview() {
        try {
            const res = await api.get("/analytics/overview");
            return res.data;
        }
        catch (error) {
            throw new Error(getErrorMessage(error, "Failed to load analytics"));
        }
    },
    async getHealth() {
        try {
            const res = await api.get("/health");
            return res.data;
        }
        catch (error) {
            throw new Error(getErrorMessage(error, "API unreachable"));
        }
    },
};
