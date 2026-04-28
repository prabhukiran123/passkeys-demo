import {showMessage} from '../util/message.js';

document.addEventListener('DOMContentLoaded', () => {

    document.getElementById('signInForm').addEventListener('submit', async (event) => {
        event.preventDefault(); // Prevent form from submitting the traditional way
        await login();
    });

    async function login() {
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        try {
            await fetch('/api/passkey/login', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({username, password})
            }).then(async response => {
                console.log(response.json());
                console.log('Response Status:', response.status);
                console.log('Response Headers:', response.headers);

                if (response.ok) {
                    window.location.href = '/passkeyRegister/passkeyRegister.html';
                } else {
                    const error = await response.json();
                    throw new Error('Failed to authenticate user: ' + error.error);
                }
            });
        } catch (error) {
            console.error('Error:', error);
            await showMessage('Error: ' + error.message, true);
        }
    }
});