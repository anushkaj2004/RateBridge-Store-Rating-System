
const express = require("express");
const router = express.Router();

const {
    registerUser,
    loginUser,
    changePassword
} = require("../controllers/authController");

const {
    authenticateToken
} = require("../middleware/authMiddleware");

// User registration
router.post("/register", registerUser);

// User login
router.post("/login", loginUser);

// Get logged-in user's profile
router.get("/profile", authenticateToken, (req, res) => {
    res.status(200).json({
        message: "You are authenticated successfully!",
        user: req.user
    });
});

// Change password
router.put("/change-password", authenticateToken, changePassword);

module.exports = router;
