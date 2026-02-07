const mongoose = require('mongoose');
const Bill = require('../../models/Bill');

describe('Bill Model Test', () => {

    it('should create & save bill successfully', async () => {
        const validBill = new Bill({
            document: new mongoose.Types.ObjectId(),
            tenant: new mongoose.Types.ObjectId(),
            year: 2023,
            billType: 'heizung',
            abrechnung: {
                heizkosten_gesamt: 1000,
                final_balance: 50
            }
        });
        const savedBill = await validBill.save();

        expect(savedBill._id).toBeDefined();
        expect(savedBill.billType).toBe('heizung');
        expect(savedBill.abrechnung.heizkosten_gesamt).toBe(1000);
    });

    it('should fail if required fields are missing', async () => {
        const billWithoutRequiredField = new Bill({
            // Missing 'document' and 'tenant'
            year: 2023
        });
        let err;
        try {
            await billWithoutRequiredField.save();
        } catch (error) {
            err = error;
        }
        expect(err).toBeInstanceOf(mongoose.Error.ValidationError);
        expect(err.errors.document).toBeDefined();
        expect(err.errors.tenant).toBeDefined();
    });

    it('should default billType to hausgeld if not provided', async () => {
        const bill = new Bill({
            document: new mongoose.Types.ObjectId(),
            tenant: new mongoose.Types.ObjectId(),
            year: 2023
        });
        const savedBill = await bill.save();
        expect(savedBill.billType).toBe('hausgeld');
    });
});
