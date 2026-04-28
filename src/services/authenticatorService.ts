import {promisePool} from "../database/database";
import type {AuthenticatorDevice} from "@simplewebauthn/typescript-types";
import {base64ToUint8Array} from "../utils/utils";


export const authenticatorService = {

    async saveNewCredential(userId: string, credentialId: string, publicKey: string, counter: number, transport: string) {
        try {
            await promisePool.query('INSERT INTO credentials (user_id, credential_id, public_key, counter, transports) VALUES (?, ?, ?, ?, ?)', [userId, credentialId, publicKey, counter, transport]);
        } catch (e) {
            console.error(e);
            throw e;
        }
    },

    async getCredentialByCredentialId(credentialId: string): Promise<AuthenticatorDevice | null> {
        try {
            const [rows] = await promisePool.query('SELECT * FROM credentials WHERE credential_id = ? LIMIT 1', [credentialId]);
            // @ts-ignore
            if (rows.length === 0) return null;
            // @ts-ignore
            const row = rows[0];
            return {
                userID: row.user_id,
                credentialID: base64ToUint8Array(row.credential_id),
                credentialPublicKey: base64ToUint8Array(row.public_key),
                counter: row.counter,
                transports: row.transports ? row.transports.split(',') : [],
            } as AuthenticatorDevice;
        } catch (e) {
            console.error('Error retrieving credentials', e);
            throw e;
        }
    },

    async getCredentialByUserId(userId: string): Promise<AuthenticatorDevice | null> {
        try {
            const [rows] = await promisePool.query('SELECT * FROM credentials WHERE user_id = ? LIMIT 1', [userId]);
            // @ts-ignore
            if (rows.length === 0) return null;
            // @ts-ignore
            const row = rows[0];
            return {
                // @ts-ignore
                userID: row.user_id,
                // @ts-ignore
                credentialID: row.credential_id,
                // @ts-ignore
                credentialPublicKey: row.public_key,
                counter: row.counter,
                transports: row.transports ? row.transports.split(',') : [],
            } as AuthenticatorDevice;
        } catch (e) {
            console.error('Error retrieving credentials', e);
            throw e;
        }
    },

    async updateCredentialCounter(credentialId: string, counter: number) {
        try {
            await promisePool.query('UPDATE credentials SET counter = ? WHERE credential_id = ?', [counter, credentialId]);
        } catch (e) {
            console.error(e);
            throw e;
        }
    }

};
