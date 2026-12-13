const router = require('express').Router();
const userController = require('../Controller/userController');
const authMiddleware = require('../middlewares/authMiddleware');
const validationMiddleware = require('../middlewares/validationsMiddleware');
const uploader = require('../utils/upload');
const { updateProfileSchema } = require('../validations/userValidations');

router.get('/', authMiddleware, userController.find)

router.put('/profile', authMiddleware, uploader.single('avatar'), uploader.verifyImage, validationMiddleware(updateProfileSchema), userController.updateProfile)

router.get('/:id', authMiddleware, userController.findById)

router.get('/:id/posts', authMiddleware, userController.findPosts)

module.exports = router
