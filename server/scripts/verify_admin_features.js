const axios = require('axios');

async function testAdminFeatures() {
    const baseURL = 'http://localhost:5001/api';
    let token;
    let createdBuildingId;
    let createdApartmentId;

    try {
        console.log('--- Testing Admin Features ---');

        // 1. Login as Admin
        // Assuming we have a test admin or we create one. For this script, let's try to login as 'admin'
        // If not exists, we might fail. Let's try to register one first to be safe, or just use existing.
        // Let's try to register a temporary admin for testing
        const timestamp = Date.now();
        const adminUser = {
            username: `admin_test_${timestamp}`,
            email: `admin_${timestamp}@test.com`,
            password: 'Password123!',
            role: 'admin',
            secretCode: process.env.ADMIN_SECRET || 'admin_secret_123' // Fallback if env not loaded in this script context
        };

        try {
            const regRes = await axios.post(`${baseURL}/auth/register`, adminUser);
            token = regRes.data.token;
            console.log('1. Admin Registration: SUCCESS');
        } catch (e) {
            // If registration fails (maybe user exists?), try login
            console.log('1. Admin Registration failed, trying login...');
            const loginRes = await axios.post(`${baseURL}/auth/login`, { email: adminUser.email, password: adminUser.password });
            token = loginRes.data.token;
        }

        const config = { headers: { 'x-auth-token': token } };

        // 2. Create Building
        const newBuilding = {
            name: `Test Building ${timestamp}`,
            address: { street: 'Test Str. 1', city: 'Test City', postalCode: '12345' }
        };
        const buildRes = await axios.post(`${baseURL}/buildings`, newBuilding, config);
        createdBuildingId = buildRes.data._id;
        console.log('2. Create Building: SUCCESS', createdBuildingId);

        // 3. Create Apartment
        const newApartment = {
            name: `Test Apt ${timestamp}`,
            miteigentumsanteil: 100,
            buildingId: createdBuildingId
        };
        const aptRes = await axios.post(`${baseURL}/apartments`, newApartment, config);
        createdApartmentId = aptRes.data._id;
        console.log('3. Create Apartment: SUCCESS', createdApartmentId);

        // 4. Global Search
        const searchRes = await axios.get(`${baseURL}/search?q=Test`, config);
        console.log('4. Global Search Results:', JSON.stringify(searchRes.data, null, 2));

        const foundBuilding = searchRes.data.buildings.find(b => b._id === createdBuildingId);
        const foundApartment = searchRes.data.apartments.find(a => a._id === createdApartmentId);

        if (foundBuilding && foundApartment) {
            console.log('4. Global Search Verification: SUCCESS (Found both)');
        } else {
            console.error('4. Global Search Verification: FAILED (Missing created items)');
        }

        // Cleanup (Optional)
        await axios.delete(`${baseURL}/buildings/${createdBuildingId}`, config);
        console.log('5. Cleanup (Delete Building): SUCCESS');

    } catch (error) {
        console.error('TEST FAILED:', error.response ? error.response.data : error.message);
    }
}

testAdminFeatures();
