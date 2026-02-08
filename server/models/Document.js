const mongoose = require('mongoose');

const DocumentSchema = new mongoose.Schema({
    tenant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    tenantName: {
        type: String,
        required: true
    },
    documentName: {
        type: String,
        required: true
    },
    date: {
        type: String // Extracted date from bill
    },
    pages: [{
        type: String // Store extracted text per page
    }],
    uploadDate: {
        type: Date,
        default: Date.now
    },

    building: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Building'
    },
    apartment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Apartment'
    }
});

module.exports = mongoose.model('Document', DocumentSchema);
