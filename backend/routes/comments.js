const express = require('express');
const { body, validationResult } = require('express-validator');
const Bug = require('../models/Bug');
const Comment = require('../models/Comment');
const validateObjectId = require('../middleware/validateObjectId');
const { actorFrom, logActivity } = require('../utils/activity');

// Mounted at /api/bugs/:id/comments
const router = express.Router({ mergeParams: true });

router.use(validateObjectId);

const validateComment = [
  body('body').isString().withMessage('Comment must be text').bail()
    .trim().notEmpty().withMessage('Comment cannot be empty')
    .isLength({ max: 2000 }).withMessage('Comment cannot exceed 2000 characters'),
  body('author').optional({ values: 'falsy' }).isString().withMessage('Author must be text').bail()
    .trim().isLength({ max: 60 }).withMessage('Author cannot exceed 60 characters'),
];

// GET comments for a bug, oldest first
router.get('/', async (req, res, next) => {
  try {
    const exists = await Bug.exists({ _id: req.params.id });
    if (!exists) return res.status(404).json({ message: 'Bug not found' });
    const comments = await Comment.find({ bug: req.params.id }).sort({ createdAt: 1 });
    res.json(comments);
  } catch (err) {
    next(err);
  }
});

// POST a comment
router.post('/', validateComment, async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: 'Validation error', errors: errors.array() });
  }
  try {
    const bug = await Bug.findById(req.params.id);
    if (!bug) return res.status(404).json({ message: 'Bug not found' });

    const author = req.body.author || actorFrom(req);
    const comment = await Comment.create({ bug: bug._id, author, body: req.body.body });
    // Atomic increment; the updated bug is returned so the client can refresh its row
    const updatedBug = await Bug.findByIdAndUpdate(
      bug._id,
      { $inc: { commentCount: 1 } },
      { returnDocument: 'after', timestamps: false },
    );
    await logActivity({ bug, type: 'commented', actor: author });

    res.status(201).json({ comment, bug: updatedBug });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
