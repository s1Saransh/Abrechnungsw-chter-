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

    // Get bill type from request (default to 'hausgeld')
    const billType = req.body.billType || 'hausgeld';
    console.log("Processing bill type:", billType);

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
            pages: pages.slice(0, 5)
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
                    billType: billType // Store the bill type for comparison
                };

                // Mapping to likely Schema fields (based on previous code)
                // "betriebskosten_umlagefaehig" -> likely needs to go into 'betriebskosten.summe_umlagefaehig' etc so the frontend works?
                // The user explicitly asked for "save as abrecnung". 
                // If the schema is strict, we might need to modify it. 
                // Let's assume the Bill model has an 'abrechnung' field or is flexible (Mixed type).
                // Or I can update the Bill model in a separate step if this fails.

                try {
                    const newBill = new Bill(billPayload);
                    savedBill = await newBill.save();
                    responsePayload.bill = savedBill;

                    // ==========================================
                    // AUTOMATIC YEAR-OVER-YEAR COMPARISON
                    // ==========================================
                    // Find the most recent previous bill for this tenant OF THE SAME TYPE
                    const previousBill = await Bill.findOne({
                        tenant: req.user.id,
                        _id: { $ne: savedBill._id }, // Exclude current bill
                        billType: billType // Only compare with same bill type
                    }).sort({ createdAt: -1 }).lean();

                    console.log(`Looking for previous ${billType} bill for comparison...`);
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
                            const prevValue = parseFloat(previousAbrechnung[field]) || 0;
                            const currValue = parseFloat(currentAbrechnung[field]) || 0;

                            // Skip if both values are 0 or very small
                            if (Math.abs(prevValue) < 0.01 && Math.abs(currValue) < 0.01) continue;

                            // Calculate deviation percentage
                            let deviationPercent = 0;
                            if (prevValue !== 0) {
                                deviationPercent = ((currValue - prevValue) / Math.abs(prevValue)) * 100;
                            } else if (currValue !== 0) {
                                deviationPercent = 100; // New cost appeared
                            }

                            const flagged = Math.abs(deviationPercent) > 10;

                            yearOverYearAnalysis.push({
                                category: field.replace(/_/g, ' '),
                                previousYear: prevValue,
                                currentYear: currValue,
                                deviationPercent: Math.round(deviationPercent * 100) / 100,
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
        } else {
            query = { tenant: req.user.id };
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

        // Compare abrechnung fields
        const comparison = [];
        const abrechnungFields = [
            'betriebskosten_umlagefaehig',
            'betriebskosten_nicht_umlagefaehig',
            'heizkosten',
            'advance_total',
            'final_balance'
        ];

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

module.exports = router;
