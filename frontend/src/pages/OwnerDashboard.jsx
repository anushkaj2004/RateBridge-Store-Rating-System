
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";

function OwnerDashboard() {
    const [dashboard, setDashboard] = useState({
        stores: [],
        ratings: []
    });

    const [error, setError] = useState("");

    useEffect(() => {
        loadDashboard();
    }, []);

    const loadDashboard = async () => {
        try {
            setError("");

            const response = await API.get("/owner/dashboard");

            setDashboard({
                stores: response.data.stores || [],
                ratings: response.data.ratings || []
            });

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load owner dashboard."
            );
        }
    };

    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/";
    };

    return (
        <div className="dashboard-container">

            <div className="dashboard-header">
                <div>
                    <h1>Store Owner Dashboard</h1>
                    <p>Welcome, Store Owner!</p>
                </div>

                <div style={{
                    display: "flex",
                    gap: "10px",
                    flexWrap: "wrap"
                }}>
                    <Link
                        to="/change-password"
                        className="dashboard-btn"
                        style={{ textDecoration: "none" }}
                    >
                        Change Password
                    </Link>

                    <button
                        className="dashboard-btn"
                        onClick={logout}
                    >
                        Logout
                    </button>
                </div>
            </div>

            {error && (
                <p className="error-message">{error}</p>
            )}

            <div className="dashboard-section">
                <h2>My Stores</h2>

                {dashboard.stores.length === 0 ? (
                    <p>No stores assigned to you.</p>
                ) : (
                    dashboard.stores.map((store) => (
                        <div className="store-card" key={store.id}>

                            <h3>{store.name}</h3>

                            <p>
                                <strong>Address:</strong> {store.address}
                            </p>

                            <p>
                                <strong>Average Rating:</strong>{" "}
                                {store.average_rating ?? "No ratings"}
                            </p>

                            <p>
                                <strong>Total Ratings:</strong>{" "}
                                {store.total_ratings ?? 0}
                            </p>

                        </div>
                    ))
                )}
            </div>

            <div className="dashboard-section">
                <h2>Ratings Submitted by Users</h2>

                {dashboard.ratings.length === 0 ? (
                    <p>No ratings received yet.</p>
                ) : (
                    <table className="dashboard-table">

                        <thead>
                        <tr>
                            <th>Store</th>
                            <th>User Name</th>
                            <th>User Email</th>
                            <th>Rating</th>
                            <th>Updated At</th>
                        </tr>
                        </thead>

                        <tbody>
                        {dashboard.ratings.map((rating, index) => (
                            <tr key={rating.id || index}>
                                <td>{rating.store_name}</td>
                                <td>{rating.user_name}</td>
                                <td>{rating.user_email}</td>
                                <td>{rating.rating} / 5</td>
                                <td>
                                    {rating.updated_at
                                        ? new Date(
                                            rating.updated_at
                                        ).toLocaleDateString()
                                        : "N/A"}
                                </td>
                            </tr>
                        ))}
                        </tbody>

                    </table>
                )}
            </div>

        </div>
    );
}

export default OwnerDashboard;
