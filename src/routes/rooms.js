const express = require("express");
const { v4: uuidv4 } = require("uuid");

const auth = require("../middleware/auth");

const router = express.Router();

/**
 * Estado em memória (temporário)
 */
const rooms = [];
const roomMessages = {}; // { roomId: [] }
const roomOnlineUsers = {}; // { roomId: [] }

/**
 * GET /api/rooms
 * Lista todas as salas
 */
router.get("/", auth, (req, res) => {

    return res.json({
        success: true,
        data: rooms
    });

});

/**
 * POST /api/rooms
 * Cria nova sala
 */
router.post("/", auth, (req, res) => {

    const { name } = req.body;

    if (!name) {
        return res.status(400).json({
            success: false,
            error: {
                code: "ROOM_NAME_REQUIRED",
                message: "Room name is required"
            }
        });
    }

    const room = {
        id: uuidv4(),
        name,
        createdBy: req.user.id,
        createdByUsername: req.user.username,
        createdAt: new Date().toISOString()
    };

    rooms.push(room);

    // inicializa estruturas auxiliares
    roomMessages[room.id] = [];
    roomOnlineUsers[room.id] = [];

    return res.status(201).json({
        success: true,
        data: room
    });

});

/**
 * GET /api/rooms/:id
 * Busca sala específica
 */
router.get("/:id", auth, (req, res) => {

    const room = rooms.find(r => r.id === req.params.id);

    if (!room) {
        return res.status(404).json({
            success: false,
            error: {
                code: "ROOM_NOT_FOUND",
                message: "Room not found"
            }
        });
    }

    return res.json({
        success: true,
        data: room
    });

});

/**
 * GET /api/rooms/:id/messages
 * (placeholder - depois MongoDB)
 */
router.get("/:id/messages", auth, (req, res) => {

    const { id } = req.params;

    if (!roomMessages[id]) {
        return res.json({
            success: true,
            data: []
        });
    }

    return res.json({
        success: true,
        data: roomMessages[id]
    });

});

/**
 * GET /api/rooms/:id/online
 * (placeholder - depois Redis/WebSocket)
 */
router.get("/:id/online", auth, (req, res) => {

    const { id } = req.params;

    return res.json({
        success: true,
        data: roomOnlineUsers[id] || []
    });

});

module.exports = router;