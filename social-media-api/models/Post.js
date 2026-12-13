const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
    content: { type: String, required: true, minlength: 1, maxlength: 2000 },
    image: { type: String, default: "" },
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users',
        required: true
    },
    likes: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users'
    }],
    commentsCount: { type: Number, default: 0 }
}, { timestamps: true })

const Post = mongoose.model('posts', postSchema)

module.exports = Post
