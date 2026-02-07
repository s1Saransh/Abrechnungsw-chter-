const request = require('supertest');
const express = require('express');
const mongoose = require('mongoose');
const authRoute = require('../../routes/auth');
const User = require('../../models/User');

const app = express();
app.use(express.json());
app.use('/api/auth', authRoute);

describe('Auth API Routes', () => {

    it('POST /api/auth/register - should register a new user', async () => {
        const res = await request(app)
            .post('/api/auth/register')
            .send({
                username: 'newuser',
                email: 'new@example.com',
                password: 'password123',
                role: 'tenant'
            });

        expect(res.statusCode).toBe(200);
        expect(res.body.token).toBeDefined();

        const user = await User.findOne({ username: 'newuser' });
        expect(user).toBeDefined();
        expect(user.role).toBe('tenant');
    });

    it('POST /api/auth/login - should login user and return token', async () => {
        // First register
        await request(app).post('/api/auth/register').send({
            username: 'loginuser',
            email: 'login@example.com',
            password: 'password123'
        });

        // Then login
        const res = await request(app)
            .post('/api/auth/login')
            .send({
                username: 'loginuser',
                password: 'password123'
            });

        expect(res.statusCode).toBe(200);
        expect(res.body.token).toBeDefined();
        expect(res.body.user).toBeDefined();
        expect(res.body.user.username).toBe('loginuser');
    });

    it('POST /api/auth/login - should reject invalid credentials', async () => {
        await request(app).post('/api/auth/register').send({
            username: 'wrongpwuser',
            email: 'wrong@example.com',
            password: 'password123'
        });

        const res = await request(app)
            .post('/api/auth/login')
            .send({
                username: 'wrongpwuser',
                password: 'wrongpassword'
            });

        expect(res.statusCode).toBe(400);
        expect(res.body.message).toMatch(/Invalid credentials/i);
    });
});
