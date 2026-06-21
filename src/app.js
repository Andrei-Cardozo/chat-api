const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth");
const meRoutes = require("./routes/me");
const roomRoutes = require("./routes/rooms");
const messageRoutes = require("./routes/messages");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/messages", messageRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/me", meRoutes);
app.use("/api/rooms", roomRoutes);

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Chat API online"
    });
});

module.exports = app;