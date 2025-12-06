import express, { type Request, type Response } from 'express'
import 'dotenv/config'

import mongoose from 'mongoose'
import cors from 'cors'
import registrationWorkflow from './register.js'
import authMiddleware from './auth.js'
import cookieParser from 'cookie-parser'
import loginWorkflow from './login.js'

main().catch((err) => console.log(`AN ERROR OCCURED: ${err}`))

const userSchema = new mongoose.Schema({
    username: String,
    email: String,
    password: String,
})
export const User = mongoose.model('User', userSchema)

async function main() {
    const app = express()

    app.use(
        cors({
            origin: 'http://localhost:5173',
            // allowedHeaders: ['http://127.0.0.1:5173, http://127.0.0.1:3000'],
            credentials: true,
        }),
    )

    app.use(cookieParser())

    app.use(express.json())

    const port = 3000

    await mongoose.connect('mongodb://127.0.0.1:27017/database')

    console.log('Successfully connected to mongodb!')

    app.post('/register', registrationWorkflow)
    app.post('/login', loginWorkflow)

    app.get('/me', authMiddleware, (req: Request, res: Response) => {
        console.log(`User found! ${JSON.stringify(req.user)}`)
        res.json(req.user)
    })

    app.post('/logout', (req, res) => {
        res.clearCookie('session', {
            httpOnly: true,
            secure: true,
            sameSite: 'none',
            partitioned: true,
        })

        res.json({ success: true })
    })

    app.listen(port)
}
