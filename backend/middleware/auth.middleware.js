import jwt from 'jsonwebtoken';
import redisClient from '../services/redis.service.js';

const extractToken = (req) => {
    const authHeader = req.headers.authorization;

    if (req.cookies?.token) {
        return req.cookies.token;
    }

    if (authHeader?.startsWith('Bearer ')) {
        return authHeader.split(' ')[1];
    }

    return null;
};

export const authUser = async (req, res, next) => {
    try {
        const token = extractToken(req);

        if (!token) {
            return res.status(401).send({ errors: 'Unauthorized User'});
        }

        let isBlacklisted = false;

        try {
            isBlacklisted = await redisClient.get(token);
        } catch (redisError) {
            console.log("Redis auth blacklist skipped:", redisError.message);
        }

        if (isBlacklisted) {
            res.clearCookie('token');
            return res.status(401).send({ errors: 'Unauthorized User' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        req.userId = decoded.userId;
        next();
    } catch (error) {
        console.log(error);
        res.status(401).send({ errors: 'Please authenticate' });
    }
}
