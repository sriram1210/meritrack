import api, { getErrorMessage } from "./api";
export const achievementService = {
    async create(data) {
        try {
            const res = await api.post("/achievements", data);
            return res.data;
        }
        catch (error) {
            throw new Error(getErrorMessage(error, "Failed to submit achievement"));
        }
    },
    async getMy() {
        try {
            const res = await api.get("/achievements/my");
            return res.data;
        }
        catch (error) {
            throw new Error(getErrorMessage(error, "Failed to fetch achievements"));
        }
    },
    async getAll(params) {
        try {
            const res = await api.get("/achievements", { params });
            return res.data;
        }
        catch (error) {
            throw new Error(getErrorMessage(error, "Failed to fetch achievements"));
        }
    },
    async approve(id, remarks) {
        try {
            const res = await api.put(`/achievements/${id}/approve`, { remarks });
            return res.data;
        }
        catch (error) {
            throw new Error(getErrorMessage(error, "Failed to approve achievement"));
        }
    },
    async reject(id, remarks) {
        try {
            const res = await api.put(`/achievements/${id}/reject`, { remarks });
            return res.data;
        }
        catch (error) {
            throw new Error(getErrorMessage(error, "Failed to reject achievement"));
        }
    },
    async remove(id) {
        try {
            await api.delete(`/achievements/${id}`);
        }
        catch (error) {
            throw new Error(getErrorMessage(error, "Failed to delete achievement"));
        }
    },
};
