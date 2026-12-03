import api, { getErrorMessage } from "./api";
export const userService = {
    async getUsers(role) {
        try {
            const res = await api.get("/users", { params: role ? { role } : undefined });
            return res.data;
        }
        catch (error) {
            throw new Error(getErrorMessage(error, "Failed to fetch users"));
        }
    },
    async createUser(user) {
        try {
            const res = await api.post("/users", user);
            return res.data;
        }
        catch (error) {
            throw new Error(getErrorMessage(error, "Failed to create user"));
        }
    },
    async updateUser(id, user) {
        try {
            const res = await api.put(`/users/${id}`, user);
            return res.data;
        }
        catch (error) {
            throw new Error(getErrorMessage(error, "Failed to update user"));
        }
    },
    async deleteUser(id) {
        try {
            await api.delete(`/users/${id}`);
        }
        catch (error) {
            throw new Error(getErrorMessage(error, "Failed to delete user"));
        }
    },
};
