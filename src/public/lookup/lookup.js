import {showMessage} from '../util/message.js';

document.addEventListener('DOMContentLoaded', () => {

    document.getElementById('continueButton').addEventListener('click', lookup);

    async function lookupService(username) {
        return await fetch('/api/passkey/credential_lookup', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({username: username})
        });
    }

    async function lookup() {
        // Retrieve the username from the input field
        const username = document.getElementById('username').value;

        try {
            const response = await lookupService(username);
            const responseJson = await response.json();
            console.log("response from service", responseJson);
            if (response.ok) {
                await showMessage('User found');
                console.log("user", responseJson);
                const authResponse = await fetch('/api/passkey/lookupPasskey', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({username})
                })
                if (authResponse.ok) {
                    const data = await authResponse.json();
                    console.log("data", data);
                    localStorage.setItem('username', username);
                    window.location.assign('/passkeyLogin/passkeyLogin.html');
                } else if (authResponse.status === 404) {
                    await showMessage('User not found');
                    localStorage.setItem('username', username);
                    window.location.assign('/challenge/challenge.html');
                } else {
                    throw new Error('Failed to lookup passkey');
                }
            } else if (response.status === 404) {
                await showMessage('User not found');
                localStorage.setItem('username', username);
                window.location.assign('/join/registerAccount.html');
            } else {
                throw new Error('Failed to lookup user');
            }

        } catch (error) {
            await showMessage('Error: ' + error.message, true);
        }
    }
});