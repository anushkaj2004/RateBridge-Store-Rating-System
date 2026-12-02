const express = require("express");
const router = express.Router();

const {
    getAllStores,
    submitRating
} = require("../controllers/userController");

const {
    authenticateToken,
    authorizeRole
} = require("../middleware/authMiddleware");

// Only normal users can access these routes
router.use(authenticateToken, authorizeRole("USER"));

router.get("/stores", getAllStores);
router.post("/ratings", submitRating);

module.exports = router;