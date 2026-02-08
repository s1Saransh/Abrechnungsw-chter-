const axios = require('axios');

const API_URL = 'http://localhost:5001/api';
const ADMIN_SECRET = 'admin_secret_123';

async function testRegistration() {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    const user = {
        username: `testuser_${timestamp}_${random}`,
        email: `test_${timestamp}_${random}@example.com`,
        password: 'Password123!',
        role: 'admin'
    };

    console.log("--- Testing Registration Security ---");

    // 1. Try without secret code (Should Fail)
    try {
        console.log("1. Attempting registration WITHOUT secret code...");
        await axios.post(`${API_URL}/auth/register`, user);
        console.error("FAIL: Registration should have failed but succeeded.");
    } catch (error) {
        if (error.response && error.response.status === 400) {
            console.log("SUCCESS: Registration failed as expected:", error.response.data.message);
        } else {
            console.error("FAIL: Unexpected error:", error.message);
        }
    }

    // 2. Try with WRONG secret code (Should Fail)
    try {
        console.log("2. Attempting registration with WRONG secret code...");
        await axios.post(`${API_URL}/auth/register`, { ...user, secretCode: 'wrong_code' });
        console.error("FAIL: Registration should have failed but succeeded.");
    } catch (error) {
        if (error.response && error.response.status === 400) {
            console.log("SUCCESS: Registration failed as expected:", error.response.data.message);
        } else {
            console.error("FAIL: Unexpected error:", error.message);
        }
    }

    // 3. Try with CORRECT secret code (Should Succeed)
    try {
        console.log("3. Attempting registration with CORRECT secret code...");
        const res = await axios.post(`${API_URL}/auth/register`, { ...user, secretCode: ADMIN_SECRET });
        console.log("SUCCESS: Registration succeeded with token:", res.data.token ? "Token received" : "No token");
    } catch (error) {
        console.error("FAIL: Registration failed with correct code:", error.response ? error.response.data : error.message);
    }
}

testRegistration();
