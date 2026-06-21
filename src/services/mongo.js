const mongoose = require("mongoose");

async function connectMongo() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB conectado");
    } catch (err) {
        console.error("Erro MongoDB:", err);
        process.exit(1);
    }
}

module.exports = { connectMongo };