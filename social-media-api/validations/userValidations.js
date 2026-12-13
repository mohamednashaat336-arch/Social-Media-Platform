const joi = require('joi');

const updateProfileSchema = joi.object({
    name: joi.string().min(3).max(50),
    bio: joi.string().max(200).allow('')
})

module.exports = { updateProfileSchema }
