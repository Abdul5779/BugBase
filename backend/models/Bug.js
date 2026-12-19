const mongoose = require('mongoose');

const LIMITS = {
  title: 100,
  description: 1000,
  assignee: 60,
  component: 50,
  tags: 10,
  tag: 30,
  stepsToReproduce: 2000,
  environment: 200,
};

const BugSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a title'],
    trim: true,
    maxlength: [LIMITS.title, `Title cannot be more than ${LIMITS.title} characters`],
  },
  description: {
    type: String,
    required: [true, 'Please add a description'],
    trim: true,
    maxlength: [LIMITS.description, `Description cannot be more than ${LIMITS.description} characters`],
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    default: 'Medium',
  },
  status: {
    type: String,
    enum: ['Open', 'In Progress', 'Resolved'],
    default: 'Open',
  },

  // Optional details (older bugs simply don't have them)
  assignee: {
    type: String,
    trim: true,
    maxlength: [LIMITS.assignee, `Assignee cannot be more than ${LIMITS.assignee} characters`],
  },
  component: {
    type: String,
    trim: true,
    maxlength: [LIMITS.component, `Component cannot be more than ${LIMITS.component} characters`],
  },
  tags: {
    type: [{ type: String, trim: true, maxlength: [LIMITS.tag, `Tags cannot be more than ${LIMITS.tag} characters`] }],
    default: undefined,
    validate: {
      validator: (v) => !v || v.length <= LIMITS.tags,
      message: `A bug can have at most ${LIMITS.tags} tags`,
    },
  },
  stepsToReproduce: {
    type: String,
    trim: true,
    maxlength: [LIMITS.stepsToReproduce, `Steps to reproduce cannot be more than ${LIMITS.stepsToReproduce} characters`],
  },
  environment: {
    type: String,
    trim: true,
    maxlength: [LIMITS.environment, `Environment cannot be more than ${LIMITS.environment} characters`],
  },

  // Maintained by the comment routes so the list can show counts without extra queries
  commentCount: { type: Number, default: 0, min: 0 },

  // Marks example data created by scripts/seed.js; never sent to clients
  sample: { type: Boolean, select: false },
}, {
  timestamps: true, // createdAt and updatedAt
});

BugSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.sample;
    delete ret.__v;
    return ret;
  },
});

const Bug = mongoose.model('Bug', BugSchema);
Bug.LIMITS = LIMITS;

module.exports = Bug;
