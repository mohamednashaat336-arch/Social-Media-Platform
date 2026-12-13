const router = require('express').Router();
const postController = require('../Controller/postController');
const authMiddleware = require('../middlewares/authMiddleware');
const validationMiddleware = require('../middlewares/validationsMiddleware');
const uploader = require('../utils/upload');
const { createPostSchema, updatePostSchema } = require('../validations/postValidations');

router.get('/', authMiddleware, postController.find)

router.get('/:id', authMiddleware, postController.findById)

router.post('/', authMiddleware, uploader.single('image'), uploader.verifyImage, validationMiddleware(createPostSchema), postController.create)

router.put('/:id', authMiddleware, validationMiddleware(updatePostSchema), postController.update)

router.put('/:id/like', authMiddleware, postController.toggleLike)

router.delete('/:id', authMiddleware, postController.remove)

module.exports = router
