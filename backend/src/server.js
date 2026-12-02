
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const pool = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const userRoutes = require("./routes/userRoutes");
const ownerRoutes = require("./routes/ownerRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Authentication APIs
app.use("/api/auth", authRoutes);

// Admin APIs
app.use("/api/admin", adminRoutes);

app.use("/api/user", userRoutes);

app.use("/api/owner", ownerRoutes);

// Database connection test
pool.query("SELECT NOW()")
    .then(() => {
        console.log("Connected to PostgreSQL database successfully!");
    })
    .catch((error) => {
        console.error("Database connection failed:", error.message);
    });

// Backend test API
app.get("/", (req, res) => {
    res.status(200).send("Store Rating System Backend is Running!");
});

// Handle invalid routes
app.use((req, res) => {
    res.status(404).json({
        message: "API route not found"
    });
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
