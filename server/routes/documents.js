const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Document = require('../models/Document');
const User = require('../models/User');
const Bill = require('../models/Bill');
const { processDocument, extractDateFromText } = require('../services/ocrService');
const { processGemini } = require('../services/gemini');
const multer = require('multer');
const path = require('path');
const fs = require('fs');


// Multer Setup
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const dir = './uploads';
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        cb(null, 'uploads/');
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const upload = multer({ storage: storage });

// @route   POST api/documents/upload
// @desc    Upload a document and process it
// @access  Private
router.post('/upload', auth, upload.single('file'), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: 'No file uploaded' });
    }

    // Get bill type and property from request
    const billType = req.body.billType || 'hausgeld';
    const propertyId = req.body.propertyId || null;
    console.log("Processing bill type:", billType, "Property:", propertyId);

    // Check for duplicate document
    const existingDoc = await Document.findOne({
        tenant: req.user.id,
        documentName: req.file.originalname
    });

    if (existingDoc) {
        // Cleanup file if duplicate
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
        return res.status(409).json({ message: 'Duplicate document: A file with this name already exists.' });
    }

    try {
        // 1. OCR Processing
        console.log(`Starting OCR for file: ${req.file.path}`);

        const { fullText, pages } = await processDocument(req.file.path);
        console.log("--------------------------------------------------");
        console.log("OCR OUTPUT (First 500 chars):");
        console.log(fullText.substring(0, 500));
        console.log("--------------------------------------------------");

        // 2. Extract Date
        const extractedData = extractDateFromText(fullText);

        // Fetch User to get name
        const user = await User.findById(req.user.id);


        // 3. Gemini Processing (Unified Bill Extraction)
        // We now send the full text (or first few pages) to Gemini with a unified prompt
        // Using "pages[0]" might be limiting if the bill is long. 
        // Better to concat early pages or send fullText if reasonable length.
        // For now, let's stick to the pattern of using extracted text.
        // Let's use fullText if available, otherwise join first 3 pages.

        let extractionText = fullText;
        if (!extractionText || extractionText.length < 100) {
            extractionText = pages.slice(0, 3).join('\n\n');
        }

        let geminiResult = null;
        try {
            geminiResult = await processGemini(extractionText, billType);
        } catch (geminiError) {
            console.error("Gemini Unified Extraction Failed:", geminiError.message);
        }

        // 4. Save Document
        const newDoc = new Document({
            tenant: req.user.id,
            tenantName: user.username,
            documentName: req.file.originalname,
            date: extractedData.date || null,
            pages: pages.slice(0, 5),
            property: propertyId // Save property link
        });
        const savedDoc = await newDoc.save();

        // 5. Save Bill & Handle Response
        let savedBill = null;
        let responsePayload = {
            document: savedDoc,
            bill: null,
            message: "File uploaded successfully.",
            errors: []
        };

        if (geminiResult) {
            // Check for errors found by Gemini (Auditor Prompt)
            if (geminiResult.errors_found && geminiResult.errors_found.length > 0) {
                responsePayload.message = "Errors found during audit. Please check details.";
                responsePayload.errors = geminiResult.errors_found;
            } else if (geminiResult.errors && geminiResult.errors.length > 0) {
                // Fallback for previous prompt format
                responsePayload.message = "Errors found during analysis. Please check details.";
                responsePayload.errors = geminiResult.errors;
            } else {
                responsePayload.message = "All clear - Document processed and audited successfully.";
            }

            // Save the bill if data exists
            // User renamed 'abrechnung' to 'abrechnung_database' in the prompt
            const billData = geminiResult.abrechnung_database || geminiResult.abrechnung;

            if (billData) {
                const billPayload = {
                    document: savedDoc._id,
                    tenant: req.user.id,
                    abrechnung: billData,
                    document_info: geminiResult.document_info, // Save new document info
                    anomalies: geminiResult.errors_found || [], // Map new errors structure
                    billType: billType, // Store the bill type for comparison
                    property: propertyId // Save property link
                };

                try {
                    const newBill = new Bill(billPayload);
                    savedBill = await newBill.save();
                    responsePayload.bill = savedBill;

                    // ==========================================
                    // AUTOMATIC YEAR-OVER-YEAR COMPARISON
                    // ==========================================
                    // Find the most recent previous bill for this tenant OF THE SAME TYPE
                    // Filter by Property if available
                    const query = {
                        tenant: req.user.id,
                        _id: { $ne: savedBill._id }, // Exclude current bill
                        billType: billType // Only compare with same bill type
                    };

                    if (propertyId) {
                        query.property = propertyId;
                    }

                    const previousBill = await Bill.findOne(query).sort({ createdAt: -1 }).lean();

                    console.log(`Looking for previous ${billType} bill for comparison... Property: ${propertyId}`);
                    console.log(`Found previous bill:`, previousBill ? previousBill._id : 'None');

                    if (previousBill && previousBill.abrechnung && billData) {
                        console.log("--------------------------------------------------");
                        console.log("AUTO-COMPARING with previous bill:", previousBill._id);

                        const yearOverYearAnalysis = [];
                        const currentAbrechnung = billData;
                        const previousAbrechnung = previousBill.abrechnung;

                        // Compare fields based on bill type
                        let fieldsToCompare;
                        if (billType === 'heizung') {
                            // Heizkosten-specific fields
                            fieldsToCompare = [
                                'heizkosten_gesamt',
                                'grundkosten',
                                'verbrauchskosten',
                                'warmwasserkosten',
                                'verbrauchseinheiten',
                                'final_balance'
                            ];
                            console.log("Using Heizkosten comparison fields");
                        } else {
                            // Default: Hausgeld/Nebenkosten fields
                            fieldsToCompare = [
                                'betriebskosten_umlagefaehig',
                                'betriebskosten_nicht_umlagefaehig',
                                'heizkosten',
                                'advance_total',
                                'final_balance'
                            ];
                        }

                        for (const field of fieldsToCompare) {
                            let comparisonPrevValue = parseFloat(previousAbrechnung[field]) || 0;
                            const comparisonCurrValue = parseFloat(currentAbrechnung[field]) || 0;

                            // BACKWARD COMPATIBILITY: Map legacy fields if new fields are 0/missing
                            if (billType === 'heizung' && comparisonPrevValue === 0) {
                                if (field === 'heizkosten_gesamt' && previousAbrechnung.heizkosten) {
                                    comparisonPrevValue = parseFloat(previousAbrechnung.heizkosten);
                                }
                                // Legacy bills didn't have detailed breakdown, so we can't map grundkosten/verbrauchskosten
                                // But we can at least compare the totals
                            }

                            // Skip if both values are 0 or very small
                            if (Math.abs(comparisonPrevValue) < 0.01 && Math.abs(comparisonCurrValue) < 0.01) continue;

                            // Calculate deviation percentage
                            let deviationPercent = 0;

                            // If previous value is 0 (and it's a new field that didn't exist before), 
                            // we shouldn't flag it as a 100% increase error implies it went from 0 to X.
                            // Instead we mark it as "New Data" or just show values without flag.
                            const isNewField = comparisonPrevValue === 0 && comparisonCurrValue > 0;

                            if (!isNewField) {
                                if (comparisonPrevValue !== 0) {
                                    deviationPercent = ((comparisonCurrValue - comparisonPrevValue) / Math.abs(comparisonPrevValue)) * 100;
                                }
                            }

                            // Only flag if:
                            // 1. It's NOT a new field (comparisonPrevValue != 0)
                            // 2. Deviation is > 10%
                            const flagged = !isNewField && Math.abs(deviationPercent) > 10;

                            yearOverYearAnalysis.push({
                                category: field.replace(/_/g, ' '),
                                previousYear: comparisonPrevValue,
                                currentYear: comparisonCurrValue,
                                deviationPercent: isNewField ? null : Math.round(deviationPercent * 100) / 100, // Null for new fields
                                flagged
                            });

                            if (flagged) {
                                console.log(`⚠️ FLAGGED: ${field} - ${deviationPercent.toFixed(1)}% deviation`);
                            }
                        }

                        // Update the saved bill with comparison results
                        if (yearOverYearAnalysis.length > 0) {
                            savedBill = await Bill.findByIdAndUpdate(
                                savedBill._id,
                                { yearOverYearAnalysis },
                                { new: true }
                            );
                            responsePayload.bill = savedBill;
                            responsePayload.yearOverYearComparison = yearOverYearAnalysis;
                            console.log("Year-over-year analysis saved:", yearOverYearAnalysis.length, "categories compared");
                        }
                        console.log("--------------------------------------------------");
                    } else {
                        console.log("No previous bill found for comparison (first bill for this tenant)");
                    }
                    // ==========================================

                } catch (saveErr) {
                    console.error("Error saving bill to DB:", saveErr);
                    responsePayload.errors.push("Database error saving bill details.");
                }
            }
        } else {
            responsePayload.message = "Could not analyze document contents.";
        }

        // Cleanup: Delete the file after processing
        if (fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }

        res.json(responsePayload);

    } catch (err) {
        console.error('Upload processing error:', err);
        // Attempt to clean up file if it exists and error occurred
        if (req.file && fs.existsSync(req.file.path)) {
            try {
                fs.unlinkSync(req.file.path);
            } catch (cleanupErr) {
                console.error('Failed to cleanup file after error:', cleanupErr);
            }
        }
        res.status(500).send('Server Error during processing');
    }
});

// @route   GET api/documents
// @desc    Get all documents for logged in user
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        let query = {};
        if (req.user.role === 'admin' || req.user.role === 'property_manager') {
            query = {};
            // Allow admin to filter by property or tenant
            if (req.query.property) {
                query.property = req.query.property;
            }
            if (req.query.tenant) {
                query.tenant = req.query.tenant;
            }
        } else {
            query = { tenant: req.user.id };
            // Allow tenant to filter by their own property
            if (req.query.property) {
                query.property = req.query.property;
            }
        }

        const docs = await Document.find(query).sort({ uploadDate: -1 }).lean();

        // Fetch associated bills for each document
        const docsWithBills = await Promise.all(docs.map(async (doc) => {
            const bill = await Bill.findOne({ document: doc._id }).lean();
            return { ...doc, bill };
        }));

        res.json(docsWithBills);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET api/documents/:id
// @desc    Get specific document
// @access  Private
router.get('/:id', auth, async (req, res) => {
    try {
        const doc = await Document.findById(req.params.id).lean();
        if (!doc) return res.status(404).json({ message: 'Document not found' });

        // Check permission
        if (doc.tenant.toString() !== req.user.id && req.user.role === 'tenant') {
            return res.status(401).json({ message: 'Not authorized' });
        }

        const bill = await Bill.findOne({ document: doc._id }).lean();

        res.json({ ...doc, bill });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   DELETE api/documents/:id
// @desc    Delete a document and its associated bill
// @access  Private
router.delete('/:id', auth, async (req, res) => {
    try {
        const doc = await Document.findById(req.params.id);

        if (!doc) {
            return res.status(404).json({ message: 'Document not found' });
        }

        // Check user
        if (doc.tenant.toString() !== req.user.id && req.user.role !== 'admin' && req.user.role !== 'property_manager') {
            return res.status(401).json({ message: 'User not authorized' });
        }

        // Delete associated bill
        await Bill.findOneAndDelete({ document: doc._id });

        // Delete document
        await Document.findByIdAndDelete(req.params.id);

        res.json({ message: 'Document removed' });
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ message: 'Document not found' });
        }
        res.status(500).send('Server Error');
    }
});

// @route   POST /api/documents/compare
// @desc    Compare two bills for year-over-year analysis
// @access  Private
router.post('/compare', auth, async (req, res) => {
    const { currentBillId, previousBillId } = req.body;

    if (!currentBillId || !previousBillId) {
        return res.status(400).json({ message: 'Both currentBillId and previousBillId are required' });
    }

    try {
        const currentBill = await Bill.findById(currentBillId);
        const previousBill = await Bill.findById(previousBillId);

        if (!currentBill || !previousBill) {
            return res.status(404).json({ message: 'One or both bills not found' });
        }

        // Check permission
        if (currentBill.tenant.toString() !== req.user.id &&
            req.user.role !== 'admin' &&
            req.user.role !== 'property_manager') {
            return res.status(401).json({ message: 'Not authorized' });
        }

        const currentBillType = currentBill.billType || 'hausgeld';
        const previousBillType = previousBill.billType || 'hausgeld';

        if (currentBillType !== previousBillType) {
            return res.status(400).json({
                message: `Comparison mismatch: Cannot compare ${currentBillType} with ${previousBillType}`
            });
        }

        // Compare abrechnung fields
        const comparison = [];
        // Determine comparison fields based on bill type
        let abrechnungFields = [];

        if (currentBillType === 'heizung') {
            abrechnungFields = [
                'heizkosten_gesamt',
                'grundkosten',
                'verbrauchskosten',
                'warmwasserkosten',
                'verbrauchseinheiten',
                'final_balance'
            ];
        } else if (currentBillType === 'energie') {
            abrechnungFields = [
                'verbrauchskosten',
                'grundkosten',
                'verbrauchseinheiten',
                'advance_total',
                'final_balance'
            ];
        }
        else {
            // Default Hausgeld / Nebenkosten
            abrechnungFields = [
                'betriebskosten_umlagefaehig',
                'betriebskosten_nicht_umlagefaehig',
                'heizkosten',
                'advance_total',
                'final_balance'
            ];
        }

        for (const field of abrechnungFields) {
            const currentValue = currentBill.abrechnung?.[field] || 0;
            const previousValue = previousBill.abrechnung?.[field] || 0;

            let deviationPercent = 0;
            if (previousValue !== 0) {
                deviationPercent = ((currentValue - previousValue) / Math.abs(previousValue)) * 100;
            } else if (currentValue !== 0) {
                deviationPercent = 100; // New cost that didn't exist before
            }

            const flagged = Math.abs(deviationPercent) > 10;

            comparison.push({
                category: field.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
                previousYear: previousValue,
                currentYear: currentValue,
                deviationPercent: Math.round(deviationPercent * 100) / 100,
                flagged
            });
        }

        // Save comparison results to current bill
        currentBill.yearOverYearAnalysis = comparison;
        await currentBill.save();

        res.json({
            message: 'Comparison completed',
            currentBillId,
            previousBillId,
            comparison,
            flaggedCount: comparison.filter(c => c.flagged).length
        });

    } catch (err) {
        console.error('Comparison Error:', err.message);
        res.status(500).send('Server Error');
    }
});

// @route   DELETE api/documents/:id/anomalies/:index
// @desc    Remove an anomaly from a document's bill
// @access  Private
router.delete('/:id/anomalies/:index', auth, async (req, res) => {
    try {
        const docId = req.params.id;
        const index = parseInt(req.params.index);

        const bill = await Bill.findOne({ document: docId });
        if (!bill) return res.status(404).json({ message: 'Bill not found' });

        if (!bill.anomalies || index < 0 || index >= bill.anomalies.length) {
            return res.status(400).json({ message: 'Invalid anomaly index' });
        }

        bill.anomalies.splice(index, 1);

        // If no anomalies left, update status? Maybe not necessary, but good to check.
        if (bill.anomalies.length === 0 && bill.status === 'error') {
            bill.status = 'analyzed'; // Or 'reviewed'?
        }

        await bill.save();

        // Return updated document with bill
        const doc = await Document.findById(docId).lean();

        // We need to fetch the updated bill again or construct it?
        // Actually, we modified 'bill' object in memory (and saved).
        // Return structured response as expected by frontend: { ...doc, bill }
        res.json({ ...doc, bill });

    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
