import api, { getErrorMessage } from "./api";
export const auditService = {
    async getAuditLogs(params) {
        try {
            const res = await api.get("/audit-logs", { params });
            return res.data;
        }
        catch (error) {
            throw new Error(getErrorMessage(error, "Failed to fetch audit logs"));
        }
    },
    async logAction(action, description, targetId) {
        try {
            await api.post("/audit-logs", { action, description, targetId });
        }
        catch (error) {
            throw new Error(getErrorMessage(error, "Failed to record audit log"));
        }
    },
};
