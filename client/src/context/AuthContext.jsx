
import React from "react";
import api from "../utils/axios";

export const AuthContext = React.createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = React.useState(null);
    const [loading, setLoading] = React.useState(true);

    React.useEffect(() => {
        const storeUser = localStorage.getItem("user");

        if (storeUser) {
            setUser(JSON.parse(storeUser));
        }

        setLoading(false);
    }, []);

    // Login
    const login = async (email, password) => {
        try {
            const { data } = await api.post("/auth/login", {
                email,
                password
            });

            setUser(data);
            localStorage.setItem("user", JSON.stringify(data));
            localStorage.setItem("token", data.token);

            return data;
        } catch (err) {
            console.log("Login failed", err);
            throw err;
        }
    };

    // Register
    const register = async (name, email, password) => {
        try {
            const { data } = await api.post("/auth/register", {
                name,
                email,
                password
            });

            return data;
        } catch (err) {
            console.log("Register failed", err);
            throw err;
        }
    };

    // Verify OTP
    const verifyOTP = async (email, otp) => {
        try {
            const { data } = await api.post("/auth/verify-otp", {
                email,
                otp
            });

            setUser(data);
            localStorage.setItem("user", JSON.stringify(data));
            localStorage.setItem("token", data.token);

            return data;
        } catch (err) {
            console.log("Verify OTP failed", err);
            throw err;
        }
    };

    // Logout
    const logout = () => {
        setUser(null);
        localStorage.removeItem("user");
        localStorage.removeItem("token");
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                login,
                register,
                verifyOTP,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};
