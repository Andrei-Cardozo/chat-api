const jwt = require("jsonwebtoken");
const { sendMessageToQueue } = require("../services/sqs");

const rooms = {}; 
// { roomId: Set(socketId) }

const users = {}; 
// { socketId: { userId, username, roomId } }

function socketHandler(io) {

    io.use((socket, next) => {
        console.log("HANDSHAKE AUTH:", socket.handshake.auth);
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

    io.on("connection", (socket) => {

        console.log(`User connected: ${socket.user.username}`);

        /**
         * JOIN ROOM
         */
        socket.on("join_room", ({ roomId }) => {

            socket.join(roomId);

            // registra usuário
            users[socket.id] = {
                userId: socket.user.id,
                username: socket.user.username,
                roomId
            };

            if (!rooms[roomId]) {
                rooms[roomId] = new Set();
            }

            rooms[roomId].add(socket.id);

            // broadcast de online
            io.to(roomId).emit("room_users", {
                roomId,
                users: Array.from(rooms[roomId]).map(id => users[id])
            });

            console.log(`${socket.user.username} entrou na sala ${roomId}`);
        });

        /**
         * SEND MESSAGE
         */
        socket.on("send_message", async ({ roomId, content }) => {

            const message = {
                id: require("uuid").v4(),
                roomId,
                userId: socket.user.id,
                username: socket.user.username,
                content,
                timestamp: new Date().toISOString()
            };

            /**
             * 1. envia para fila (SQS)
             * - não bloqueia o socket
             * - não depende da AWS estar perfeita
             */
            sendMessageToQueue(message)
                .then(() => {
                    console.log("Mensagem enviada para SQS");
                })
                .catch((err) => {
                    console.error("Erro SQS:", err);
                });

            /**
             * 2. (opcional) feedback imediato no frontend
             */
            socket.emit("message_sent", {
                status: "queued",
                message
            });

        });

        /**
         * DISCONNECT
         */
        socket.on("disconnect", () => {

            const user = users[socket.id];

            if (user) {

                const { roomId } = user;

                if (rooms[roomId]) {
                    rooms[roomId].delete(socket.id);
                }

                delete users[socket.id];

                io.to(roomId).emit("room_users", {
                    roomId,
                    users: rooms[roomId]
                        ? Array.from(rooms[roomId]).map(id => users[id]).filter(Boolean)
                        : []
                });
            }

            console.log(`User desconectado`);
        });

    });
}

module.exports = socketHandler;