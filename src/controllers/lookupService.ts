import {Request, Response,NextFunction} from "express";
import {userService} from "../services/userService";
import {CustomError} from "../middleware/customError";


export const credentialLookup = async (req: Request, res: Response, next: NextFunction) => {
    const { username } = req.body;
    console.log("username from response", username);

    const origin = req.headers.origin;
    res.setHeader('Access-Control-Allow-Origin', origin || 'http://localhost:8080');
    res.setHeader('Content-Type', 'application/json');

    try {
        const user = await userService.getUserByUsername(username);
        console.log("user", user);
        if (!user || Object.keys(user).length === 0) {
            res.status(404).json({message:"User not found"});
        } else{

            res.status(200).json({username:username});
        }
    } catch (e) {
        console.error(e);
        next(e instanceof  CustomError? e: new CustomError('Internal Server Error', 500));
    }

}