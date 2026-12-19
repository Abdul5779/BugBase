const express = require('express');
const router = express.Router();
const Bug = require('../models/Bug');
const Comment = require('../models/Comment');
const validateObjectId = require('../middleware/validateObjectId');
const { actorFrom, diffChanges, logActivity } = require('../utils/activity');
const { body, validationResult } = require('express-validator');

const { LIMITS } = Bug;
const PRIORITIES = ['Low', 'Medium', 'High'];
const STATUSES = ['Open', 'In Progress', 'Resolved'];
const TEXT_FIELDS = ['assignee', 'component', 'stepsToReproduce', 'environment'];
const UPDATABLE_FIELDS = ['title', 'description', 'priority', 'status', ...TEXT_FIELDS, 'tags'];

// Optional details shared by create and update. Empty strings are allowed (they clear the field).
const optionalDetails = [
  body('assignee').optional({ values: 'null' }).isString().withMessage('Assignee must be text').bail()
    .trim().isLength({ max: LIMITS.assignee }).withMessage(`Assignee cannot exceed ${LIMITS.assignee} characters`),
  body('component').optional({ values: 'null' }).isString().withMessage('Component must be text').bail()
    .trim().isLength({ max: LIMITS.component }).withMessage(`Component cannot exceed ${LIMITS.component} characters`),
  body('stepsToReproduce').optional({ values: 'null' }).isString().withMessage('Steps to reproduce must be text').bail()
    .trim().isLength({ max: LIMITS.stepsToReproduce })
    .withMessage(`Steps to reproduce cannot exceed ${LIMITS.stepsToReproduce} characters`),
  body('environment').optional({ values: 'null' }).isString().withMessage('Environment must be text').bail()
    .trim().isLength({ max: LIMITS.environment }).withMessage(`Environment cannot exceed ${LIMITS.environment} characters`),
  body('tags').optional({ values: 'null' }).isArray({ max: LIMITS.tags })
    .withMessage(`Tags must be a list of at most ${LIMITS.tags} items`),
  body('tags.*').isString().withMessage('Each tag must be text').bail()
    .trim().notEmpty().withMessage('Tags cannot be empty')
    .isLength({ max: LIMITS.tag }).withMessage(`Each tag cannot exceed ${LIMITS.tag} characters`),
];

// Creating a bug: title and description are required
const validateCreate = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('priority').optional().isIn(PRIORITIES).withMessage('Priority must be Low, Medium, or High'),
  body('status').optional().isIn(STATUSES).withMessage('Status must be Open, In Progress, or Resolved'),
  ...optionalDetails,
];

// Updating a bug: every field is optional, but must be valid when present
const validateUpdate = [
  body('title').optional().trim().notEmpty().withMessage('Title cannot be empty'),
  body('description').optional().trim().notEmpty().withMessage('Description cannot be empty'),
  body('priority').optional().isIn(PRIORITIES).withMessage('Priority must be Low, Medium, or High'),
  body('status').optional().isIn(STATUSES).withMessage('Status must be Open, In Progress, or Resolved'),
  ...optionalDetails,
];

// Returns 400 with the validation errors, if any
const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: 'Validation error', errors: errors.array() });
  }
  next();
};

// Picks the allowed fields from the request body. Empty text and empty tag lists become null (= clear).
function pickFields(source) {
  const out = {};
  for (const field of UPDATABLE_FIELDS) {
    if (source[field] === undefined) continue;
    let value = source[field];
    if (TEXT_FIELDS.includes(field) && (value === null || value === '')) value = null;
    if (field === 'tags') {
      value = Array.isArray(value) ? [...new Set(value)] : null;
      if (value && value.length === 0) value = null;
    }
    out[field] = value;
  }
  return out;
}

// GET all bugs
router.get('/', async (req, res, next) => {
  try {
    const bugs = await Bug.find().sort({ createdAt: -1 });
    res.json(bugs);
  } catch (err) {
    next(err);
  }
});

// GET one bug
router.get('/:id', validateObjectId, async (req, res, next) => {
  try {
    const bug = await Bug.findById(req.params.id);
    if (!bug) return res.status(404).json({ message: 'Bug not found' });
    res.json(bug);
  } catch (err) {
    next(err);
  }
});

// POST new bug
router.post('/', validateCreate, handleValidation, async (req, res, next) => {
  try {
    const fields = pickFields(req.body);
    // Don't store nulls on a new document
    for (const key of Object.keys(fields)) if (fields[key] === null) delete fields[key];
    const saved = await new Bug(fields).save();
    await logActivity({ bug: saved, type: 'created', actor: actorFrom(req) });
    res.status(201).json(saved);
  } catch (err) {
    next(err);
  }
});

// PUT update bug by id
router.put('/:id', validateObjectId, validateUpdate, handleValidation, async (req, res, next) => {
  try {
    const bug = await Bug.findById(req.params.id);
    if (!bug) {
      return res.status(404).json({ message: 'Bug not found' });
    }
    const before = bug.toObject();
    const fields = pickFields(req.body);
    for (const [key, value] of Object.entries(fields)) {
      bug.set(key, value === null ? undefined : value);
    }
    const saved = await bug.save();
    const changes = diffChanges(before, saved.toObject());
    if (changes.length > 0) {
      await logActivity({ bug: saved, type: 'updated', actor: actorFrom(req), changes });
    }
    res.json(saved);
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
    // Comments go with the bug; history is kept (it carries a title snapshot)
    await Comment.deleteMany({ bug: bug._id });
    await logActivity({ bug, type: 'deleted', actor: actorFrom(req) });
    res.json({ message: 'Bug deleted', bugId });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
module.exports.pickFields = pickFields;
