const express = require("express");
const auth = require("../middleware/auth");

const router = express.Router();

router.get("/", auth, (req, res) => {
    res.json({
        success: true,
        data: req.user
    });
});

module.exports = router;