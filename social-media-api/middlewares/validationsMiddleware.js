const { unlink } = require('node:fs/promises');

function validationMiddleware(schema) {
    return async function (request, response, next) {
        const { error, value } = schema.validate(request.body || {}, { abortEarly: false });
        if (error) {
            if (request.file) {
                try { await unlink(request.file.path); }
                catch (cleanupError) {
                    if (cleanupError.code !== 'ENOENT') return next(cleanupError);
                }
            }
            return response.status(400).jsend.error({ message: error.message });
        }
        request.body = value;
        next();
    };
}

module.exports = validationMiddleware;
