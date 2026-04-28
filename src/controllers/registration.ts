import {Request, Response,NextFunction} from "express";
import {userService} from "../services/userService";
import {generateRegistrationOptions, verifyRegistrationResponse} from "@simplewebauthn/server";
import {rpName, rpID} from "../utils/constants";
import {CustomError} from "../middleware/customError";
import {RegistrationResponseJSON} from "@simplewebauthn/typescript-types";
import {authenticatorService} from "../services/authenticatorService";
import {base64ToUint8Array, uint8ArrayToBase64} from "../utils/utils";


export const handleRegistrationStart = async (req: Request, res: Response, next:NextFunction) => {
    const {username} = req.body;

    console.log("username from response", username);
    if(!username) {
        return res.status(400).json({error: 'username is required'});
    }
    try{
        //@ts-ignore
        let user  = await userService.getUserByUsername(username);
        console.log("user", user);

        if(!user && Object.keys(user).length === 0) {
            console.log("userExists", user);
            return res.status(400).json({error: 'username do not exists'});
        }

        console.log("step to get options");
        console.log("userId", user[0]['id']);
        console.log("userName", user[0]['user_name']);
        console.log("rpName", rpName);
        console.log("rpID", rpID);
        const options = await generateRegistrationOptions({
            rpName,
            rpID,
            userID: base64ToUint8Array(user[0]['id']),
            userName: user[0]['user_name'],
            timeout: 60000,
            attestationType: 'direct',
            excludeCredentials: [],
            authenticatorSelection: {
                residentKey: 'preferred'
            },
            // These are mostly used encryption algorithms ES256 and RS256
            supportedAlgorithmIDs:[-7,-257],
        });

        console.log("options", options);
        //@ts-ignore
        req.session.loggedInUserId = user[0]['id'];
        req.session.currentChallenge = options.challenge;
        res.send(options);
    } catch (e){
        console.error(e);
        next(e instanceof  CustomError? e: new CustomError('Internal Server Error', 500));
    }
}

export const handleRegistrationComplete = async (req: Request, res: Response, next:NextFunction) => {
    const {body} = req;
    console.log("body", body);
    const {currentChallenge, loggedInUserId} = req.session;

    console.log("currentChallenge", currentChallenge);
    console.log("loggedInUserId", loggedInUserId);

    if(!currentChallenge || !loggedInUserId) {
        return res.status(400).json({error: 'Invalid session'});
    }

    console.log("origin", req.headers.origin);

    try{
        const verification = await verifyRegistrationResponse({
            response: body as RegistrationResponseJSON,
            expectedChallenge: currentChallenge,
            expectedOrigin: req.headers.origin ? req.headers.origin :'http://localhost:8080',
            expectedRPID: rpID,
            requireUserVerification: true,
        });
        if(verification.verified && verification.registrationInfo){
            const {publicKey, id, counter} = verification.registrationInfo.credential;
            console.log("credentialPublicKey", publicKey);
            const credentialExists = await authenticatorService.getCredentialByUserId(loggedInUserId);
            if(!credentialExists) {
                await authenticatorService.saveNewCredential(
                    loggedInUserId,
                    id,
                    uint8ArrayToBase64(publicKey),
                    counter,
                    body.response.transports.join(',')
                );
            } else {
                await authenticatorService.updateCredentialCounter(
                    // @ts-ignore
                    uint8ArrayToBase64(credentialID),
                    counter
                );
            }
            res.send(200).json({message: 'Passkey Registration successful'});
        } else {
            next(new CustomError('Registration failed', 400));
        }
    } catch (e){
        console.log("error", e);
        next(e instanceof  CustomError? e: new CustomError('Internal Server Error', 500));
    } finally {
        req.session.loggedInUserId = undefined;
        req.session.currentChallenge = undefined;
    }
}
