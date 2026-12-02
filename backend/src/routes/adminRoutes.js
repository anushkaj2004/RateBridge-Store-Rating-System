const express = require("express");
const router = express.Router();

const {
    addUser,
    addStore,
    getDashboardStats,
    getAllUsers,
    getAllStores
} = require("../controllers/adminController");

const {
    authenticateToken,
    authorizeRole
} = require("../middleware/authMiddleware");

// Admin authentication and authorization
router.use(authenticateToken, authorizeRole("ADMIN"));

router.post("/users", addUser);
router.post("/stores", addStore);
router.get("/dashboard", getDashboardStats);
router.get("/users", getAllUsers);
router.get("/stores", getAllStores);

module.exports = router;