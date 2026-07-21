class ApiError extends Error {
  constructor(statusCode, message, errorCode = null) {
    super(message);
    this.statusCode = statusCode;
    this.message = message;
    this.errorCode = errorCode || null;
    this.success = false;
    Error.captureStackTrace(this, this.constructor);
  }

  toJSON() {
    return {
      success: false,
      message: this.message,
      ...(this.errorCode ? { error: this.errorCode } : {}),
    };
  }
}

module.exports = ApiError;
