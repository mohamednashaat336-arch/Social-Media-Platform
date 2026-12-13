const joi = require('joi');

const createCommentSchema = joi.object({
    content: joi.string().min(1).max(500).required()
})

module.exports = { createCommentSchema }
