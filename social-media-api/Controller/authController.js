const User = require("../models/User");
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

async function register(request, response) {
    try {
        const { email, password } = request.body
        const existingUser = await User.findOne({ email })
        if (existingUser) {
            return response.status(409).jsend.error({ message: "email already taken" })
        }
        const hashedPassword = await bcrypt.hash(password, 12)
        const newUser = await User.create({
            ...request.body,
            password: hashedPassword
        })
        const token = jwt.sign({ id: newUser._id, role: newUser.role }, process.env.JWT_SECRET, { expiresIn: "7d" })
        return response.status(201).jsend.success({
            token,
            user: {
                _id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                avatar: newUser.avatar,
                bio: newUser.bio,
                role: newUser.role
            }
        })
    } catch (error) {
        console.log(error);
        return response.status(500).jsend.error({ message: "internal server error" })
    }
}

async function login(request, response) {
    try {
        const { email, password } = request.body
        const user = await User.findOne({ email })
        if (!user) {
            return response.status(401).jsend.error({ message: "invalid email or password" })
        }
        const isMatch = await bcrypt.compare(password, user.password)
        if (!isMatch) {
            return response.status(401).jsend.error({ message: "invalid email or password" })
        }
        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" })
        return response.status(200).jsend.success({
            token,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                avatar: user.avatar,
                bio: user.bio,
                role: user.role
            }
        })
    } catch (error) {
        console.log(error);
        return response.status(500).jsend.error({ message: "internal server error" })
    }
}

async function profile(request, response) {
    try {
        return response.status(200).jsend.success({ user: request.user })
    } catch (error) {
        console.log(error);
        return response.status(500).jsend.error({ message: "internal server error" })
    }
}

module.exports = { register, login, profile }
