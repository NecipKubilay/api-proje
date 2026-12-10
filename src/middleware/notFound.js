
const notFound = (req, res, next) => {

    const error = new Error(
        `Endpoint bulunamadı: ${req.method} ${req.originalUrl}`
    );

    error.statusCode = 404;

    next(error);
};

module.exports = notFound;
