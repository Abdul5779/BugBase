module.exports = (err, req, res, next) => {
  console.error(err.stack);

  // Mongoose: malformed ObjectId or other bad cast
  if (err.name === 'CastError') {
    return res.status(400).json({ message: `Invalid value for ${err.path}` });
  }

  // Mongoose: schema validation failed (e.g. enum, maxlength)
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => ({ path: e.path, msg: e.message }));
    return res.status(400).json({ message: 'Validation error', errors });
  }

  const status = err.status || 500;
  res.status(status).json({
    message: err.message || 'Internal Server Error',
  });
};
