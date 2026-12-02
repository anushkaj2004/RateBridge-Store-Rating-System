
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";

function UserDashboard() {
    const [stores, setStores] = useState([]);
    const [search, setSearch] = useState("");
    const [ratings, setRatings] = useState({});
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        loadStores();
    }, []);

    const loadStores = async (searchText = "") => {
        try {
            setError("");

            const response = await API.get("/user/stores", {
                params: { search: searchText }
            });

            const data = response.data;
            setStores(Array.isArray(data) ? data : data.stores || []);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load stores."
            );
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        setMessage("");
        loadStores(search);
    };

    const submitRating = async (storeId) => {
        try {
            const rating = Number(ratings[storeId]);

            if (!rating || rating < 1 || rating > 5) {
                setError("Please select a rating between 1 and 5.");
                return;
            }

            await API.post("/user/ratings", {
                store_id: storeId,
                rating
            });

            setMessage("Rating submitted successfully!");
            setError("");

            await loadStores(search);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to submit rating."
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
                    <h1>Store Rating System</h1>
                    <p>Welcome, Normal User!</p>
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

            <div className="dashboard-section">
                <h2>Find Stores</h2>

                <form onSubmit={handleSearch}>
                    <input
                        className="search-input"
                        type="text"
                        placeholder="Search by store name or address"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                    <button
                        className="dashboard-btn"
                        type="submit"
                    >
                        Search
                    </button>
                </form>
            </div>

            {message && (
                <p className="success-message">{message}</p>
            )}

            {error && (
                <p className="error-message">{error}</p>
            )}

            <h2 style={{
                marginBottom: "20px",
                color: "#352d68"
            }}>
                Available Stores
            </h2>

            {stores.length === 0 ? (
                <div className="dashboard-section">
                    <p>No stores found.</p>
                </div>
            ) : (
                stores.map((store) => (
                    <div className="store-card" key={store.id}>

                        <h3>{store.name}</h3>

                        <p>
                            <strong>Address:</strong> {store.address}
                        </p>

                        <p>
                            <strong>Average Rating:</strong>{" "}
                            {store.average_rating ?? "Not rated yet"}
                        </p>

                        <p>
                            <strong>Your Rating:</strong>{" "}
                            {store.user_rating ?? "Not submitted"}
                        </p>

                        <label>Submit or Update Rating</label>

                        <br />

                        <select
                            className="search-input"
                            value={ratings[store.id] || ""}
                            onChange={(e) =>
                                setRatings({
                                    ...ratings,
                                    [store.id]: e.target.value
                                })
                            }
                        >
                            <option value="">Select Rating</option>
                            <option value="1">1 - Poor</option>
                            <option value="2">2 - Fair</option>
                            <option value="3">3 - Good</option>
                            <option value="4">4 - Very Good</option>
                            <option value="5">5 - Excellent</option>
                        </select>

                        <button
                            className="dashboard-btn"
                            onClick={() => submitRating(store.id)}
                        >
                            Submit Rating
                        </button>

                    </div>
                ))
            )}

        </div>
    );
}

export default UserDashboard;
