
const pool = require("../config/db");

// Get all stores with the logged-in user's rating
const getAllStores = async (req, res) => {
    try {
        const { search = "", sortBy = "name", order = "ASC" } = req.query;

        const allowedSortFields = ["id", "name", "address", "average_rating"];
        const allowedOrders = ["ASC", "DESC"];

        if (!allowedSortFields.includes(sortBy)) {
            return res.status(400).json({
                message: "Invalid sorting field."
            });
        }

        if (!allowedOrders.includes(order.toUpperCase())) {
            return res.status(400).json({
                message: "Invalid sorting order."
            });
        }

        const query = `
            SELECT
                s.id,
                s.name,
                s.address,
                COALESCE(AVG(r.rating), 0) AS average_rating,
                COUNT(r.id) AS total_ratings,
                (
                    SELECT ur.rating
                    FROM ratings ur
                    WHERE ur.store_id = s.id
                    AND ur.user_id = $1
                ) AS user_rating
            FROM stores s
            LEFT JOIN ratings r ON s.id = r.store_id
            WHERE
                s.name ILIKE $2
                OR s.address ILIKE $2
            GROUP BY s.id
            ORDER BY ${sortBy} ${order.toUpperCase()}
        `;

        const result = await pool.query(query, [
            req.user.id,
            `%${search}%`
        ]);

        res.status(200).json({
            totalStores: result.rows.length,
            stores: result.rows
        });

    } catch (error) {
        console.error("Get stores error:", error);

        res.status(500).json({
            message: "Server error while fetching stores."
        });
    }
};

// Submit or update a store rating
const submitRating = async (req, res) => {
    try {
        const { store_id, rating } = req.body;
        const user_id = req.user.id;

        if (!store_id || !rating) {
            return res.status(400).json({
                message: "Store ID and rating are required."
            });
        }

        if (!Number.isInteger(Number(rating)) ||
            Number(rating) < 1 ||
            Number(rating) > 5) {
            return res.status(400).json({
                message: "Rating must be a number between 1 and 5."
            });
        }

        const store = await pool.query(
            "SELECT id FROM stores WHERE id = $1",
            [store_id]
        );

        if (store.rows.length === 0) {
            return res.status(404).json({
                message: "Store not found."
            });
        }

        const result = await pool.query(
            `INSERT INTO ratings (user_id, store_id, rating)
             VALUES ($1, $2, $3)
             ON CONFLICT (user_id, store_id)
             DO UPDATE SET
                rating = EXCLUDED.rating,
                updated_at = CURRENT_TIMESTAMP
             RETURNING *`,
            [user_id, store_id, Number(rating)]
        );

        res.status(200).json({
            message: "Rating submitted successfully.",
            rating: result.rows[0]
        });

    } catch (error) {
        console.error("Submit rating error:", error);

        res.status(500).json({
            message: "Server error while submitting rating."
        });
    }
};
module.exports = {
    getAllStores,
    submitRating
};