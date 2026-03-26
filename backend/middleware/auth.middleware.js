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

        const isBlacklisted = await redisClient.get(token);
        if (isBlacklisted) {
            res.clearCookie('token');
            return res.status(401).send({ errors: 'Unauthorized User' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        console.log(error);
        res.status(401).send({ errors: 'Please authenticate' });
    }
}
