import {Request, Response, NextFunction} from "express";
import {userService} from "../services/userService";
import {CustomError} from "../middleware/customError";
import * as argon2 from "argon2";
import {origin} from "../utils/constants";

export const login = async (req: Request, res: Response, next: NextFunction) => {

    const { username, password } = req.body;

    try {
        const user = await userService.getUserByUsername(username);
        console.log("user from challenge", user);
        if(!user || Object.keys(user).length === 0) {
            console.log("user not found");
            return res.status(400).json({error: 'User not found'});
        }
        console.log("user password from DB", user[0]['password']);
        const isPasswordValid = await argon2.verify(user[0]['password'], password);
        if(!isPasswordValid) {
            console.log("Invalid password");
            return res.status(400).json({error: 'Invalid password'});
        } else {
            return res.status(200).json({message: 'Login successful'});
        }
    } catch (e) {
        console.error(e);
        next(e instanceof  CustomError? e: new CustomError('Internal Server Error', 500));
    }
};