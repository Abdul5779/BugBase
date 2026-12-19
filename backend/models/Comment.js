const mongoose = require('mongoose');

const CommentSchema = new mongoose.Schema({
  bug: { type: mongoose.Schema.Types.ObjectId, ref: 'Bug', required: true, index: true },
  author: { type: String, trim: true, maxlength: 60, default: 'Anonymous' },
  body: {
    type: String,
    required: [true, 'Comment cannot be empty'],
    trim: true,
    maxlength: [2000, 'Comment cannot be more than 2000 characters'],
  },
  sample: { type: Boolean, select: false },
}, { timestamps: true });

CommentSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.sample;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Comment', CommentSchema);
