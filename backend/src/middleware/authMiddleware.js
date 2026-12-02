
const jwt = require("jsonwebtoken");

// Verify whether the user is logged in
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers["authorization"];

    // Check whether token exists
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
        return res.status(401).json({
            message: "Access denied. Please login first."
        });
    }

    // Verify JWT token
    jwt.verify(token, process.env.JWT_SECRET, (error, user) => {
        if (error) {
            return res.status(403).json({
                message: "Invalid or expired token."
            });
        }

        req.user = user;

        next();
    });
};

// Check user role
const authorizeRole = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                message: "You are not authorized to access this resource."
            });
        }

        next();
    };
};

module.exports = {
    authenticateToken,
    authorizeRole
};
