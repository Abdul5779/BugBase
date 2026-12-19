const express = require('express');
const router = express.Router();
const Bug = require('../models/Bug');
const validateObjectId = require('../middleware/validateObjectId');
const { body, validationResult } = require('express-validator');

const PRIORITIES = ['Low', 'Medium', 'High'];
const STATUSES = ['Open', 'In Progress', 'Resolved'];
const UPDATABLE_FIELDS = ['title', 'description', 'priority', 'status'];

// Validation for creating a bug: title and description are required
const validateCreate = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('priority').optional().isIn(PRIORITIES).withMessage('Priority must be Low, Medium, or High'),
  body('status').optional().isIn(STATUSES).withMessage('Status must be Open, In Progress, or Resolved'),
];

// Validation for updating a bug: every field is optional, but must be valid when present
const validateUpdate = [
  body('title').optional().trim().notEmpty().withMessage('Title cannot be empty'),
  body('description').optional().trim().notEmpty().withMessage('Description cannot be empty'),
  body('priority').optional().isIn(PRIORITIES).withMessage('Priority must be Low, Medium, or High'),
  body('status').optional().isIn(STATUSES).withMessage('Status must be Open, In Progress, or Resolved'),
];

// Returns 400 with the validation errors, if any
const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: 'Validation error', errors: errors.array() });
  }
  next();
};

// GET all bugs
router.get('/', async (req, res, next) => {
  try {
    const bugs = await Bug.find().sort({ createdAt: -1 });
    res.json(bugs);
  } catch (err) {
    next(err);
  }
});

// POST new bug
router.post('/', validateCreate, handleValidation, async (req, res, next) => {
  try {
    const bug = new Bug({
      title: req.body.title,
      description: req.body.description,
      priority: req.body.priority,
      status: req.body.status,
    });
    const saved = await bug.save();
    res.status(201).json(saved);
  } catch (err) {
    next(err);
  }
});

// PUT update bug by id
router.put('/:id', validateObjectId, validateUpdate, handleValidation, async (req, res, next) => {
  try {
    const updates = {};
    for (const field of UPDATABLE_FIELDS) {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    }
    const bug = await Bug.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!bug) {
      return res.status(404).json({ message: 'Bug not found' });
    }
    res.json(bug);
  } catch (err) {
    next(err);
  }
});

// DELETE bug by id
router.delete('/:id', validateObjectId, async (req, res, next) => {
  try {
    const bugId = req.params.id;
    const bug = await Bug.findByIdAndDelete(bugId);
    if (!bug) {
      return res.status(404).json({ message: 'Bug not found' });
    }
    res.json({ message: 'Bug deleted', bugId });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
