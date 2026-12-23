import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {

    const [token, setToken] = useState(
        () => localStorage.getItem("token")
    );

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(Boolean(localStorage.getItem("token")));

    useEffect(() => {

        if (!token) {
            setUser(null);
            setLoading(false);
            return;
        }

        const fetchCurrentUser = async () => {
            try {
                const response = await api.get("/api/auth/me");
                setUser(response.data);
            } catch (error) {
                console.error("Unable to fetch user profile:", error);

                localStorage.removeItem("token");
                setToken(null);
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        fetchCurrentUser();

    }, [token]);

    function login(jwtToken) {
        localStorage.setItem("token", jwtToken);
        setLoading(true);
        setToken(jwtToken);
    }

    function logout() {
        localStorage.removeItem("token");
        setToken(null);
        setUser(null);
        setLoading(false);
    }

    return (
        <AuthContext.Provider
            value={{
                token,
                user,
                loading,
                isAuthenticated: Boolean(token && user),
                login,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}