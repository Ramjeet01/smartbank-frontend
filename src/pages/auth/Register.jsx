import { useState } from "react";
import { Link } from "react-router-dom";

import AuthLayout from "../../components/auth/AuthLayout";
import AuthInput from "../../components/auth/AuthInput";

import { registerUser } from "../../services/authService";

function Register() {

    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [phoneNumber, setPhoneNumber] = useState("");
    const [password, setPassword] = useState("");

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    async function handleRegister(event) {

        event.preventDefault();

        setMessage("");
        setError("");
        setLoading(true);

        try {

            const userData = {
                fullName,
                email,
                phoneNumber,
                password
            };

            const response = await registerUser(userData);

            setMessage(
                response.message || "Registration successful!"
            );

            setFullName("");
            setEmail("");
            setPhoneNumber("");
            setPassword("");

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Registration failed. Please try again."
            );

        } finally {

            setLoading(false);

        }
    }

    return (

        <AuthLayout
            title="Create Account"
            subtitle="Register for your SmartBank account"
        >

            <form onSubmit={handleRegister}>

                <AuthInput
                    label="Full Name"
                    placeholder="Enter your full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                />

                <AuthInput
                    label="Email Address"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />

                <AuthInput
                    label="Phone Number"
                    placeholder="Enter phone number"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                />

                <AuthInput
                    label="Password"
                    type="password"
                    placeholder="Create a password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />

                {message && (
                    <p style={{ color: "green", marginBottom: "12px" }}>
                        {message}
                    </p>
                )}

                {error && (
                    <p style={{ color: "red", marginBottom: "12px" }}>
                        {error}
                    </p>
                )}

                <button
                    type="submit"
                    className="auth-button"
                    disabled={loading}
                >
                    {loading ? "Creating Account..." : "Create Account"}
                </button>

            </form>

            <p className="auth-footer">
                Already have an account?
                <Link to="/login"> Login</Link>
            </p>

        </AuthLayout>
    );
}

export default Register;