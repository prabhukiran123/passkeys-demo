import { showMessage } from "../util/message.js";

document.addEventListener('DOMContentLoaded', () => {

    document.getElementById('passkeyRegisterButton').addEventListener('click', passkeyRegister);

    document.getElementById('skipButton').addEventListener('click', skip);

    async function passkeyRegister() {
        // Retrieve the username from the input field
        const username = document.getElementById('username').value;

        try {
            // Get registration options from your server. Here, we also receive the challenge.
            await fetch('/api/passkey/registerStart', {
                method: 'POST', headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({username: username})
            }).then(async response => {
                console.log("response from service", response);

                // Check if the registration options are ok.
                if (!response.ok) {
                    throw new Error('User doesnt exists or failed to get registration options from server');
                }

                // Convert the registration options to JSON.
                const options = await response.json();
                console.log("Options from service", options);

                // This triggers the browser to display the passkey / WebAuthn modal (e.g. Face ID, Touch ID, Windows Hello).
                // A new attestation is created. This also means a new public-private-key pair is created.
                const attestationResponse = await SimpleWebAuthnBrowser.startRegistration(options);

                console.log("attestationResponse", attestationResponse);

                // Send attestationResponse back to server for verification and storage.
                 await fetch('/api/passkey/registerFinish', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify(attestationResponse)
                }).then(async verificationResponse => {
                     console.log("verificationResponse", verificationResponse);

                     if (verificationResponse.ok) {
                         await showMessage('Registration successful');
                         window.location.href = '/homePage/PasskeyRegHome.html';
                     } else {
                         await showMessage('Passkey Registration failed. Please retry ', true);
                     }
                 });
            });

        } catch
            (error) {
            await showMessage('Error: ' + error.message, true);
        }
    }

    async function skip() {
        console.log("Skip registration for passkey");
        window.location.href = '/homePage/commonHome.html';
    }
});