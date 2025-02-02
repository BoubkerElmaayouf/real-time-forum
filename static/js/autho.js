export async function autho_check() {
    try {
        const response = await fetch('/api/check-auth', {
            method: 'GET',
            headers: {
                'Accept': 'application/json',
            },
        });

        if (!response.ok) {
            throw new Error('Failed to fetch');
        }

        const data = await response.json();
        return data.authenticated; // Return true or false based on authentication status
    } catch (error) {
        console.error('Error:', error);
        return false; // Return false in case of an error
    }
}
