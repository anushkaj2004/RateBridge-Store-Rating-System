
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";

function ChangePassword() {
    const navigate = useNavigate();

    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage("");
        setError("");

        try {
            const response = await API.put("/auth/change-password", {
                currentPassword,
                newPassword
            });

            setMessage(response.data.message || "Password changed successfully!");

            setCurrentPassword("");
            setNewPassword("");

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to change password."
            );
        }
    };

    const user = JSON.parse(localStorage.getItem("user") || "null");

    const dashboardPath = {
        ADMIN: "/admin",
        USER: "/user",
        OWNER: "/owner"
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h1>Store Rating System</h1>

                <h2>Change Password</h2>
                <p>Update your account password securely.</p>

                {message && (
                    <p className="success-message">{message}</p>
                )}

                {error && (
                    <p className="error-message">{error}</p>
                )}

                <form onSubmit={handleSubmit}>
                    <label>Current Password</label>
                    <input
                        type="password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="Enter current password"
                        required
                    />

                    <label>New Password</label>
                    <input
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Enter new password"
                        minLength="8"
                        maxLength="16"
                        required
                    />

                    <button type="submit">
                        Change Password
                    </button>
                </form>

                <p style={{ marginTop: "20px" }}>
                    <Link to={dashboardPath[user?.role] || "/"}>
                        Back to Dashboard
                    </Link>
                </p>
            </div>
        </div>
    );
}

export default ChangePassword;
