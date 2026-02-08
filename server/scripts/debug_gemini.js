const mongoose = require('mongoose');
const Document = require('../models/Document');
const { processGemini } = require('../services/gemini');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const debugGeminiExtraction = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB Connected');

        const docs = await Document.find().sort({ uploadDate: -1 }).limit(1);
        if (docs.length === 0) {
            console.log('No documents found.');
            return;
        }

        const doc = docs[0];
        console.log(`Processing Document: ${doc.documentName}`);

        // Construct text like documents.js does
        let extractionText = doc.pages.join('\n\n');
        if (!extractionText || extractionText.length < 100) {
            console.log("Text too short");
            return;
        }

        // Take first 3 pages if long, similar to logic in documents.js (which slices pages array)
        // documents.js: if (!extractionText || extractionText.length < 100) extractionText = pages.slice(0, 3).join('\n\n'); 
        // Wait, documents.js logic is: 
        // const { fullText, pages } = await processDocument(req.file.path);
        // let extractionText = fullText;
        // if (!extractionText || extractionText.length < 100) { extractionText = pages.slice(0, 3).join('\n\n'); }

        // In DB we store `pages`. We don't store `fullText` explicitly unless we reconstruct it.
        // So let's use the pages.
        extractionText = doc.pages.slice(0, 3).join('\n\n');

        console.log(`Text Length: ${extractionText.length}`);

        console.log("Calling Gemini...");
        const result = await processGemini(extractionText, 'hausgeld');

        console.log("Gemini Result:", JSON.stringify(result, null, 2));

    } catch (err) {
        console.error('Gemini Debug Error:', err);
    } finally {
        await mongoose.disconnect();
    }
};

debugGeminiExtraction();
