const pagination = require('../utils/pagination')
const literalSearch = require('../utils/literalSearch')
const publicUserFields = '_id name avatar bio role createdAt'
const mongoose = require('mongoose')
const fs = require('fs')
const path = require('path')
const User = require('../models/User')
const Post = require('../models/Post')

function removeFile(filePath) {
    if (!filePath) return
    const fullPath = path.join(process.cwd(), filePath)
    if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath)
    }
}

async function find(request, response) {
    try {
        const query = {}
        const search = literalSearch(request.query.q)
        if (search) {
            query.name = { $regex: search, $options: "i" }
        }
        const { limit, page, skip } = pagination(request.query)

        const users = await User.find(query)
            .select(publicUserFields)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)

        const total = await User.countDocuments(query)

        return response.status(200).jsend.success({ users, skip, limit, page, total })
    } catch (error) {
        console.log(error);
        return response.status(500).jsend.error({ message: "internal server error" })
    }
}

async function findById(request, response) {
    try {
        if (!mongoose.isValidObjectId(request.params.id)) {
            return response.status(400).jsend.error({ message: "invalid user id" })
        }
        const user = await User.findById(request.params.id).select(publicUserFields)
        if (!user) {
            return response.status(404).jsend.error({ message: "user not found" })
        }
        const postsCount = await Post.countDocuments({ author: user._id })
        return response.status(200).jsend.success({ user, postsCount })
    } catch (error) {
        console.log(error);
        return response.status(500).jsend.error({ message: "internal server error" })
    }
}

async function updateProfile(request, response) {
    try {
        const user = await User.findById(request.user._id)
        if (!user) {
            return response.status(404).jsend.error({ message: "user not found" })
        }
        if (request.body.name) {
            user.name = request.body.name
        }
        if (request.body.bio !== undefined) {
            user.bio = request.body.bio
        }
        if (request.file) {
            removeFile(user.avatar)
            user.avatar = request.file.path
        }
        await user.save()
        const safeUser = await User.findById(user._id).select("-password")
        return response.status(200).jsend.success({ message: "profile updated", user: safeUser })
    } catch (error) {
        console.log(error);
        return response.status(500).jsend.error({ message: "internal server error" })
    }
}

async function findPosts(request, response) {
    try {
        if (!mongoose.isValidObjectId(request.params.id)) {
            return response.status(400).jsend.error({ message: "invalid user id" })
        }
        const { limit, page, skip } = pagination(request.query)

        const posts = await Post.find({ author: request.params.id })
            .populate("author", "name avatar")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)

        const total = await Post.countDocuments({ author: request.params.id })

        return response.status(200).jsend.success({ posts, skip, limit, page, total })
    } catch (error) {
        console.log(error);
        return response.status(500).jsend.error({ message: "internal server error" })
    }
}

module.exports = { find, findById, updateProfile, findPosts }
