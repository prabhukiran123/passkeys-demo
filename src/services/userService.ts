import {promisePool} from "../database/database";
import {v4 as uuidv4} from 'uuid';


// Consists of three functions:
// 1. getUserById(id: string): Fetches a user by their id
// 2. getUserByUsername(username: string): Fetches a user by their username
// 3. createUser(username: string): Creates a new user with the given username
// The functions are all asynchronous and return promises
// promisePool os a connection pool that allows us to query the database
export const userService = {
    async getUserById(id: string): Promise<any> {
        const rows = await promisePool.query('SELECT * FROM users WHERE id = ?', [id]);
        return rows[0];
    },

    async getUserByUsername(username: string): Promise<any> {
        try {
            const rows = await promisePool.query('SELECT * FROM users WHERE user_name = ?', [username]);
            //@ts-ignore
            return rows[0];
        } catch (e) {
            console.error(e);
            return null;
        }
    },

    async createUser(username: string, firstname: string, lastname: string, password: string): Promise<any>{
        const id = uuidv4();
        await promisePool.query('INSERT INTO users (id, user_name, first_name, last_name, password) VALUES (?, ?, ?, ?, ?)', [id, username, firstname, lastname, password]);
        return {id, username, firstname, lastname, password:''};
    }
};
