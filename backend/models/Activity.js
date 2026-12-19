const mongoose = require('mongoose');

// One entry in a bug's history. bugTitle is a snapshot so entries still read well after a delete.
const ActivitySchema = new mongoose.Schema({
  bug: { type: mongoose.Schema.Types.ObjectId, ref: 'Bug', required: true },
  bugTitle: { type: String, required: true },
  actor: { type: String, trim: true, maxlength: 60, default: 'Anonymous' },
  type: { type: String, enum: ['created', 'updated', 'commented', 'deleted'], required: true },
  changes: {
    type: [{
      _id: false,
      field: String,
      from: mongoose.Schema.Types.Mixed,
      to: mongoose.Schema.Types.Mixed,
    }],
    default: undefined,
  },
  sample: { type: Boolean, select: false },
}, { timestamps: { createdAt: true, updatedAt: false } });

ActivitySchema.index({ bug: 1, createdAt: -1 });
ActivitySchema.index({ createdAt: -1 });

ActivitySchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.sample;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Activity', ActivitySchema);
