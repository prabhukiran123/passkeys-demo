document.addEventListener('DOMContentLoaded', () => {

    document.getElementById('logoutButton').addEventListener('click', logout);

    async function logout() {
        console.log("Skip registration for passkey");
        localStorage.clear();
        window.location.href = '../index.html';
    }

});