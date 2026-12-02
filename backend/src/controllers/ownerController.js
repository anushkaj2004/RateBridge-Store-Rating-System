
const pool = require("../config/db");

// Get store owner dashboard
const getOwnerDashboard = async (req, res) => {
    try {
        const owner_id = req.user.id;

        // Find stores owned by the logged-in owner
        const storeResult = await pool.query(
            `SELECT
                s.id,
                s.name,
                s.address,
                COALESCE(AVG(r.rating), 0) AS average_rating,
                COUNT(r.id) AS total_ratings
             FROM stores s
             LEFT JOIN ratings r ON s.id = r.store_id
             WHERE s.owner_id = $1
             GROUP BY s.id`,
            [owner_id]
        );

        if (storeResult.rows.length === 0) {
            return res.status(200).json({
                message: "No stores assigned to this owner.",
                stores: []
            });
        }

        // Get users who rated the owner's stores
        const ratingsResult = await pool.query(
            `SELECT
                s.name AS store_name,
                u.id AS user_id,
                u.name AS user_name,
                u.email AS user_email,
                r.rating,
                r.updated_at
             FROM ratings r
             JOIN stores s ON r.store_id = s.id
             JOIN users u ON r.user_id = u.id
             WHERE s.owner_id = $1
             ORDER BY r.updated_at DESC`,
            [owner_id]
        );

        res.status(200).json({
            stores: storeResult.rows,
            ratings: ratingsResult.rows
        });

    } catch (error) {
        console.error("Owner dashboard error:", error);

        res.status(500).json({
            message: "Server error while fetching owner dashboard."
        });
    }
};

module.exports = {
    getOwnerDashboard
};
