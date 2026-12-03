import axios from "axios";
const API_URL = import.meta.env.VITE_API_URL || "/api";
const api = axios.create({
    baseURL: API_URL,
    headers: {
        "Content-Type": "application/json",
    },
    timeout: 15000,
});
export const getErrorMessage = (error, fallback = "Something went wrong") => {
    return error?.response?.data?.message || error?.message || fallback;
};
export const resolveAssetUrl = (url) => {
    if (!url)
        return "";
    if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) {
        return url;
    }
    if (API_URL.startsWith("http")) {
        const origin = API_URL.replace(/\/api\/?$/, "");
        return `${origin}${url.startsWith("/") ? url : `/${url}`}`;
    }
    return url;
};
// Attach JWT token to every outgoing request
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("meritrack_token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => Promise.reject(error));
// Clear stored credentials when token is rejected/expired
api.interceptors.response.use((response) => response, (error) => {
    if (error.response && error.response.status === 401 && !error.config?.url?.includes("/auth/login")) {
        localStorage.removeItem("meritrack_token");
        localStorage.removeItem("meritrack_user");
    }
    return Promise.reject(error);
});
export default api;
