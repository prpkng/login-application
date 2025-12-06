interface IUser {
    id: string;
    username: string;
    email: string;
}

interface IUserAuthToken {
    id: string
}

namespace Express {
    interface Request {
        user?: IUser;
    }
}
