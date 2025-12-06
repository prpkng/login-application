import type { Request, Response } from "express"
import { User } from "./index.js"
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';



const registrationWorkflow = async (req: Request, res: Response) => {
    const body: {
        username: string
        email: string
        password: string
    } = req.body

    console.log(`Received register request!`)

    const usersCount = await User.countDocuments({ username: body.username })
    if (usersCount > 0) return res.status(401).send('error-user-present')

    const emailsCount = await User.countDocuments({ email: body.email })
    if (emailsCount > 0) return res.status(401).send('error-email-present')

    const user = new User()
    user.username = body.username
    user.email = body.email

    const saltRounds = 10
    const salt = await bcrypt.genSalt(saltRounds)
    const hash = await bcrypt.hash(body.password, salt)
    user.password = hash

    user.save()
    console.log(`Successfully created user: ${user.username}`)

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


export default registrationWorkflow
