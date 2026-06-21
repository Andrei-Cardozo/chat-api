const express = require("express");
const jwt = require("jsonwebtoken");
const { v4: uuidv4 } = require("uuid");

const router = express.Router();

router.post("/login", (req, res) => {

    const { username } = req.body;

    if (!username) {
        return res.status(400).json({
            success: false,
            error: {
                code: "INVALID_USERNAME",
                message: "Username obrigatório"
            }
        });
    }

    const user = {
        id: uuidv4(),
        username,
        createdAt: new Date().toISOString()
    };

    const secret = process.env.JWT_SECRET;
    if (!secret) {
        return res.status(500).json({
            success: false,
            error: {
                code: "MISSING_JWT_SECRET",
                message: "JWT_SECRET is not configured on the server."
            }
        });
    }

    const token = jwt.sign(user, secret, { expiresIn: "1d" });

    res.json({
        success: true,
        data: {
            token,
            user
        }
    });

});

router.post("/register", (req, res) => {

    const { username } = req.body;

    const user = {
        id: uuidv4(),
        username,
        createdAt: new Date().toISOString()
    };

    return res.json({
        success: true,
        user
    });
});
module.exports = router;