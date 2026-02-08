const mongoose = require('mongoose');

const ApartmentSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    building: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Building',
        required: true
    },
    tenant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    miteigentumsanteil: {
        type: Number,
        default: 0
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Apartment', ApartmentSchema);
