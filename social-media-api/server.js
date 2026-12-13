const express = require('express');
const cors = require('cors');
const jsend = require('jsend');
const connectToDatabase = require('./config/dbConfig');
const authRouter = require('./Routes/authRoutes');
const postRouter = require('./Routes/postRoutes');
const commentRouter = require('./Routes/commentRoutes');
const userRouter = require('./Routes/userRoutes');
const notificationRouter = require('./Routes/notificationRoutes');

require('dotenv').config();

const server = express()

const configuredOrigins = (process.env.FRONTEND_URL || '').split(',').map(origin => origin.trim()).filter(Boolean);
const localOrigins = ['http://localhost:5173', 'http://localhost:4173'];
const allowedOrigins = [...new Set([...localOrigins, ...configuredOrigins])];

server.use(cors(configuredOrigins.length ? { origin: allowedOrigins } : {}));
server.use(express.json())
server.use(jsend.middleware)
server.use('/uploads', express.static('uploads', {
    setHeaders(response) { response.setHeader('X-Content-Type-Options', 'nosniff'); }
}));

server.use('/auth', authRouter)
server.use('/posts', postRouter)
server.use('/comments', commentRouter)
server.use('/users', userRouter)
server.use('/notifications', notificationRouter)

server.get('/health', function (request, response) {
    return response.status(200).jsend.success({ message: "server running" })
})

server.use(function (request, response) {
    return response.status(404).jsend.error({ message: "route not found" })
})

server.use(function (error, request, response, next) {
    if (error.message === 'only images are allowed') {
        return response.status(400).jsend.error({ message: error.message })
    }
    if (error.name === 'MulterError' && error.code !== 'LIMIT_FILE_SIZE') {
        return response.status(400).jsend.error({ message: error.message });
    }
    if (error.code === 'LIMIT_FILE_SIZE') {
        return response.status(400).jsend.error({ message: "image size must be 5MB or less" })
    }
    console.log(error);
    return response.status(500).jsend.error({ message: "internal server error" })
})

const PORT = process.env.PORT || 3080;

async function start() {
    try {
        await connectToDatabase();
    } catch (error) {
        console.error(`MongoDB startup failed: ${error.name}. Check CONNECTION_STRING and that MongoDB is reachable.`);
        process.exitCode = 1;
        return;
    }
    server.listen(PORT, () => console.log(`Server Running @ http://localhost:${PORT}`));
}

start();
