const jwt = require('jsonwebtoken');
const User = require('../models/User');

async function authMiddleware(request, response, next) {
    try {
        const authorization = request.headers["authorization"]
        if (!authorization) {
            return response.status(401).jsend.error({ message: "invalid headers" })
        }
        const [type, token] = authorization.split(" ")
        if (type !== "Bearer" || !token) {
            return response.status(401).jsend.error({ message: "invalid Authorization" })
        }
        const payload = jwt.verify(token, process.env.JWT_SECRET)
        const user = await User.findById(payload.id).select('-password')
        if (!user) {
            return response.status(401).jsend.error({ message: "user not found" })
        }
        request.user = user
        next()
    } catch (error) {
        return response.status(401).jsend.error({ message: "invalid Token or Expired" })
    }
}

module.exports = authMiddleware
