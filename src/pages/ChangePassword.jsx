import { useState } from "react";
import {
    LockKeyhole,
    Eye,
    EyeOff,
    ShieldCheck,
    KeyRound
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import { changePassword } from "../services/profileService";

function ChangePassword() {

    const [formData, setFormData] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
    });

    const [showPasswords, setShowPasswords] = useState({
        current: false,
        new: false,
        confirm: false
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const togglePassword = (field) => {
        setShowPasswords(prev => ({
            ...prev,
            [field]: !prev[field]
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (formData.newPassword.length < 8) {
            setError("New password must contain at least 8 characters.");
            return;
        }

        if (formData.newPassword !== formData.confirmPassword) {
            setError("New password and confirm password do not match.");
            return;
        }

        if (formData.newPassword === formData.currentPassword) {
            setError("New password must be different from current password.");
            return;
        }

        try {
            setLoading(true);

            await changePassword(formData);

            setSuccess("Your password has been changed successfully.");

            setFormData({
                currentPassword: "",
                newPassword: "",
                confirmPassword: ""
            });

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to change password. Please check your current password."
            );
        } finally {
            setLoading(false);
        }
    };

    const passwordFields = [
        {
            name: "currentPassword",
            label: "Current Password",
            field: "current"
        },
        {
            name: "newPassword",
            label: "New Password",
            field: "new"
        },
        {
            name: "confirmPassword",
            label: "Confirm New Password",
            field: "confirm"
        }
    ];

    return (
        <div className="dashboard-layout">

            <Sidebar />

            <div className="main-content">

                <Navbar />

                <div className="change-password-page">

                    <div className="password-page-header">
                        <div>
                            <h1>Change Password</h1>
                            <p>Update your SmartBank account password.</p>
                        </div>
                    </div>

                    <div className="password-card">

                        <div className="password-icon">
                            <LockKeyhole size={35} />
                        </div>

                        <h2>Secure Your Account</h2>

                        <p className="password-subtitle">
                            Choose a strong password to protect your account.
                        </p>

                        {error && (
                            <div className="profile-error">
                                {error}
                            </div>
                        )}

                        {success && (
                            <div className="profile-success">
                                {success}
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>

                            {passwordFields.map(item => (
                                <div className="form-group" key={item.name}>

                                    <label>{item.label}</label>

                                    <div className="password-input-wrapper">

                                        <input
                                            type={
                                                showPasswords[item.field]
                                                    ? "text"
                                                    : "password"
                                            }
                                            name={item.name}
                                            value={formData[item.name]}
                                            onChange={handleChange}
                                            placeholder={`Enter ${item.label.toLowerCase()}`}
                                            required
                                            autoComplete="new-password"
                                        />

                                        <button
                                            type="button"
                                            className="password-eye-btn"
                                            onClick={() => togglePassword(item.field)}
                                            aria-label={
                                                showPasswords[item.field]
                                                    ? "Hide password"
                                                    : "Show password"
                                            }
                                        >
                                            {showPasswords[item.field]
                                                ? <EyeOff size={19} />
                                                : <Eye size={19} />
                                            }
                                        </button>

                                    </div>

                                </div>
                            ))}

                            <div className="password-requirements">
                                <ShieldCheck size={19} />
                                <span>Password must contain at least 8 characters.</span>
                            </div>

                            <button
                                type="submit"
                                className="change-password-submit"
                                disabled={loading}
                            >
                                <KeyRound size={18} />
                                {loading ? "Updating..." : "Update Password"}
                            </button>

                        </form>

                    </div>

                </div>

            </div>

        </div>
    );
}

export default ChangePassword;