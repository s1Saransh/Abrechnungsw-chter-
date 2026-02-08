const axios = require('axios');

async function reproduce() {
    try {
        console.log("Requesting apartments for building ID: 6988687127947644beee156d");
        const response = await axios.get('http://localhost:5001/api/apartments?buildingId=INVALID_ID&available=true');
        console.log("Response Status:", response.status);
        console.log("Response Data:", response.data);
    } catch (error) {
        console.error("Error Status:", error.response?.status);
        console.error("Error Data:", error.response?.data);
        console.error("Full Error:", error.message);
    }
}

reproduce();
