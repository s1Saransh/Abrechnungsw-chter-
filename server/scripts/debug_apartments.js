const mongoose = require('mongoose');
const Apartment = require('../models/Apartment');
const Building = require('../models/Building');
const User = require('../models/User');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const debugApartmentsEndpoint = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB Connected');

        // Simulate the query found in the route
        // router.get('/', async (req, res) => { ... })
        // const apartments = await Apartment.find(query)
        //    .populate('building', 'name address')
        //    .populate('tenant', 'username email')
        //    .sort({ createdAt: -1 });

        console.log("Testing Find All...");
        try {
            const allApartments = await Apartment.find({})
                .populate('building', 'name address')
                .populate('tenant', 'username email')
                .sort({ createdAt: -1 });
            console.log(`Found ${allApartments.length} apartments.`);
        } catch (err) {
            console.error("Error in Find All:", err);
        }

        console.log("Testing Find with Building Filter...");
        // Get a building ID first
        const building = await Building.findOne();
        if (building) {
            console.log(`Using Building ID: ${building._id}`);
            try {
                const filteredApartments = await Apartment.find({ building: building._id })
                    .populate('building', 'name address')
                    .populate('tenant', 'username email')
                    .sort({ createdAt: -1 });
                console.log(`Found ${filteredApartments.length} apartments for building.`);
            } catch (err) {
                console.error("Error in Filtered Find:", err);
            }
        } else {
            console.log("No buildings found to test filter.");
        }

    } catch (err) {
        console.error('General Error:', err);
    } finally {
        await mongoose.disconnect();
    }
};

debugApartmentsEndpoint();
