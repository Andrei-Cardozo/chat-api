require("dotenv").config();

const http = require("http");
const { Server } = require("socket.io");

const app = require("./app");
const socketHandler = require("./websocket/socket");

const { connectMongo } = require("./services/mongo");

connectMongo();

const { connectRedis } = require("./services/redis");

connectRedis();

if (!process.env.JWT_SECRET) {
    console.error("FATAL: JWT_SECRET is not configured. Set JWT_SECRET in your environment or .env file.");
    process.exit(1);
}

const PORT = process.env.PORT || 3000;

const server = http.createServer(app);

/**
 * Socket.IO init
 */
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"],
        credentials: true
    }
});

/**
 * WebSocket logic
 */
socketHandler(io);

server.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});