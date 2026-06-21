const jwt = require("jsonwebtoken");
const { v4: uuidv4 } = require("uuid");

const { sendMessageToQueue } = require("../services/sqs");
const { redis } = require("../services/redis");
const Message = require("../models/Message");

const rooms = {};
const users = {};

function socketHandler(io) {

    // =========================
    // AUTH MIDDLEWARE
    // =========================
    io.use((socket, next) => {
        try {

            const token = socket.handshake.auth?.token;

            if (!token) {
                return next(new Error("TOKEN_REQUIRED"));
            }

            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            socket.user = decoded;

            next();

        } catch (err) {
            return next(new Error("INVALID_TOKEN"));
        }
    });

    // =========================
    // REDIS SUBSCRIBER (GLOBAL)
    // =========================
    redis.subscribe("chat-room", (message) => {

        const msg = JSON.parse(message);

        io.to(msg.roomId).emit("new_message", msg);
    });

    // =========================
    // SOCKET CONNECTION
    // =========================
    io.on("connection", (socket) => {

        console.log(`User connected: ${socket.user.username}`);

        // JOIN ROOM
        socket.on("join_room", ({ roomId }) => {

            socket.join(roomId);

            users[socket.id] = {
                userId: socket.user.id,
                username: socket.user.username,
                roomId
            };

            if (!rooms[roomId]) rooms[roomId] = new Set();
            rooms[roomId].add(socket.id);

            io.to(roomId).emit("room_users", {
                roomId,
                users: Array.from(rooms[roomId]).map(id => users[id])
            });
        });

        // SEND MESSAGE
        socket.on("send_message", async ({ roomId, content }) => {

            const message = {
                id: uuidv4(),
                roomId,
                userId: socket.user.id,
                username: socket.user.username,
                content,
                timestamp: new Date().toISOString()
            };

            // SQS (async)
            sendMessageToQueue(message)
                .then(() => console.log("SQS OK"))
                .catch(err => console.error("SQS error:", err));

            // MongoDB
            await Message.create(message);

            // REDIS BROADCAST
            await redis.publish("chat-room", JSON.stringify(message));

            // feedback opcional
            socket.emit("message_sent", {
                status: "queued",
                message
            });
        });

        // DISCONNECT
        socket.on("disconnect", () => {

            const user = users[socket.id];

            if (!user) return;

            const { roomId } = user;

            rooms[roomId]?.delete(socket.id);
            delete users[socket.id];

            io.to(roomId).emit("room_users", {
                roomId,
                users: rooms[roomId]
                    ? Array.from(rooms[roomId]).map(id => users[id]).filter(Boolean)
                    : []
            });
        });
    });
}

module.exports = socketHandler;