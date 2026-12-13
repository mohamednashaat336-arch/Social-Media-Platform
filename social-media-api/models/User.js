const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: { type: String, required: true, minlength: 3, maxlength: 50 },
    email: { type: String, unique: true, required: true, lowercase: true },
    password: { type: String, required: true, minlength: 6 },
    avatar: { type: String, default: "" },
    bio: { type: String, default: "", maxlength: 200 },
    role: { enum: ['user', 'admin'], type: String, default: 'user' }
}, { timestamps: true })

const User = mongoose.model("users", userSchema)

module.exports = User
