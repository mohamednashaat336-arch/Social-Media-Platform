const router = require('express').Router();
const commentController = require('../Controller/commentController');
const authMiddleware = require('../middlewares/authMiddleware');
const validationMiddleware = require('../middlewares/validationsMiddleware');
const { createCommentSchema } = require('../validations/commentValidations');

router.get('/post/:postId', authMiddleware, commentController.find)

router.post('/post/:postId', authMiddleware, validationMiddleware(createCommentSchema), commentController.create)

router.delete('/:id', authMiddleware, commentController.remove)

module.exports = router
