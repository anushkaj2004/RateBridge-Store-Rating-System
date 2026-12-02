const express = require("express");
const router = express.Router();

const {
    getOwnerDashboard
} = require("../controllers/ownerController");

const {
    authenticateToken,
    authorizeRole
} = require("../middleware/authMiddleware");

// Only store owners can access these routes
router.use(authenticateToken, authorizeRole("OWNER"));

router.get("/dashboard", getOwnerDashboard);

module.exports = router;