const { StatusCodes } = require('http-status-codes');

const errorHandlerMiddleware = (err, req, res, next) => {
  let customError = {
    // set default
    statusCode: err.statusCode || StatusCodes.INTERNAL_SERVER_ERROR,
    msg: err.message || 'Something went wrong, please try again later',
  };

  // Handle Mongoose validation errors
  if (err.name === 'ValidationError') {
    customError.msg = Object.values(err.errors)
      .map((item) => item.message)
      .join(', ');
    customError.statusCode = StatusCodes.BAD_REQUEST;
  }

  // Handle Mongoose duplicate key errors
  if (err.code && err.code === 11000) {
    customError.msg = `An account with this ${Object.keys(err.keyValue)} already exists`;
    customError.statusCode = StatusCodes.BAD_REQUEST;
  }

  // Handle Mongoose cast errors (invalid _id)
  if (err.name === 'CastError') {
    customError.msg = `No item found with id: ${err.value}`;
    customError.statusCode = StatusCodes.NOT_FOUND;
  }

  // If in development mode, include stack trace
  if (process.env.NODE_ENV === 'development') {
    customError.stack = err.stack;
  }

  if (customError.statusCode >= 500 && !err.statusCode) {
    console.error(`${req.method} ${req.path} failed:`, err.name);
    customError.msg = 'Something went wrong, please try again later';
  }

  return res.status(customError.statusCode).json(customError);
};

module.exports = errorHandlerMiddleware;