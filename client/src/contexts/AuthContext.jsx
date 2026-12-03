import React, { createContext, useContext, useState, useEffect } from "react";
import { authService } from "@/services/authService";
const toUserData = (profile) => ({
    id: profile.id || profile._id || "",
    name: profile.name,
    email: profile.email,
    role: (profile.role || "student").toLowerCase(),
    branch: profile.branch || "",
    year: profile.year || "",
    rollNo: profile.rollNo || "",
    mobileNo: profile.mobileNo || "",
    department: profile.department || profile.branch || "",
    designation: profile.designation || "",
    photoURL: profile.photoURL || profile.profilePicture || "",
});
const AuthContext = createContext(undefined);
export const AuthProvider = ({ children }) => {
    const [userData, setUserData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    useEffect(() => {
        const hydrateSession = async () => {
            try {
                const cached = authService.getCurrentUser();
                if (!cached) {
                    setLoading(false);
                    return;
                }
                setUserData(toUserData(cached));
                // Verify JWT with Express backend and refresh user profile
                const freshUser = await authService.getMe();
                setUserData(toUserData(freshUser));
            }
            catch (err) {
                authService.logout();
                setUserData(null);
                setError(err);
            }
            finally {
                setLoading(false);
            }
        };
        hydrateSession();
    }, []);
    const login = async (email, pass) => {
        setLoading(true);
        try {
            const user = await authService.login(email, pass);
            setUserData(toUserData(user));
            setError(null);
            return user;
        }
        catch (err) {
            setError(err);
            throw err;
        }
        finally {
            setLoading(false);
        }
    };
    const register = async (data) => {
        setLoading(true);
        try {
            const user = await authService.register(data);
            setUserData(toUserData(user));
            setError(null);
            return user;
        }
        catch (err) {
            setError(err);
            throw err;
        }
        finally {
            setLoading(false);
        }
    };
    const logout = () => {
        authService.logout();
        setUserData(null);
    };
    const updateUserData = (updated) => {
        setUserData((prev) => {
            if (!prev)
                return null;
            const newObj = { ...prev, ...updated };
            localStorage.setItem("meritrack_user", JSON.stringify(newObj));
            return newObj;
        });
    };
    return (<AuthContext.Provider value={{
            user: userData ? { uid: userData.id, email: userData.email, displayName: userData.name } : null,
            userData,
            loading,
            error,
            login,
            register,
            logout,
            updateUserData,
        }}>
      {children}
    </AuthContext.Provider>);
};
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
};
