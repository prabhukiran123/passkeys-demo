import {Request, Response, NextFunction} from "express";
import {CustomError} from "../middleware/customError";
import {userService} from "../services/userService";
import * as argon2 from "argon2";

export const createAccount = async (req: Request, res: Response, next: NextFunction) => {
    const {username, password, firstname, lastname} = req.body;

    console.log("user credinitals", username, password, firstname, lastname);

    const origin = req.headers.origin;

    res.setHeader('Access-Control-Allow-Origin', origin || 'http://localhost:8080');
    res.setHeader('Content-Type', 'application/json');

    if(!username || !password || !firstname || !lastname) {
        return res.status(400).json({message: "Missing Parameters required"});
    }

    try {
        const passwordHash = await argon2.hash(password);
        const user = await userService.createUser(username, firstname, lastname, passwordHash);
        console.log("user created", user);
        if (!user || Object.keys(user).length === 0) {
            res.status(500).json({message: "Failed to create user"});
        } else{
            res.status(200).json(user);
        }
    } catch (e) {
        console.error(e);
        next(e instanceof CustomError ? e : new CustomError('Internal Server Error', 500));
    }
};