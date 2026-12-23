import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import AuthLayout from "../../components/auth/AuthLayout";
import AuthInput from "../../components/auth/AuthInput";

import { loginUser } from "../../services/authService";
import { useAuth } from "../../context/AuthContext";

function Login() {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const { login } = useAuth();

    const navigate = useNavigate();

    async function handleLogin(event) {

        event.preventDefault();

        setError("");
        setLoading(true);

        try {

            const credentials = {
                email,
                password
            };

            const response = await loginUser(credentials);

            if (!response.token) {
                throw new Error("JWT token was not received.");
            }

            login(response.token);

            navigate("/dashboard");

        } catch (err) {

            setError(
                err.response?.data?.message ||
                err.message ||
                "Invalid email or password."
            );

        } finally {

            setLoading(false);

        }
    }

    return (

        <AuthLayout
            title="Welcome Back"
            subtitle="Login to access your SmartBank account"
        >

            <form onSubmit={handleLogin}>

                <AuthInput
                    label="Email Address"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />

                <AuthInput
                    label="Password"
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />

                {error && (
                    <p style={{
                        color: "red",
                        marginBottom: "12px"
                    }}>
                        {error}
                    </p>
                )}

                <button
                    type="submit"
                    className="auth-button"
                    disabled={loading}
                >
                    {loading ? "Logging in..." : "Login"}
                </button>

            </form>

            <p className="auth-footer">
                Don't have an account?
                <Link to="/register"> Create Account</Link>
            </p>

        </AuthLayout>
    );
}

export default Login;