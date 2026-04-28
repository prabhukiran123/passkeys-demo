import {Request, Response, NextFunction} from "express";
import {userService} from "../services/userService";
import {CustomError} from "../middleware/customError";
import {authenticatorService} from "../services/authenticatorService";

export const lookupPasskey = async (req: Request, res: Response, next: NextFunction) => {

    const { username } = req.body;
    console.log("username from passkey lookup", username);
     try {
         console.log("username from passkey", username);
         const user = await userService.getUserByUsername(username);
         console.log("user", user);
         if (!user || Object.keys(user).length === 0) {
             return res.status(404).json({error: 'User not found'});
         }

         const authResponse = await authenticatorService.getCredentialByUserId(user[0]['id']);
         console.log("authResponse", authResponse);
         if(!authResponse || Object.keys(authResponse).length === 0) {
             res.status(404).json({error: 'Authenticator not found'});
         } else {
             res.status(200).json({credentialId: authResponse.credentialID});
         }

     } catch (e) {
         console.error(e);
         next(e instanceof  CustomError? e: new CustomError('Internal Server Error', 500));
     }
};