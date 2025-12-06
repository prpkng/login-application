import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User } from './index.js';

export default async function authMiddleware(req: Request, res: Response, next: NextFunction) {
    const token = req.cookies.session

    if (!token) return res.status(401).send('not-authenticated')

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET!)

        console.log(`Decoded payload: ${decoded}`)
        console.log(`> JSON: ${JSON.stringify(decoded)}`)

        const userId = decoded as IUserAuthToken;

        const user = await User.findOne({ _id: userId.id })
        if (user == null)
            return res.status(401).send('user-not-found')

        req.user = {
            id: userId.id,
            username: user.username!,
            email: user.email!
        }

        next()
    } catch {
        res.status(401).send("invalid-token")
    }

}
