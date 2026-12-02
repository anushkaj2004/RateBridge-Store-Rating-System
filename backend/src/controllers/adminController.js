
const pool = require("../config/db");
const bcrypt = require("bcrypt");

// 1. Add a new user
const addUser = async (req, res) => {
    try {
        const { name, email, password, address, role } = req.body;

        if (!name || !email || !password || !role) {
            return res.status(400).json({
                message: "All required fields must be provided"
            });
        }

        if (name.trim().length < 20 || name.trim().length > 60) {
            return res.status(400).json({
                message: "Name must be between 20 and 60 characters"
            });
        }

        const validRoles = ["ADMIN", "USER", "OWNER"];

        if (!validRoles.includes(role)) {
            return res.status(400).json({
                message: "Invalid role"
            });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {
            return res.status(400).json({
                message: "Invalid email address"
            });
        }

        const passwordRegex = /^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,16}$/;

        if (!passwordRegex.test(password)) {
            return res.status(400).json({
                message: "Password must be 8-16 characters with uppercase and special character"
            });
        }

        const existingUser = await pool.query(
            "SELECT id FROM users WHERE email = $1",
            [email]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({
                message: "Email already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const result = await pool.query(
            `INSERT INTO users (name, email, password, address, role)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING id, name, email, address, role`,
            [name.trim(), email, hashedPassword, address || null, role]
        );

        res.status(201).json({
            message: "User created successfully",
            user: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to create user"
        });
    }
};


// 2. Add a new store
const addStore = async (req, res) => {
    try {
        const { name, email, address, owner_id } = req.body;

        if (!name || !email || !address || !owner_id) {
            return res.status(400).json({
                message: "All store details are required"
            });
        }

        if (name.trim().length < 20 || name.trim().length > 60) {
            return res.status(400).json({
                message: "Store name must be between 20 and 60 characters"
            });
        }

        if (address.length > 400) {
            return res.status(400).json({
                message: "Address cannot exceed 400 characters"
            });
        }

        const owner = await pool.query(
            "SELECT id FROM users WHERE id = $1 AND role = 'OWNER'",
            [owner_id]
        );

        if (owner.rows.length === 0) {
            return res.status(400).json({
                message: "Valid store owner not found"
            });
        }

        const result = await pool.query(
            `INSERT INTO stores (name, email, address, owner_id)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [name.trim(), email, address, owner_id]
        );

        res.status(201).json({
            message: "Store created successfully",
            store: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to create store"
        });
    }
};


// 3. Get dashboard statistics
const getDashboardStats = async (req, res) => {
    try {
        const users = await pool.query(
            "SELECT COUNT(*) FROM users"
        );

        const stores = await pool.query(
            "SELECT COUNT(*) FROM stores"
        );

        const ratings = await pool.query(
            "SELECT COUNT(*) FROM ratings"
        );

        res.status(200).json({
            totalUsers: Number(users.rows[0].count),
            totalStores: Number(stores.rows[0].count),
            totalRatings: Number(ratings.rows[0].count)
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to fetch dashboard statistics"
        });
    }
};

// 4. Get all users with search, filter and sorting
const getAllUsers = async (req, res) => {
    try {
        const {
            search = "",
            role = "",
            sortBy = "id",
            order = "ASC"
        } = req.query;

        // Allowed sorting columns
        const allowedColumns = [
            "id",
            "name",
            "email",
            "address",
            "role",
            "created_at"
        ];

        if (!allowedColumns.includes(sortBy)) {
            return res.status(400).json({
                message: "Invalid sorting column"
            });
        }

        const sortOrder = order.toUpperCase();

        if (!["ASC", "DESC"].includes(sortOrder)) {
            return res.status(400).json({
                message: "Invalid sorting order"
            });
        }

        const validRoles = ["ADMIN", "USER", "OWNER"];

        if (role && !validRoles.includes(role.toUpperCase())) {
            return res.status(400).json({
                message: "Invalid user role"
            });
        }

        const values = [];
        let query = `
            SELECT
                u.id,
                u.name,
                u.email,
                u.address,
                u.role,
                u.created_at,
                CASE
                    WHEN u.role = 'OWNER'
                    THEN COALESCE((
                        SELECT ROUND(AVG(r.rating)::numeric, 2)
                        FROM stores s
                        JOIN ratings r ON r.store_id = s.id
                        WHERE s.owner_id = u.id
                    ), 0)
                    ELSE NULL
                END AS average_rating
            FROM users u
            WHERE 1 = 1
        `;

        if (search.trim()) {
            values.push(`%${search.trim()}%`);

            query += `
                AND (
                    u.name ILIKE $${values.length}
                    OR u.email ILIKE $${values.length}
                    OR u.address ILIKE $${values.length}
                )
            `;
        }

        if (role) {
            values.push(role.toUpperCase());
            query += ` AND u.role = $${values.length}`;
        }

        query += ` ORDER BY u.${sortBy} ${sortOrder}`;

        const result = await pool.query(query, values);

        res.status(200).json({
            totalUsers: result.rows.length,
            users: result.rows
        });

    } catch (error) {
        console.error("Get users error:", error);

        res.status(500).json({
            message: "Failed to fetch users"
        });
    }
};


// 5. Get all stores with search and sorting
const getAllStores = async (req, res) => {
    try {
        const {
            search = "",
            sortBy = "id",
            order = "ASC"
        } = req.query;

        // Allowed sorting columns
        const allowedColumns = [
            "id",
            "name",
            "email",
            "address",
            "created_at"
        ];

        if (!allowedColumns.includes(sortBy)) {
            return res.status(400).json({
                message: "Invalid sorting column"
            });
        }

        const sortOrder = order.toUpperCase();

        if (!["ASC", "DESC"].includes(sortOrder)) {
            return res.status(400).json({
                message: "Invalid sorting order"
            });
        }

        let query = `
            SELECT
                s.id,
                s.name,
                s.email,
                s.address,
                s.owner_id,
                u.name AS owner_name,
                u.email AS owner_email,
                COALESCE(AVG(r.rating), 0) AS average_rating,
                COUNT(r.id) AS total_ratings,
                s.created_at
            FROM stores s
            LEFT JOIN users u ON s.owner_id = u.id
            LEFT JOIN ratings r ON s.id = r.store_id
            WHERE (
                s.name ILIKE $1
                OR s.email ILIKE $1
                OR s.address ILIKE $1
                OR u.name ILIKE $1
            )
            GROUP BY s.id, u.id
            ORDER BY s.${sortBy} ${sortOrder}
        `;

        const result = await pool.query(query, [
            `%${search.trim()}%`
        ]);

        res.status(200).json({
            totalStores: result.rows.length,
            stores: result.rows
        });

    } catch (error) {
        console.error("Get stores error:", error);

        res.status(500).json({
            message: "Failed to fetch stores"
        });
    }
};
module.exports = {
    addUser,
    addStore,
    getDashboardStats,
    getAllUsers,
    getAllStores
};