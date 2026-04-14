const success = (res, statusCode, data, extra = {}) => {
  return res.status(statusCode).json({
    data,
    ...extra,
  });
};

const error = (res, statusCode, code, message, extra = {}) => {
  return res.status(statusCode).json({
    error: {
      code,
      message,
      ...extra,
    },
  });
};

module.exports = {
  success,
  error,
};
