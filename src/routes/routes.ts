import express from "express";
import {handleLoginComplete, handleLoginStart} from "../controllers/authentication";
import { handleRegistrationComplete, handleRegistrationStart} from "../controllers/registration";
import {credentialLookup} from "../controllers/lookupService";
import {createAccount} from "../controllers/join";
import {login} from "../controllers/challenge";
import {lookupPasskey} from "../controllers/lookupPasskey";


const router = express.Router();

router.post('/credential_lookup', credentialLookup);
router.post('/create_user', createAccount);
router.post('/login', login)
router.post('/lookupPasskey', lookupPasskey);
router.post('/loginStart', handleLoginStart);
router.post('/loginFinish', handleLoginComplete);
router.post('/registerStart', handleRegistrationStart);
router.post('/registerFinish', handleRegistrationComplete);


export { router };
