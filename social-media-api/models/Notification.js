const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
    recipient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users',
        required: true
    },
    sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users',
        required: true
    },
    type: { enum: ['like', 'comment'], type: String, required: true },
    post: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'posts'
    },
    comment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'comments'
    },
    isRead: { type: Boolean, default: false }
}, { timestamps: true })

const Notification = mongoose.model('notifications', notificationSchema)

module.exports = Notification
