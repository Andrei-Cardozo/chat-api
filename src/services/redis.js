const { createClient } = require("redis");

const redis = createClient({
    url: process.env.REDIS_URL || "redis://localhost:6379"
});

redis.on("error", (err) => {
    console.error("Redis Error:", err);
});

async function connectRedis() {
    await redis.connect();
    console.log("Redis conectado");
}

module.exports = {
    redis,
    connectRedis
};