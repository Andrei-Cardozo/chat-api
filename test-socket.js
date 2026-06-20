const { io } = require("socket.io-client");

const socket = io("http://localhost:3000", {
    auth: {
        token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjhkYTMyMjQxLTcxZjYtNGIxMC05NDkyLTUwM2RkMmQyYWU2NCIsInVzZXJuYW1lIjoiQW5kcmVpIiwiY3JlYXRlZEF0IjoiMjAyNi0wNi0yMFQyMToyNDowNS44NzdaIiwiaWF0IjoxNzgxOTkwNjQ1LCJleHAiOjE3ODIwNzcwNDV9.P4RCtSWpfcyn8jmBAa6Duy8c9zkMW5e-qsANGWTbv7k"
    }
});

socket.on("connect", () => {
    console.log("🟢 Conectado:", socket.id);

    socket.emit("join_room", {
        roomId: "1273b67f-98b6-4406-b1ae-207ce6164745"
    });

    socket.emit("send_message", {
        roomId: "1273b67f-98b6-4406-b1ae-207ce6164745",
        content: "Primeira mensagem no socket"
    });
});

socket.on("new_message", (msg) => {
    console.log("💬 Mensagem:", msg);
});

socket.on("room_users", (data) => {
    console.log("👥 Online:", data);
});

socket.on("connect_error", (err) => {
    console.log("❌ Erro conexão:", err.message);
});