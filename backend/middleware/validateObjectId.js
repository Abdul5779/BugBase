const mongoose = require('mongoose');

// Rejects a malformed :id before it reaches the database.
module.exports = (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid bug ID' });
  }
  next();
};
