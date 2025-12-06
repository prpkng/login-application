// Handles communications to/from server

const SERVER_URL = 'http://127.0.0.1:3000'

export interface RegisterCredentials {
    username: string
    email: string
    password: string
}

export interface RegistrationError {
    context: 'username' | 'email' | 'password'
    message: string
}

export interface RegistrationResult {
    success: boolean
    error?: RegistrationError | undefined
}

export async function sendRegisterCredentials(
    credentials: RegisterCredentials,
): Promise<RegistrationResult> {
    const res: Response = await fetch(`${SERVER_URL}/register`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        credentials: 'include', // 🔥 REQUIRED for cookies
        body: JSON.stringify(credentials),
    })

    const body = await res.text()
    if (!res.ok) {
        let error: RegistrationError
        switch (body) {
            case 'error-user-present':
                error = {
                    context: 'username',
                    message: 'Username already present!',
                }
                break
            case 'error-email-present':
                error = {
                    context: 'email',
                    message: 'Email already present!',
                }
                break
            default:
                throw new Error(`Unexpected server error: ${body}`)
        }

        console.log(`Registration failed with error ${JSON.stringify(error)}`)

        return {
            success: false,
            error: error,
        }
    }

    console.log(body)

    return {
        success: true,
    }
}

export interface LoginCredentials {
    username: string | null
    email: string | null
    password: string
}

export interface LoginError {
    context: 'username' | 'email' | 'password'
    message: string
}

export interface LoginResult {
    success: boolean
    error?: LoginError | undefined
}

export async function sendLoginCredentials(credentials: LoginCredentials) {
    const res: Response = await fetch(`${SERVER_URL}/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        credentials: 'include', // 🔥 REQUIRED for cookies
        body: JSON.stringify(credentials),
    })

    const body = await res.text()
    if (!res.ok) {
        let error: RegistrationError
        switch (body) {
            case 'error-username-not-found':
                error = {
                    context: 'username',
                    message: 'Username not found!',
                }
                break
            case 'error-email-not-found':
                error = {
                    context: 'email',
                    message: 'Email not found!',
                }
                break
            case 'wrong-password':
                error = {
                    context: 'password',
                    message: 'Wrong Password!',
                }
                break
            default:
                throw new Error(`Unexpected server error: ${body}`)
        }

        return {
            success: false,
            error: error,
        }
    }

    console.log(body)

    return {
        success: true,
    }
}

export interface IUser {
    id: string
    username: string
    email: string
}

export async function getCurrentUser(): Promise<IUser | null> {
    const res = await fetch(`${SERVER_URL}/me`, {
        credentials: 'include',
    })

    if (!res.ok) return null
    return res.json()
}

export async function logout() {
    await fetch(`${SERVER_URL}/logout`, {
        method: 'POST',
        credentials: 'include',
    })
}
