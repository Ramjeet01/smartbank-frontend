import { useEffect, useState } from "react";
import {
    User,
    Mail,
    Phone,
    Shield,
    Calendar,
    Pencil,
    X,
    Save
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import {
    getMyProfile,
    updateMyProfile
} from "../services/profileService";

function Profile() {

    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [isEditing, setIsEditing] = useState(false);

    const [formData, setFormData] = useState({
        fullName: "",
        phoneNumber: ""
    });

    const fetchProfile = async () => {
        try {
            setLoading(true);

            const data = await getMyProfile();

            setProfile(data);

            setFormData({
                fullName: data.fullName || "",
                phoneNumber: data.phoneNumber || ""
            });

            setError("");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load profile."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleUpdate = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (!formData.fullName.trim()) {
            setError("Full name is required.");
            return;
        }

        if (!/^\d{10}$/.test(formData.phoneNumber.trim())) {
            setError("Enter a valid 10-digit phone number.");
            return;
        }

        try {
            setSaving(true);

            const updatedProfile = await updateMyProfile({
                fullName: formData.fullName.trim(),
                phoneNumber: formData.phoneNumber.trim()
            });

            setProfile(updatedProfile);
            setFormData({
                fullName: updatedProfile.fullName,
                phoneNumber: updatedProfile.phoneNumber
            });

            setIsEditing(false);
            setSuccess("Profile updated successfully!");

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update profile."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleCancel = () => {
        setFormData({
            fullName: profile.fullName || "",
            phoneNumber: profile.phoneNumber || ""
        });

        setIsEditing(false);
        setError("");
        setSuccess("");
    };

    if (loading) {
        return <div className="loading">Loading profile...</div>;
    }

    return (
        <div className="dashboard-layout">

            <Sidebar />

            <div className="main-content">

                <Navbar />

                <div className="profile-page">

                    <div className="profile-header">
                        <div>
                            <h1>My Profile</h1>
                            <p>Manage your personal information.</p>
                        </div>

                        {!isEditing && (
                            <button
                                className="edit-profile-btn"
                                onClick={() => {
                                    setError("");
                                    setSuccess("");
                                    setIsEditing(true);
                                }}
                            >
                                <Pencil size={17} />
                                Edit Profile
                            </button>
                        )}
                    </div>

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

                    <div className="profile-card">

                        <div className="profile-avatar">
                            <User size={42} />
                        </div>

                        <h2>{profile?.fullName}</h2>
                        <p>{profile?.email}</p>

                        <span className="role-badge">
                            {profile?.role}
                        </span>

                        <div className="profile-divider"></div>

                        {isEditing ? (

                            <form
                                className="edit-profile-form"
                                onSubmit={handleUpdate}
                            >

                                <div className="form-group">
                                    <label>Full Name</label>

                                    <input
                                        type="text"
                                        name="fullName"
                                        value={formData.fullName}
                                        onChange={handleChange}
                                        required
                                        maxLength={100}
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Phone Number</label>

                                    <input
                                        type="tel"
                                        name="phoneNumber"
                                        value={formData.phoneNumber}
                                        onChange={handleChange}
                                        required
                                        maxLength={10}
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Email Address</label>

                                    <input
                                        type="email"
                                        value={profile?.email || ""}
                                        disabled
                                    />
                                </div>

                                <div className="profile-actions">

                                    <button
                                        type="button"
                                        className="cancel-btn"
                                        onClick={handleCancel}
                                        disabled={saving}
                                    >
                                        <X size={17} />
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className="save-profile-btn"
                                        disabled={saving}
                                    >
                                        <Save size={17} />
                                        {saving ? "Saving..." : "Save Changes"}
                                    </button>

                                </div>

                            </form>

                        ) : (

                            <div className="profile-details">

                                <div className="profile-detail-item">
                                    <User size={20} />
                                    <div>
                                        <span>Full Name</span>
                                        <strong>{profile?.fullName}</strong>
                                    </div>
                                </div>

                                <div className="profile-detail-item">
                                    <Mail size={20} />
                                    <div>
                                        <span>Email Address</span>
                                        <strong>{profile?.email}</strong>
                                    </div>
                                </div>

                                <div className="profile-detail-item">
                                    <Phone size={20} />
                                    <div>
                                        <span>Phone Number</span>
                                        <strong>{profile?.phoneNumber}</strong>
                                    </div>
                                </div>

                                <div className="profile-detail-item">
                                    <Shield size={20} />
                                    <div>
                                        <span>Account Role</span>
                                        <strong>{profile?.role}</strong>
                                    </div>
                                </div>

                                <div className="profile-detail-item">
                                    <Calendar size={20} />
                                    <div>
                                        <span>Member Since</span>
                                        <strong>
                                            {profile?.createdAt
                                                ? new Date(profile.createdAt)
                                                    .toLocaleDateString("en-IN")
                                                : "Not available"}
                                        </strong>
                                    </div>
                                </div>

                            </div>

                        )}

                    </div>

                </div>

            </div>

        </div>
    );
}

export default Profile;