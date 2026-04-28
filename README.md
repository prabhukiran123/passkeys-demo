# Passkey Demo

This project demonstrates the implementation of passkeys using WebAuthn. It includes user registration and authentication using passkeys.

Passkeys are a modern, secure way to authenticate users without relying on traditional passwords. They leverage public-key cryptography to provide strong authentication. This project showcases how to implement passkeys in a web application, providing a more secure and user-friendly authentication method.

## Understanding Passkeys

Passkeys are a modern, secure way to authenticate users without relying on traditional passwords. They leverage public-key cryptography to provide strong authentication. Here’s a brief overview of how passkeys work:

1. **Registration**: During registration, a public-private key pair is generated. The public key is sent to the server, while the private key remains securely stored on the user's device.
2. **Authentication**: During authentication, the server sends a challenge to the user's device. The device uses the private key to sign the challenge and sends it back to the server. The server then verifies the signature using the stored public key.

### Benefits of Passkeys

- **Security**: Passkeys are resistant to phishing attacks and credential stuffing because the private key never leaves the user's device.
- **Convenience**: Users can authenticate using biometrics (e.g., fingerprint, facial recognition) or a PIN, providing a seamless experience.
- **Privacy**: Passkeys do not expose sensitive information like passwords, reducing the risk of data breaches.
- **User Experience**: Passkeys simplify the login process, eliminating the need to remember and manage passwords.
- **Interoperability**: Passkeys are supported across various devices and platforms, ensuring a consistent user experience.

## Technologies Used

- TypeScript
- JavaScript
- SQL
- npm
- Express.js

## Getting Started

### Prerequisites

- Docker
- Docker Compose

### Installation

1. Clone the repository:
    ```sh
    git clone https://github.com/pban10_nike/passkeys-demo.git
    ```
2. Navigate to the project directory:
    ```sh
    cd passkey-demo
    ```

### Running the Application

1. Build and start the Docker containers:
    ```sh
    docker-compose up --build
    ```
2. Open your browser and navigate to `http://localhost:8080`.

### Stopping the Application

1. Stop the Docker containers:
    ```sh
    docker-compose down
    ```

## Additional APIs

### User Registration

- **Endpoint**: `/api/passkey/register`
- **Method**: `POST`
- **Description**: Registers a new user with passkeys.
- **Request Body**:
    ```json
    {
        "username": "string",
        "firstName": "string",
        "lastName": "string",
        "password": "string"
    }
    ```
- **Response**:
    ```json
    {
        "message": "User registered successfully"
    }
    ```

### User Authentication

- **Endpoint**: `/api/passkey/authenticate`
- **Method**: `POST`
- **Description**: Authenticates a user using passkeys.
- **Request Body**:
    ```json
    {
        "username": "string",
        "response": {
            "clientDataJSON": "string",
            "authenticatorData": "string",
            "signature": "string",
            "userHandle": "string"
        }
    }
    ```
- **Response**:
    ```json
    {
        "message": "User authenticated successfully"
    }
    ```

## Resources

- [WebAuthn API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Authentication_API)
- [Passkeys](https://webauthn.guide/)
- [FIDO2 Framework](https://fidoalliance.org/fido2/)
- [FIDO Passkeys](https://fidoalliance.org/passkeys/)
- [Example GitHub Repository](https://github.com/Microsoft/webauthn-demo)

## Project Structure

- `src/controllers`: Contains the controller logic for registration and authentication.
- `src/services`: Contains the service logic for user and authenticator management.
- `src/routes`: Contains the route definitions.
- `src/public`: Contains the static files served by the application.

## License

This project is licensed under the MIT License. See the `LICENSE` file for details.