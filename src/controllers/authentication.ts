import {Request,Response,NextFunction} from "express";
import {userService} from "../services/userService";
import {
    generateAuthenticationOptions,
     verifyAuthenticationResponse,
} from "@simplewebauthn/server";

import {rpID} from "../utils/constants";
import {CustomError} from "../middleware/customError";
import {isoBase64URL} from "@simplewebauthn/server/helpers";
import {AuthenticatorDevice} from "@simplewebauthn/typescript-types";
import {authenticatorService} from "../services/authenticatorService";
import {base64ToUint8Array, uint8ArrayToBase64} from "../utils/utils";


export const handleLoginStart = async (req: Request, res: Response, next:NextFunction) => {
    const {username} = req.body;
    try{
        console.log("username from response", username);
        const user = await userService.getUserByUsername(username);
        console.log("user", user);
        if(!user || Object.keys(user).length === 0) {
            return res.status(400).json({error: 'User not found'});
        }

        req.session.loggedInUserId = user[0]['id'];


        const credentials = await authenticatorService.getCredentialByUserId(user[0]['id']);
        if(!credentials) {
            return res.status(400).json({error: 'No credentials found'});
        }
        console.log("credentials", credentials);



        const options = await generateAuthenticationOptions({
            timeout: 60000,
            allowCredentials:[],
            userVerification: 'required',
            rpID
        });

        console.log("options", options);
        req.session.currentChallenge = options.challenge;
        res.send(options);
    }catch (e){
        console.log("error", e);
        next(e instanceof  CustomError? e: new CustomError('Internal Server Error', 500));
    }
}
export const handleLoginComplete = async (req: Request, res: Response, next:NextFunction) => {
    const {body} = req;
    const {currentChallenge, loggedInUserId} = req.session;


    console.log("currentChallenge", currentChallenge);
    console.log("loggedInUserId", loggedInUserId);

    if(!currentChallenge || !loggedInUserId) {
        return res.status(400).json({error: 'Invalid session'});
    }

    console.log("Body", body);

    try{
        const credentialID=  body.rawId;
        console.log("credentialID", credentialID);
        const dbCredential: AuthenticatorDevice | null = await authenticatorService.getCredentialByCredentialId(credentialID);
        console.log("dbCredential", dbCredential);
        if(!dbCredential) {
            return res.status(400).json({error: 'Credential not found'});
        }

        const user = await userService.getUserById(loggedInUserId);
        console.log("user", user);
        if(!user || Object.keys(user).length === 0) {
            return res.status(400).json({error: 'User not found'});
        } else if(user[0]['id'] !== body.response.userHandle) {
            return res.status(400).json({error: 'User mismatch'});
        }


        console.log("body", body);
        console.log("id", body.id)
        console.log("rawId", body.rawId);
        console.log("type", body.type);
        console.log("currentChallenge", currentChallenge);
        console.log("req.headers.origin", req.headers.origin);
        console.log("rpID", rpID);
        console.log("credentialID",  uint8ArrayToBase64(dbCredential.credentialID));
        console.log("credentialPublicKey", dbCredential.credentialPublicKey);
        console.log("counter", dbCredential.counter);

        const verification = await verifyAuthenticationResponse ( {
            response: {
                id:body.id,
                rawId: body.rawId,
                type: body.type,
                response: {
                    authenticatorData: body.response.authenticatorData,
                    clientDataJSON: body.response.clientDataJSON,
                    signature: body.response.signature,
                    userHandle: body.response.userHandle
                },
                clientExtensionResults: body.clientExtensionResults,
                authenticatorAttachment: body.authenticatorAttachment,
            },
            expectedChallenge: currentChallenge,
            expectedOrigin: req.headers.origin ? req.headers.origin :'http://localhost:8080',
            expectedRPID: rpID,
            credential: {
                id: uint8ArrayToBase64(dbCredential.credentialID),
                publicKey:  dbCredential.credentialPublicKey,
                counter: dbCredential.counter,
                transports: dbCredential.transports
            }
        });

        console.log("verification", verification);

        if(verification.verified) {
            console.log("inside verified", verification);
            console.log("credentialID", verification.authenticationInfo.credentialID);
            await authenticatorService.updateCredentialCounter(verification.authenticationInfo.credentialID, verification.authenticationInfo.newCounter);
            res.send({verified: true}).status(200);
        }  else{
            next(new CustomError('Verification failed', 400));
        }

    } catch (e){
        console.error(e);
        next(e instanceof  CustomError? e: new CustomError('Internal Server Error', 500));
    } finally {
        req.session.loggedInUserId = undefined;
        req.session.currentChallenge = undefined;
    }

}
