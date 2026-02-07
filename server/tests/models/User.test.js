const mongoose = require('mongoose');
const User = require('../../models/User');

describe('User Model Test', () => {

    it('should create & save user successfully', async () => {
        const validUser = new User({
            username: 'testuser',
            email: 'test@example.com',
            password: 'password123',
            role: 'tenant'
        });
        const savedUser = await validUser.save();

        expect(savedUser._id).toBeDefined();
        expect(savedUser.username).toBe('testuser');
        // Password should be hashed (not verified here directly, but shouldn't be plain text if pre-save hook works)
        // But in our User model, we might not have pre-save hashing if logic is in controller. 
        // Let's check schema.
    });

    it('should fail if required fields are missing', async () => {
        const userWithoutRequiredField = new User({
            role: 'tenant'
        });
        let err;
        try {
            await userWithoutRequiredField.save();
        } catch (error) {
            err = error;
        }
        expect(err).toBeInstanceOf(mongoose.Error.ValidationError);
        expect(err.errors.username).toBeDefined();
        expect(err.errors.password).toBeDefined();
    });

    it('should enforce unique username', async () => {
        const user1 = new User({ username: 'uniqueUser', email: 'u1@example.com', password: 'pw', role: 'tenant' });
        await user1.save();

        const user2 = new User({ username: 'uniqueUser', email: 'u2@example.com', password: 'pw2', role: 'admin' });
        let err;
        try {
            await user2.save();
        } catch (error) {
            err = error;
        }
        // MongoServerError: E11000 duplicate key error collection
        expect(err).toBeDefined();
        expect(err.code).toBe(11000);
    });
});
