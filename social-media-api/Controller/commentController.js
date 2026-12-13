const pagination = require('../utils/pagination')
const mongoose = require('mongoose')
const Post = require('../models/Post')
const Comment = require('../models/Comment')
const Notification = require('../models/Notification')

async function find(request, response) {
    try {
        if (!mongoose.isValidObjectId(request.params.postId)) {
            return response.status(400).jsend.error({ message: "invalid post id" })
        }
        const { limit, page, skip } = pagination(request.query)

        const comments = await Comment.find({ post: request.params.postId })
            .populate("author", "name avatar")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)

        const total = await Comment.countDocuments({ post: request.params.postId })

        return response.status(200).jsend.success({ comments, skip, limit, page, total })
    } catch (error) {
        console.log(error);
        return response.status(500).jsend.error({ message: "internal server error" })
    }
}

async function create(request, response) {
    try {
        if (!mongoose.isValidObjectId(request.params.postId)) {
            return response.status(400).jsend.error({ message: "invalid post id" })
        }
        const post = await Post.findById(request.params.postId)
        if (!post) {
            return response.status(404).jsend.error({ message: "post not found" })
        }
        const comment = await Comment.create({
            content: request.body.content,
            post: post._id,
            author: request.user._id
        })
        post.commentsCount = post.commentsCount + 1
        await post.save()

        if (post.author.toString() !== request.user._id.toString()) {
            await Notification.create({
                recipient: post.author,
                sender: request.user._id,
                type: "comment",
                post: post._id,
                comment: comment._id
            })
        }

        const populated = await comment.populate("author", "name avatar")
        return response.status(201).jsend.success({ message: "comment created", comment: populated })
    } catch (error) {
        console.log(error);
        return response.status(500).jsend.error({ message: "internal server error" })
    }
}

async function remove(request, response) {
    try {
        if (!mongoose.isValidObjectId(request.params.id)) {
            return response.status(400).jsend.error({ message: "invalid comment id" })
        }
        const comment = await Comment.findById(request.params.id)
        if (!comment) {
            return response.status(404).jsend.error({ message: "comment not found" })
        }
        const post = await Post.findById(comment.post)
        const isCommentOwner = comment.author.toString() === request.user._id.toString()
        const isPostOwner = post && post.author.toString() === request.user._id.toString()
        if (!isCommentOwner && !isPostOwner && request.user.role !== "admin") {
            return response.status(403).jsend.error({ message: "you are not allowed to delete this comment" })
        }
        await Notification.deleteMany({ comment: comment._id })
        await comment.deleteOne()
        if (post) {
            post.commentsCount = Math.max(0, post.commentsCount - 1)
            await post.save()
        }
        return response.status(200).jsend.success({ message: "comment deleted" })
    } catch (error) {
        console.log(error);
        return response.status(500).jsend.error({ message: "internal server error" })
    }
}

module.exports = { find, create, remove }
