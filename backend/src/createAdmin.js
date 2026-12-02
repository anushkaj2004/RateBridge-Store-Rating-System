
require("dotenv").config();

const pool = require("./config/db");
const bcrypt = require("bcrypt");

const createAdmin = async () => {
    try {
        const name = process.env.ADMIN_NAME;
        const email = process.env.ADMIN_EMAIL;
        const password = process.env.ADMIN_PASSWORD;
        const address = process.env.ADMIN_ADDRESS;

        // Check whether admin details exist
        if (!name || !email || !password) {
            throw new Error("Admin details are missing in .env file");
        }

        // Check whether the admin already exists
        const existingAdmin = await pool.query(
            "SELECT id FROM users WHERE email = $1",
            [email]
        );

        if (existingAdmin.rows.length > 0) {
            console.log("An account with this email already exists.");
            return;
        }

        // Hash admin password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert admin into database
        const result = await pool.query(
            `INSERT INTO users (name, email, password, address, role)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING id, name, email, role`,
            [name, email, hashedPassword, address || null, "ADMIN"]
        );

        console.log("Admin account created successfully!");
        console.log(result.rows[0]);

    } catch (error) {
        console.error("Admin creation failed:", error.message);
    } finally {
        await pool.end();
    }
};

createAdmin();
