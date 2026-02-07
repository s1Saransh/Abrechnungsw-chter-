const request = require('supertest');
const express = require('express');
const chatbotRoute = require('../../routes/chatbot');
const jwt = require('jsonwebtoken');
const { chatWithDatabase } = require('../../services/gemini');

// Mock gemini service
jest.mock('../../services/gemini', () => ({
    chatWithDatabase: jest.fn()
}));

const app = express();
app.use(express.json());

// Mock Auth Middleware
app.use((req, res, next) => {
    const token = req.header('x-auth-token');
    if (token) {
        try {
            const decoded = jwt.verify(token, 'test_secret');
            req.user = decoded.user;
        } catch (err) { }
    }
    next();
});

app.use('/api/chatbot', chatbotRoute);

describe('Chatbot API Routes', () => {
    let adminToken;
    let tenantToken;

    beforeEach(() => {
        process.env.JWT_SECRET = 'test_secret';
        adminToken = jwt.sign({ user: { id: 'admin1', role: 'admin' } }, 'test_secret');
        tenantToken = jwt.sign({ user: { id: 'tenant1', role: 'tenant' } }, 'test_secret');
        jest.clearAllMocks();
    });

    it('POST /api/chatbot/ask - should fail for non-admins', async () => {
        const res = await request(app)
            .post('/api/chatbot/ask')
            .set('x-auth-token', tenantToken)
            .send({ question: 'How much did I spend?' });

        expect(res.statusCode).toBe(403);
    });

    it('POST /api/chatbot/ask - should return answer for admins', async () => {
        chatWithDatabase.mockResolvedValueOnce('You spent 100€');
        const res = await request(app)
            .post('/api/chatbot/ask')
            .set('x-auth-token', adminToken)
            .send({ question: 'How much did I spend?' });

        expect(res.statusCode).toBe(200);
        expect(res.body.answer).toBe('You spent 100€');
        expect(chatWithDatabase).toHaveBeenCalledWith('How much did I spend?', []);
    });

    it('POST /api/chatbot/ask - should handle history mapping', async () => {
        chatWithDatabase.mockResolvedValueOnce('OK');
        const history = [
            { role: 'user', content: 'Hi' },
            { role: 'assistant', content: 'Hello' }
        ];
        await request(app)
            .post('/api/chatbot/ask')
            .set('x-auth-token', adminToken)
            .send({ question: 'Next', history });

        expect(chatWithDatabase).toHaveBeenCalledWith('Next', [
            { role: 'user', parts: [{ text: 'Hi' }] },
            { role: 'model', parts: [{ text: 'Hello' }] }
        ]);
    });
});
