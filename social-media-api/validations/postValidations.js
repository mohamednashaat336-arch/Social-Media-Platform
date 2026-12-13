const joi = require('joi');

const createPostSchema = joi.object({
    content: joi.string().min(1).max(2000).required()
})

const updatePostSchema = joi.object({
    content: joi.string().min(1).max(2000).required()
})

module.exports = { createPostSchema, updatePostSchema }
