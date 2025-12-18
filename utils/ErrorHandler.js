

const errorHandler = (err, req, res, next) => {
    // Defaults
    err.statusCode = err.statusCode || 500;
    err.status = err.status || 'error';

    return res.status(err.statusCode).json({
        statusCode: err.statusCode,
        status: err.status,
        message: err.message,
        stack: err.stack,
    });

};

export default errorHandler;
