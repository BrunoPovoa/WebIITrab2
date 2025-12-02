

const logger = (req, res, next) => {
    const payload = { ...req.body };
    if (payload.password) payload.password = "*****";

    res.on('finish', () => {
        const logData = {
            timestamp: new Date().toISOString(),
            ip: req.ip,
            method: req.method,
            url: req.originalUrl,
            status: res.statusCode,
            payload: payload
        };
        console.log("LOG:", JSON.stringify(logData));
    });

    next();
};

export default logger;