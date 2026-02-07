const mongoose = require('mongoose');
const Document = require('../../models/Document');
const User = require('../../models/User');

describe('Document Model Test', () => {

    it('should create & save document successfully', async () => {
        const user = new User({ username: 'docOwner', email: 'doc@test.com', password: 'pw' });
        await user.save();

        const validDoc = new Document({
            tenant: user._id,
            tenantName: 'Doc Owner',
            documentName: 'My Bill.pdf'
            // Schema doesn't have path, size, mimeType etc.
        });
        const savedDoc = await validDoc.save();

        expect(savedDoc._id).toBeDefined();
        expect(savedDoc.documentName).toBe('My Bill.pdf');
        expect(savedDoc.tenant.toString()).toBe(user._id.toString());
    });

    it('should fail if required fields are missing', async () => {
        const docWithoutRequired = new Document({
            date: '2023-01-01'
        });
        let err;
        try {
            await docWithoutRequired.save();
        } catch (error) {
            err = error;
        }
        expect(err).toBeInstanceOf(mongoose.Error.ValidationError);
        expect(err.errors.tenant).toBeDefined();
        expect(err.errors.tenantName).toBeDefined();
        expect(err.errors.documentName).toBeDefined();
    });
});
