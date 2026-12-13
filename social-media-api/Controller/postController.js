const pagination = require('../utils/pagination')
const literalSearch = require('../utils/literalSearch')
const mongoose = require('mongoose')
const fs = require('fs')
const path = require('path')
const Post = require('../models/Post')
const Comment = require('../models/Comment')
const Notification = require('../models/Notification')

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
            query.content = { $regex: search, $options: "i" }
        }
        if (request.query.author) {
            if (!mongoose.isValidObjectId(request.query.author)) {
                return response.status(400).jsend.error({ message: "invalid author id" })
            }
            query.author = request.query.author
        }

        const { limit, page, skip } = pagination(request.query)

        const posts = await Post.find(query)
            .populate("author", "name avatar")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)

        const total = await Post.countDocuments(query)

        return response.status(200).jsend.success({ posts, skip, limit, page, total })
    } catch (error) {
        console.log(error);
        return response.status(500).jsend.error({ message: "internal server error" })
    }
}

async function findById(request, response) {
    try {
        if (!mongoose.isValidObjectId(request.params.id)) {
            return response.status(400).jsend.error({ message: "invalid post id" })
        }
        const post = await Post.findById(request.params.id).populate("author", "name avatar bio")
        if (!post) {
            return response.status(404).jsend.error({ message: "post not found" })
        }
        return response.status(200).jsend.success({ post })
    } catch (error) {
        console.log(error);
        return response.status(500).jsend.error({ message: "internal server error" })
    }
}

async function create(request, response) {
    try {
        const image = request.file ? request.file.path : ""
        const post = await Post.create({
            content: request.body.content,
            image,
            author: request.user._id
        })
        const populated = await post.populate("author", "name avatar")
        return response.status(201).jsend.success({ message: "post created", post: populated })
    } catch (error) {
        console.log(error);
        return response.status(500).jsend.error({ message: "internal server error" })
    }
}

async function update(request, response) {
    try {
        if (!mongoose.isValidObjectId(request.params.id)) {
            return response.status(400).jsend.error({ message: "invalid post id" })
        }
        const post = await Post.findById(request.params.id)
        if (!post) {
            return response.status(404).jsend.error({ message: "post not found" })
        }
        if (post.author.toString() !== request.user._id.toString() && request.user.role !== "admin") {
            return response.status(403).jsend.error({ message: "you are not allowed to edit this post" })
        }
        post.content = request.body.content
        await post.save()
        return response.status(200).jsend.success({ message: "post updated", post })
    } catch (error) {
        console.log(error);
        return response.status(500).jsend.error({ message: "internal server error" })
    }
}

async function remove(request, response) {
    try {
        if (!mongoose.isValidObjectId(request.params.id)) {
            return response.status(400).jsend.error({ message: "invalid post id" })
        }
        const post = await Post.findById(request.params.id)
        if (!post) {
            return response.status(404).jsend.error({ message: "post not found" })
        }
        if (post.author.toString() !== request.user._id.toString() && request.user.role !== "admin") {
            return response.status(403).jsend.error({ message: "you are not allowed to delete this post" })
        }
        await Comment.deleteMany({ post: post._id })
        await Notification.deleteMany({ post: post._id })
        removeFile(post.image)
        await post.deleteOne()
        return response.status(200).jsend.success({ message: "post deleted" })
    } catch (error) {
        console.log(error);
        return response.status(500).jsend.error({ message: "internal server error" })
    }
}

async function toggleLike(request, response) {
    try {
        if (!mongoose.isValidObjectId(request.params.id)) {
            return response.status(400).jsend.error({ message: "invalid post id" })
        }
        const post = await Post.findById(request.params.id)
        if (!post) {
            return response.status(404).jsend.error({ message: "post not found" })
        }
        const userId = request.user._id.toString()
        const index = post.likes.findIndex(id => id.toString() === userId)
        let liked
        if (index === -1) {
            post.likes.push(request.user._id)
            liked = true
        } else {
            post.likes.splice(index, 1)
            liked = false
        }
        await post.save()
        if (liked && post.author.toString() !== userId) {
            const existing = await Notification.findOne({
                recipient: post.author,
                sender: request.user._id,
                type: "like",
                post: post._id
            })
            if (!existing) {
                await Notification.create({
                    recipient: post.author,
                    sender: request.user._id,
                    type: "like",
                    post: post._id
                })
            } else if (existing.isRead) {
                existing.isRead = false
                await existing.save()
            }
        }
        return response.status(200).jsend.success({ liked, likesCount: post.likes.length })
    } catch (error) {
        console.log(error);
        return response.status(500).jsend.error({ message: "internal server error" })
    }
}

module.exports = { find, findById, create, update, remove, toggleLike }
