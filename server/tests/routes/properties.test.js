const request = require('supertest');
const express = require('express');
const mongoose = require('mongoose');
const propertiesRoute = require('../../routes/properties');
const User = require('../../models/User');
const Property = require('../../models/Property');
const jwt = require('jsonwebtoken');

const app = express();
app.use(express.json());

// Mock Auth Middleware
app.use((req, res, next) => {
    // Determine user based on header or default to test user
    const token = req.header('x-auth-token');
    if (token) {
        try {
            const decoded = jwt.verify(token, 'test_secret');
            req.user = decoded.user;
        } catch (err) {
            // Invalid token
        }
    }
    next();
});

app.use('/api/properties', propertiesRoute);

describe('Property API Routes', () => {
    let token;
    let userId;

    beforeEach(async () => {
        process.env.JWT_SECRET = 'test_secret';
        const user = new User({ username: 'propUser', email: 'prop@test.com', password: 'password', role: 'tenant' });
        await user.save();
        userId = user._id;

        const payload = {
            user: {
                id: user.id,
                role: user.role
            }
        };
        token = jwt.sign(payload, 'test_secret', { expiresIn: 3600 });
    });

    it('POST /api/properties - should create a property', async () => {
        const res = await request(app)
            .post('/api/properties')
            .set('x-auth-token', token)
            .send({
                name: 'My Apartment',
                unitLocation: 'Top Floor',
                miteigentumsanteil: 500,
                address: { street: 'Test St', city: 'Munich', postalCode: '80331' }
            });

        expect(res.statusCode).toBe(200);
        expect(res.body.name).toBe('My Apartment');

        // Check if property is added to user
        const updatedUser = await User.findById(userId);
        expect(updatedUser.properties).toContainEqual(new mongoose.Types.ObjectId(res.body._id));
    });

    it('GET /api/properties - should list user properties', async () => {
        // Create a property
        const prop = new Property({
            name: 'Existing Prop',
            unitLocation: 'Ground',
            owner: userId
        });
        await prop.save();

        const res = await request(app)
            .get('/api/properties')
            .set('x-auth-token', token);

        expect(res.statusCode).toBe(200);
        expect(res.body.length).toBe(1);
        expect(res.body[0].name).toBe('Existing Prop');
    });

    it('DELETE /api/properties/:id - should delete property and update user', async () => {
        const prop = new Property({
            name: 'To Delete',
            unitLocation: 'Basement',
            owner: userId
        });
        await prop.save();
        await User.findByIdAndUpdate(userId, { $push: { properties: prop._id } });

        const res = await request(app)
            .delete(`/api/properties/${prop._id}`)
            .set('x-auth-token', token);

        expect(res.statusCode).toBe(200);
        expect(res.body.message).toMatch(/Immobilie gelöscht/i);

        const checkProp = await Property.findById(prop._id);
        expect(checkProp).toBeNull();

        const checkUser = await User.findById(userId);
        expect(checkUser.properties).not.toContainEqual(prop._id);
    });
});
