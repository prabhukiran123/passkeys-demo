import {showMessage} from '../util/message.js';

document.addEventListener('DOMContentLoaded', () => {

    document.getElementById('registerForm').addEventListener('submit', async (event) => {
        event.preventDefault(); // Prevent form from submitting the traditional way
        await create();
    });

    async function join() {
        const firstname = document.getElementById('firstName').value;
        const lastname = document.getElementById('lastName').value;
        const password = document.getElementById('password').value;
        const username = document.getElementById('username').value;

        return await fetch('/api/passkey/create_user', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({firstname, lastname, password, username})
        });
    }

    async function create() {
        try {
            const res = await join();
            console.log("Response from service", res);
            const response = await res.json();
            console.log("Response Json from service", response);

            if (res.status !== 200) {
                console.log("Error response:", response);
                await showMessage('Error: ' + response.message, true);
            } else {
                console.log("Success response:", response);
                await showMessage('User created successfully' + JSON.stringify(response), true);
                window.location.assign('/passkeyRegister/passkeyRegister.html');
            }

        } catch (error) {
            await showMessage('Error: ' + error.message, true);
        }
    }
});
