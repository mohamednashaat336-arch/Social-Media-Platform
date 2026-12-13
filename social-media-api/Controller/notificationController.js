const pagination = require('../utils/pagination')
const mongoose = require('mongoose')
const Notification = require('../models/Notification')

async function find(request, response) {
    try {
        const { limit, page, skip } = pagination(request.query)

        const notifications = await Notification.find({ recipient: request.user._id })
            .populate("sender", "name avatar")
            .populate("post", "content image")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)

        const total = await Notification.countDocuments({ recipient: request.user._id })

        return response.status(200).jsend.success({ notifications, skip, limit, page, total })
    } catch (error) {
        console.log(error);
        return response.status(500).jsend.error({ message: "internal server error" })
    }
}

async function unreadCount(request, response) {
    try {
        const count = await Notification.countDocuments({ recipient: request.user._id, isRead: false })
        return response.status(200).jsend.success({ count })
    } catch (error) {
        console.log(error);
        return response.status(500).jsend.error({ message: "internal server error" })
    }
}

async function markAsRead(request, response) {
    try {
        if (!mongoose.isValidObjectId(request.params.id)) {
            return response.status(400).jsend.error({ message: "invalid notification id" })
        }
        const notification = await Notification.findOneAndUpdate(
            { _id: request.params.id, recipient: request.user._id },
            { isRead: true },
            { returnDocument: 'after' }
        )
        if (!notification) {
            return response.status(404).jsend.error({ message: "notification not found" })
        }
        return response.status(200).jsend.success({ message: "notification marked as read", notification })
    } catch (error) {
        console.log(error);
        return response.status(500).jsend.error({ message: "internal server error" })
    }
}

async function markAllAsRead(request, response) {
    try {
        const result = await Notification.updateMany(
            { recipient: request.user._id, isRead: false },
            { isRead: true }
        )
        return response.status(200).jsend.success({ message: "all notifications marked as read", modified: result.modifiedCount })
    } catch (error) {
        console.log(error);
        return response.status(500).jsend.error({ message: "internal server error" })
    }
}

async function remove(request, response) {
    try {
        if (!mongoose.isValidObjectId(request.params.id)) {
            return response.status(400).jsend.error({ message: "invalid notification id" })
        }
        const notification = await Notification.findOneAndDelete({
            _id: request.params.id,
            recipient: request.user._id
        })
        if (!notification) {
            return response.status(404).jsend.error({ message: "notification not found" })
        }
        return response.status(200).jsend.success({ message: "notification deleted" })
    } catch (error) {
        console.log(error);
        return response.status(500).jsend.error({ message: "internal server error" })
    }
}

module.exports = { find, unreadCount, markAsRead, markAllAsRead, remove }
