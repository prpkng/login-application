import type { Request, Response } from "express"
import { User } from "./index.js"
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';



const loginWorkflow = async (req: Request, res: Response) => {
    const body: {
        username: string | null
        email: string | null
        password: string
    } = req.body

    console.log(`Received log in request!`)

    const isEmail = body.username == null;

    const query = isEmail ?
        { email: body.email } :
        { username: body.username }

    const user = await User.findOne(query)
    if (user == null)
        return res.status(401).send(isEmail ? 'error-email-not-found' : 'error-username-not-found')


    const passwordsMatch = await bcrypt.compare(body.password, user.password!)
    if (!passwordsMatch)
        return res.status(401).send('wrong-password')


    console.log(`User passwords match! '${isEmail ? user.email : user.username}'`)

    const authToken: IUserAuthToken = { id: user._id.toHexString() }
    const token = jwt.sign(authToken, process.env.JWT_SECRET as string, {
        expiresIn: '24h',
    })

    res.cookie('session', token, {
        httpOnly: true,
        secure: true,
        sameSite: 'none',
        partitioned: true,
        maxAge: 60 * 60 * 24 * 1000,
    })

    res.send({
        success: true,
    })
}


export default loginWorkflow
