const mongoose = require('mongoose');
const Property = require('../../models/Property');
const User = require('../../models/User');

describe('Property Model Test', () => {

    it('should create & save property successfully', async () => {
        const user = new User({ username: 'propOwner', email: 'owner@test.com', password: 'pw' });
        await user.save();

        const validProperty = new Property({
            name: 'Test Property',
            unitLocation: 'Unit 101',
            owner: user._id,
            miteigentumsanteil: 1000,
            address: {
                street: 'Main St',
                city: 'Berlin',
                postalCode: '10115'
            }
        });
        const savedProperty = await validProperty.save();

        expect(savedProperty._id).toBeDefined();
        expect(savedProperty.name).toBe('Test Property');
        expect(savedProperty.owner.toString()).toBe(user._id.toString());
    });

    it('should fail if required fields are missing', async () => {
        const propertyWithoutRequired = new Property({
            miteigentumsanteil: 50
        });
        let err;
        try {
            await propertyWithoutRequired.save();
        } catch (error) {
            err = error;
        }
        expect(err).toBeInstanceOf(mongoose.Error.ValidationError);
        expect(err.errors.name).toBeDefined();
        expect(err.errors.unitLocation).toBeDefined();
        expect(err.errors.owner).toBeDefined();
    });
});
