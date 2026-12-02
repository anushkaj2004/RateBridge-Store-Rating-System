
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";

function Login() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await API.post("/auth/login", formData);

            localStorage.setItem("token", response.data.token);
            localStorage.setItem("user", JSON.stringify(response.data.user));

            const role = response.data.user.role;

            if (role === "ADMIN") {
                navigate("/admin");
            } else if (role === "USER") {
                navigate("/user");
            } else if (role === "OWNER") {
                navigate("/owner");
            }

        } catch (error) {
            setError(
                error.response?.data?.message || "Login failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="rb-login-page">

            {/* Left Branding Section */}
            <div className="rb-brand-panel">
                <div className="rb-brand-content">

                    <div className="rb-logo">
                        <span className="rb-logo-icon">★</span>
                        <span>RateBridge</span>
                    </div>

                    <div className="rb-brand-message">
                        <span className="rb-eyebrow">
                            YOUR TRUSTED RATING PLATFORM
                        </span>

                        <h1>
                            Every Rating
                            <br />
                            Builds <span>Trust.</span>
                        </h1>

                        <p>
                            Discover trusted stores, share your experiences,
                            and help others make better shopping decisions.
                        </p>

                        <div className="rb-feature-list">
                            <div className="rb-feature">
                                <span>✓</span>
                                Honest customer feedback
                            </div>

                            <div className="rb-feature">
                                <span>✓</span>
                                Trusted store ratings
                            </div>

                            <div className="rb-feature">
                                <span>✓</span>
                                One connected community
                            </div>
                        </div>
                    </div>

                    <div className="rb-brand-footer">
                        Discover. Rate. Trust.
                    </div>
                </div>

                <div className="rb-decoration rb-decoration-one"></div>
                <div className="rb-decoration rb-decoration-two"></div>
                <div className="rb-decoration rb-decoration-three"></div>
            </div>

            {/* Right Login Section */}
            <div className="rb-form-panel">
                <div className="rb-login-card">

                    <div className="rb-mobile-logo">
                        <span className="rb-logo-icon">★</span>
                        RateBridge
                    </div>

                    <div className="rb-welcome">
                        <span className="rb-welcome-label">WELCOME BACK</span>
                        <h2>Sign in to your account</h2>
                        <p>Enter your details to continue to RateBridge.</p>
                    </div>

                    {error && (
                        <div className="rb-error-message">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="rb-login-form">

                        <div className="rb-input-group">
                            <label htmlFor="login-email">Email Address</label>
                            <input
                                id="login-email"
                                type="email"
                                name="email"
                                placeholder="name@example.com"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="rb-input-group">
                            <label htmlFor="login-password">Password</label>
                            <input
                                id="login-password"
                                type="password"
                                name="password"
                                placeholder="Enter your password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="rb-login-button"
                            disabled={loading}
                        >
                            {loading ? "Signing in..." : "Sign In"}
                            {!loading && <span>→</span>}
                        </button>

                    </form>

                    <div className="rb-signup">
                        Don't have an account?
                        <Link to="/register"> Create an account</Link>
                    </div>

                    <div className="rb-form-footer">
                        Store Rating Management System
                    </div>

                </div>
            </div>

        </div>
    );
}

export default Login;
