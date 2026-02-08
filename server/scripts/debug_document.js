const mongoose = require('mongoose');
const Document = require('../models/Document');
const Bill = require('../models/Bill');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const debugLatestDocument = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB Connected');

        const docs = await Document.find().sort({ uploadDate: -1 }).limit(1);

        if (docs.length === 0) {
            console.log('No documents found.');
            return;
        }

        const doc = docs[0];
        console.log('Latest Document:', {
            id: doc._id,
            name: doc.documentName,
            uploadDate: doc.uploadDate,
            pagesCount: doc.pages.length,
            firstPageLength: doc.pages[0]?.length || 0,
            firstPageSnippet: doc.pages[0]?.substring(0, 200) || 'N/A',
            building: doc.building,
            apartment: doc.apartment
        });

        const bill = await Bill.findOne({ document: doc._id });
        if (!bill) {
            console.log('NO BILL FOUND for this document.');
        } else {
            console.log('Bill Found:', {
                id: bill._id,
                abrechnungKeys: bill.abrechnung ? Object.keys(bill.abrechnung) : 'Missing',
                anomaliesCount: bill.anomalies?.length || 0,
                building: bill.building,
                apartment: bill.apartment
            });
        }

    } catch (err) {
        console.error('Error:', err);
    } finally {
        await mongoose.disconnect();
    }
};

debugLatestDocument();
