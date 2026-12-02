
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";

function AdminDashboard() {
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalStores: 0,
        totalRatings: 0
    });

    const [users, setUsers] = useState([]);
    const [stores, setStores] = useState([]);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    // Expandable form states
    const [showUserForm, setShowUserForm] = useState(false);
    const [showStoreForm, setShowStoreForm] = useState(false);

    // User search, filter and sorting
    const [userSearch, setUserSearch] = useState("");
    const [userRole, setUserRole] = useState("");
    const [userSortBy, setUserSortBy] = useState("id");
    const [userOrder, setUserOrder] = useState("ASC");

    // Store search and sorting
    const [storeSearch, setStoreSearch] = useState("");
    const [storeSortBy, setStoreSortBy] = useState("id");
    const [storeOrder, setStoreOrder] = useState("ASC");

    // Create user form data
    const [userForm, setUserForm] = useState({
        name: "",
        email: "",
        password: "",
        address: "",
        role: "USER"
    });

    // Create store form data
    const [storeForm, setStoreForm] = useState({
        name: "",
        email: "",
        address: "",
        owner_id: ""
    });

    useEffect(() => {
        loadDashboard();
    }, []);

    // Load dashboard information
    const loadDashboard = async () => {
        try {
            setError("");

            const [
                dashboardResponse,
                usersResponse,
                storesResponse
            ] = await Promise.all([
                API.get("/admin/dashboard"),
                API.get("/admin/users"),
                API.get("/admin/stores")
            ]);

            setStats(dashboardResponse.data);
            setUsers(usersResponse.data.users || []);
            setStores(storesResponse.data.stores || []);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load admin dashboard."
            );
        }
    };

    // Search, filter and sort users
    const searchUsers = async () => {
        try {
            setError("");

            const response = await API.get("/admin/users", {
                params: {
                    search: userSearch,
                    role: userRole,
                    sortBy: userSortBy,
                    order: userOrder
                }
            });

            setUsers(response.data.users || []);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to search users."
            );
        }
    };

    // Search and sort stores
    const searchStores = async () => {
        try {
            setError("");

            const response = await API.get("/admin/stores", {
                params: {
                    search: storeSearch,
                    sortBy: storeSortBy,
                    order: storeOrder
                }
            });

            setStores(response.data.stores || []);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to search stores."
            );
        }
    };

    // Handle user form changes
    const handleUserChange = (e) => {
        setUserForm({
            ...userForm,
            [e.target.name]: e.target.value
        });
    };

    // Handle store form changes
    const handleStoreChange = (e) => {
        setStoreForm({
            ...storeForm,
            [e.target.name]: e.target.value
        });
    };

    // Create a new user
    const addUser = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");

        try {
            await API.post("/admin/users", userForm);

            setMessage("User created successfully!");

            setUserForm({
                name: "",
                email: "",
                password: "",
                address: "",
                role: "USER"
            });

            setShowUserForm(false);

            await loadDashboard();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to create user."
            );
        }
    };

    // Create a new store
    const addStore = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");

        try {
            await API.post("/admin/stores", {
                ...storeForm,
                owner_id: storeForm.owner_id
                    ? Number(storeForm.owner_id)
                    : null
            });

            setMessage("Store created successfully!");

            setStoreForm({
                name: "",
                email: "",
                address: "",
                owner_id: ""
            });

            setShowStoreForm(false);

            await loadDashboard();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to create store."
            );
        }
    };

    // Logout
    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/";
    };

    // Get all store owners
    const owners = users.filter(user => user.role === "OWNER");

    return (
        <div className="dashboard-container">

            {/* Dashboard Header */}

            <div className="dashboard-header">
                <div>
                    <h1>RateBridge Admin Dashboard</h1>
                    <p>Welcome, Administrator!</p>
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

            {/* Success and Error Messages */}

            {message && (
                <p className="success-message">{message}</p>
            )}

            {error && (
                <p className="error-message">{error}</p>
            )}

            {/* Dashboard Statistics */}

            <div className="stats-grid">

                <div className="stat-card">
                    <h3>Total Users</h3>
                    <p>{stats.totalUsers ?? 0}</p>
                </div>

                <div className="stat-card">
                    <h3>Total Stores</h3>
                    <p>{stats.totalStores ?? 0}</p>
                </div>

                <div className="stat-card">
                    <h3>Total Ratings</h3>
                    <p>{stats.totalRatings ?? 0}</p>
                </div>

            </div>

            {/* Create New User - Expandable */}

            <div className="dashboard-section compact-create-section">

                <div className="create-section-header">
                    <div>
                        <h2>Create New User</h2>
                        <p>
                            Add a new administrator, normal user or store owner.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="dashboard-btn create-toggle-btn"
                        onClick={() => setShowUserForm(!showUserForm)}
                    >
                        {showUserForm
                            ? "− Close Form"
                            : "+ Create New User"}
                    </button>
                </div>

                {showUserForm && (
                    <form onSubmit={addUser}>

                        <label>Full Name</label>
                        <input
                            className="search-input"
                            type="text"
                            name="name"
                            placeholder="Enter full name"
                            value={userForm.name}
                            onChange={handleUserChange}
                            minLength="20"
                            maxLength="60"
                            required
                        />

                        <label>Email Address</label>
                        <input
                            className="search-input"
                            type="email"
                            name="email"
                            placeholder="Enter email address"
                            value={userForm.email}
                            onChange={handleUserChange}
                            required
                        />

                        <label>Password</label>
                        <input
                            className="search-input"
                            type="password"
                            name="password"
                            placeholder="Enter password"
                            value={userForm.password}
                            onChange={handleUserChange}
                            minLength="8"
                            maxLength="16"
                            required
                        />

                        <label>Address</label>
                        <textarea
                            className="search-input"
                            name="address"
                            placeholder="Enter address"
                            value={userForm.address}
                            onChange={handleUserChange}
                            maxLength="400"
                            required
                        />

                        <label>Select Role</label>
                        <select
                            className="search-input"
                            name="role"
                            value={userForm.role}
                            onChange={handleUserChange}
                        >
                            <option value="USER">Normal User</option>
                            <option value="OWNER">Store Owner</option>
                            <option value="ADMIN">Administrator</option>
                        </select>

                        <button
                            type="submit"
                            className="dashboard-btn"
                        >
                            Create User
                        </button>

                    </form>
                )}

            </div>

            {/* Create New Store - Expandable */}

            <div className="dashboard-section compact-create-section">

                <div className="create-section-header">
                    <div>
                        <h2>Create New Store</h2>
                        <p>
                            Register a new store and assign its owner.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="dashboard-btn create-toggle-btn"
                        onClick={() => setShowStoreForm(!showStoreForm)}
                    >
                        {showStoreForm
                            ? "− Close Form"
                            : "+ Create New Store"}
                    </button>
                </div>

                {showStoreForm && (
                    <form onSubmit={addStore}>

                        <label>Store Name</label>
                        <input
                            className="search-input"
                            type="text"
                            name="name"
                            placeholder="Enter store name"
                            value={storeForm.name}
                            onChange={handleStoreChange}
                            minLength="20"
                            maxLength="60"
                            required
                        />

                        <label>Store Email</label>
                        <input
                            className="search-input"
                            type="email"
                            name="email"
                            placeholder="Enter store email"
                            value={storeForm.email}
                            onChange={handleStoreChange}
                            required
                        />

                        <label>Store Address</label>
                        <textarea
                            className="search-input"
                            name="address"
                            placeholder="Enter store address"
                            value={storeForm.address}
                            onChange={handleStoreChange}
                            maxLength="400"
                            required
                        />

                        <label>Assign Store Owner</label>
                        <select
                            className="search-input"
                            name="owner_id"
                            value={storeForm.owner_id}
                            onChange={handleStoreChange}
                        >
                            <option value="">Select Store Owner</option>

                            {owners.map(owner => (
                                <option
                                    key={owner.id}
                                    value={owner.id}
                                >
                                    {owner.name} ({owner.email})
                                </option>
                            ))}

                        </select>

                        <button
                            type="submit"
                            className="dashboard-btn"
                        >
                            Create Store
                        </button>

                    </form>
                )}

            </div>

            {/* Registered Users */}

            <div className="dashboard-section">

                <h2>Registered Users</h2>

                <div className="search-controls">

                    <input
                        className="search-input"
                        type="text"
                        placeholder="Search by name, email or address"
                        value={userSearch}
                        onChange={(e) => setUserSearch(e.target.value)}
                    />

                    <select
                        className="search-input"
                        value={userRole}
                        onChange={(e) => setUserRole(e.target.value)}
                    >
                        <option value="">All Roles</option>
                        <option value="ADMIN">Admin</option>
                        <option value="USER">Normal User</option>
                        <option value="OWNER">Store Owner</option>
                    </select>

                    <select
                        className="search-input"
                        value={userSortBy}
                        onChange={(e) => setUserSortBy(e.target.value)}
                    >
                        <option value="id">Sort by ID</option>
                        <option value="name">Sort by Name</option>
                        <option value="email">Sort by Email</option>
                        <option value="role">Sort by Role</option>
                        <option value="created_at">Sort by Date</option>
                    </select>

                    <select
                        className="search-input"
                        value={userOrder}
                        onChange={(e) => setUserOrder(e.target.value)}
                    >
                        <option value="ASC">Ascending</option>
                        <option value="DESC">Descending</option>
                    </select>

                    <button
                        type="button"
                        className="dashboard-btn"
                        onClick={searchUsers}
                    >
                        Apply
                    </button>

                </div>

                <table className="dashboard-table">

                    <thead>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                    </tr>
                    </thead>

                    <tbody>

                    {users.map(user => (
                        <tr key={user.id}>
                            <td>{user.id}</td>
                            <td>{user.name}</td>
                            <td>{user.email}</td>
                            <td>{user.role}</td>
                        </tr>
                    ))}

                    {users.length === 0 && (
                        <tr>
                            <td colSpan="4">No users found.</td>
                        </tr>
                    )}

                    </tbody>

                </table>

            </div>

            {/* Registered Stores */}

            <div className="dashboard-section">

                <h2>Registered Stores</h2>

                <div className="search-controls">

                    <input
                        className="search-input"
                        type="text"
                        placeholder="Search by store name, email or address"
                        value={storeSearch}
                        onChange={(e) => setStoreSearch(e.target.value)}
                    />

                    <select
                        className="search-input"
                        value={storeSortBy}
                        onChange={(e) => setStoreSortBy(e.target.value)}
                    >
                        <option value="id">Sort by ID</option>
                        <option value="name">Sort by Store Name</option>
                        <option value="email">Sort by Email</option>
                        <option value="address">Sort by Address</option>
                        <option value="created_at">Sort by Date</option>
                    </select>

                    <select
                        className="search-input"
                        value={storeOrder}
                        onChange={(e) => setStoreOrder(e.target.value)}
                    >
                        <option value="ASC">Ascending</option>
                        <option value="DESC">Descending</option>
                    </select>

                    <button
                        type="button"
                        className="dashboard-btn"
                        onClick={searchStores}
                    >
                        Apply
                    </button>

                </div>

                <table className="dashboard-table">

                    <thead>
                    <tr>
                        <th>ID</th>
                        <th>Store Name</th>
                        <th>Address</th>
                        <th>Average Rating</th>
                    </tr>
                    </thead>

                    <tbody>

                    {stores.map(store => (
                        <tr key={store.id}>
                            <td>{store.id}</td>
                            <td>{store.name}</td>
                            <td>{store.address}</td>
                            <td>
                                {store.average_rating ?? "No ratings"}
                            </td>
                        </tr>
                    ))}

                    {stores.length === 0 && (
                        <tr>
                            <td colSpan="4">No stores found.</td>
                        </tr>
                    )}

                    </tbody>

                </table>

            </div>

        </div>
    );
}

export default AdminDashboard;
