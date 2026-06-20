const jwt = require("jsonwebtoken");

function auth(req, res, next) {

    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({
            success: false,
            error: {
                code: "TOKEN_REQUIRED",
                message: "Authorization header is required"
            }
        });
    }

    const [scheme, token] = authHeader.split(" ");

    if (scheme !== "Bearer" || !token) {
        return res.status(401).json({
            success: false,
            error: {
                code: "INVALID_TOKEN_FORMAT",
                message: "Expected format: Bearer <token>"
            }
        });
    }

    console.log(req.headers);

    try {

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = decoded;

        next();

    } catch (error) {

        return res.status(401).json({
            success: false,
            error: {
                code: "INVALID_TOKEN",
                message: "Token is invalid or expired"
            }
        });

    }
}

module.exports = auth;