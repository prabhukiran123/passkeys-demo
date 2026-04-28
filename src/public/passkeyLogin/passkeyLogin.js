import { showMessage } from "../util/message.js";

document.addEventListener('DOMContentLoaded', () => {


    document.getElementById('passkeyLoginButton').addEventListener('click', passkeyLogin);

    async function passkeyLogin() {
        // Retrieve the username from the input field
        const username = document.getElementById('username').value;

        try {
            // Get login options from your server. Here, we also receive the challenge.
            await fetch('/api/passkey/loginStart', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({username: username})
            }).then(async response => {
                // Check if the login options are ok.
                if (!response.ok) {
                    throw new Error('Failed to get login options from server');
                }
                // Convert the login options to JSON.
                const options = await response.json();
                console.log(options)

                // This triggers the browser to display the passkey / WebAuthn modal (e.g. Face ID, Touch ID, Windows Hello).
                // A new assertionResponse is created. This also means that the challenge has been signed.
                const assertionResponse = await SimpleWebAuthnBrowser.startAuthentication(options);

                console.log("assertion Data", assertionResponse);

                // Send assertionResponse back to server for verification.
                await fetch('/api/passkey/loginFinish', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify(assertionResponse)
                }).then(async verificationResponse => {
                    if (verificationResponse.ok) {
                        await showMessage('Login successful');
                        window.location.href = '/homePage/home.html';
                    } else {
                        await showMessage('Login failed', true);
                    }
                });
            });

        } catch (error) {
            await showMessage('Error: ' + error.message, true);
        }
    }
});