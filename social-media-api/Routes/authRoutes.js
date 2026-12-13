const { rateLimit } = require('express-rate-limit');
const router = require('express').Router();
const authController = require('../Controller/authController');
const authMiddleware = require('../middlewares/authMiddleware');
const validationMiddleware = require('../middlewares/validationsMiddleware');
const { registerSchema, loginSchema } = require('../validations/authValidations');

function authRateLimit() {
    return rateLimit({
        windowMs: 15 * 60 * 1000,
        limit: 20,
        standardHeaders: 'draft-8',
        legacyHeaders: false,
        handler(request, response) {
            return response.status(429).jsend.error({ message: 'Too many attempts. Try again later.' });
        }
    });
}

router.post('/register', authRateLimit(), validationMiddleware(registerSchema), authController.register)

router.post('/login', authRateLimit(), validationMiddleware(loginSchema), authController.login)

router.get('/profile', authMiddleware, authController.profile)

module.exports = router
