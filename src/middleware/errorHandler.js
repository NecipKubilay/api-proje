
const errorHandler = (err, req, res, next) => {

    if (res.headersSent) {
        return next(err);
    }

    const statusCode = err.statusCode || err.status || 500;

    console.error(`[ERROR] ${req.method} ${req.originalUrl}`);
    console.error(err.stack || err.message);

    const message = statusCode >= 500
        ? "Sunucu tarafında beklenmeyen bir hata oluştu."
        : err.message;

    res.status(statusCode).json({
        success: false,
        message: message
    });
};

module.exports = errorHandler;
