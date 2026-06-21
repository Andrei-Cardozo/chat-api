const express = require("express");
const router = express.Router();
const Message = require("../models/Message");

// GET histórico da sala
router.get("/:roomId", async (req, res) => {
    try {
        const messages = await Message.find({
            roomId: req.params.roomId
        }).sort({ timestamp: 1 });

        res.json({
            success: true,
            data: messages
        });

    } catch (err) {
        res.status(500).json({
            success: false,
            error: "Erro ao buscar mensagens"
        });
    }
});

module.exports = router;