const express = require('express');
const Activity = require('../models/Activity');
const validateObjectId = require('../middleware/validateObjectId');

const MAX_LIMIT = 50;

function parseLimit(value, fallback) {
  const n = Number.parseInt(value, 10);
  if (!Number.isFinite(n) || n < 1) return fallback;
  return Math.min(n, MAX_LIMIT);
}

// GET /api/activity?limit=10: recent events across all bugs, newest first
const recentRouter = express.Router();
recentRouter.get('/', async (req, res, next) => {
  try {
    const items = await Activity.find()
      .sort({ createdAt: -1 })
      .limit(parseLimit(req.query.limit, 10));
    res.json(items);
  } catch (err) {
    next(err);
  }
});

// GET /api/bugs/:id/activity: one bug's history, newest first
const bugRouter = express.Router({ mergeParams: true });
bugRouter.get('/', validateObjectId, async (req, res, next) => {
  try {
    const items = await Activity.find({ bug: req.params.id })
      .sort({ createdAt: -1 })
      .limit(parseLimit(req.query.limit, MAX_LIMIT));
    res.json(items);
  } catch (err) {
    next(err);
  }
});

module.exports = { recentRouter, bugRouter };
