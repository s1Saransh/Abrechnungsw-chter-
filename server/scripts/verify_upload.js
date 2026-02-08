const axios = require('axios');
const fs = require('fs');
const FormData = require('form-data');
const path = require('path');

const API_URL = 'http://localhost:5001/api';

async function verifyUpload() {
    try {
        // 1. Login to get token
        console.log("Logging in as admin...");
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: 'admin_test@example.com', // Using the admin created in browser subagent
            password: 'Password123!'
        });
        const token = loginRes.data.token;
        console.log("Got token:", token.substring(0, 10) + "...");

        // 2. Prepare upload
        const form = new FormData();
        const filePath = path.join(__dirname, '../uploads/test.pdf');

        if (!fs.existsSync(filePath)) {
            console.error("Test file not found:", filePath);
            return;
        }

        form.append('file', fs.createReadStream(filePath));
        form.append('billType', 'hausgeld');
        // Use a building ID (Test Building ID from previous steps)
        form.append('buildingId', '6988687127947644beee156d');

        // 3. Upload
        console.log("Uploading document...");
        const uploadRes = await axios.post(`${API_URL}/documents/upload`, form, {
            headers: {
                ...form.getHeaders(),
                'x-auth-token': token
            }
        });

        console.log("Upload Status:", uploadRes.status);
        console.log("Upload Data:", {
            message: uploadRes.data.message,
            docId: uploadRes.data.document._id
        });

    } catch (error) {
        if (error.response) {
            console.error("Error Status:", error.response.status);
            console.error("Error Data:", error.response.data);
            if (error.response.data.message?.includes('Duplicate')) {
                console.log("Document already exists. That's fine for structure verification.");
            }
        } else {
            console.error("Error:", error.message);
        }
    }
}

verifyUpload();
