const request = require('supertest');
const express = require('express');
const mongoose = require('mongoose');
const documentsRoute = require('../../routes/documents');
const Bill = require('../../models/Bill');
const User = require('../../models/User'); // Need User model for auth mock
const jwt = require('jsonwebtoken');

// Mock Auth Middleware
jest.mock('../../middleware/auth', () => (req, res, next) => {
    req.user = { id: '507f1f77bcf86cd799439011', role: 'tenant' }; // Mock User ID
    next();
});

const app = express();
app.use(express.json());
app.use('/api/documents', documentsRoute);

describe('POST /api/documents/compare', () => {
    let tenantId;
    let bill1;
    let bill2;

    beforeEach(async () => {
        tenantId = new mongoose.Types.ObjectId('507f1f77bcf86cd799439011');

        // Create two bills
        bill1 = await Bill.create({
            document: new mongoose.Types.ObjectId(),
            tenant: tenantId,
            year: 2022,
            billType: 'heizung',
            abrechnung: {
                heizkosten_gesamt: 1000,
                final_balance: 100
            }
        });

        bill2 = await Bill.create({
            document: new mongoose.Types.ObjectId(),
            tenant: tenantId,
            year: 2023,
            billType: 'heizung',
            abrechnung: {
                heizkosten_gesamt: 1200, // 20% increase
                final_balance: 150
            }
        });
    });

    it('should compare two bills successfully', async () => {
        const res = await request(app)
            .post('/api/documents/compare')
            .send({
                currentBillId: bill2._id,
                previousBillId: bill1._id
            });

        expect(res.statusCode).toBe(200);
        expect(res.body.comparison).toBeDefined();

        const heizkosten = res.body.comparison.find(c => c.category === 'Heizkosten Gesamt');
        expect(heizkosten).toBeDefined();
        expect(heizkosten.deviationPercent).toBe(20); // (1200-1000)/1000 * 100
        expect(heizkosten.flagged).toBe(true); // > 10%
    });

    it('should reject comparison of different types', async () => {
        const billHausgeld = await Bill.create({
            document: new mongoose.Types.ObjectId(),
            tenant: tenantId,
            year: 2023,
            billType: 'hausgeld',
            abrechnung: {}
        });

        const res = await request(app)
            .post('/api/documents/compare')
            .send({
                currentBillId: bill1._id, // Heizung
                previousBillId: billHausgeld._id // Hausgeld
            });

        expect(res.statusCode).toBe(400);
        expect(res.body.message).toMatch(/Comparison mismatch/);
    });
});
