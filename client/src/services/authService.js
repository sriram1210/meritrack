import api, { getErrorMessage } from "./api";
import { uploadService } from "./uploadService";
export const authService = {
    async register(data) {
        try {
            const response = await api.post("/auth/register", data);
            const user = response.data;
            if (user.token) {
                localStorage.setItem("meritrack_token", user.token);
            }
            localStorage.setItem("meritrack_user", JSON.stringify(user));
            return user;
        }
        catch (error) {
            throw new Error(getErrorMessage(error, "Registration failed"));
        }
    },
    async login(email, password) {
        try {
            const response = await api.post("/auth/login", { email, password });
            const user = response.data;
            if (user.token) {
                localStorage.setItem("meritrack_token", user.token);
            }
            localStorage.setItem("meritrack_user", JSON.stringify(user));
            return user;
        }
        catch (error) {
            throw new Error(getErrorMessage(error, "Invalid email or password"));
        }
    },
    async getMe() {
        try {
            const response = await api.get("/auth/me");
            const user = response.data;
            localStorage.setItem("meritrack_user", JSON.stringify(user));
            return user;
        }
        catch (error) {
            throw new Error(getErrorMessage(error, "Failed to verify session"));
        }
    },
    async updateProfile(data) {
        try {
            const response = await api.put("/auth/profile", data);
            const user = response.data;
            localStorage.setItem("meritrack_user", JSON.stringify(user));
            return user;
        }
        catch (error) {
            throw new Error(getErrorMessage(error, "Failed to update profile"));
        }
    },
    async uploadProfilePicture(file) {
        const uploaded = await uploadService.uploadFile(file);
        return this.updateProfile({ profilePicture: uploaded.url, photoURL: uploaded.url });
    },
    async changePassword(currentPassword, newPassword) {
        try {
            await api.put("/auth/password", { currentPassword, newPassword });
        }
        catch (error) {
            throw new Error(getErrorMessage(error, "Failed to change password"));
        }
    },
    getCurrentUser() {
        const userStr = localStorage.getItem("meritrack_user");
        const token = localStorage.getItem("meritrack_token");
        if (!userStr || !token)
            return null;
        try {
            return JSON.parse(userStr);
        }
        catch {
            return null;
        }
    },
    logout() {
        localStorage.removeItem("meritrack_token");
        localStorage.removeItem("meritrack_user");
    },
};
