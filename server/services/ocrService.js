const Tesseract = require('tesseract.js');
const path = require('path');

const fs = require('fs');
const pdfParse = require('pdf-parse');

const puppeteer = require('puppeteer');

const processDocument = async (filePath) => {
    try {
        const fileExtension = path.extname(filePath).toLowerCase();

        if (fileExtension === '.pdf') {
            const dataBuffer = fs.readFileSync(filePath);
            let pageTexts = [];

            let pageCounter = 0;
            const MAX_PAGES = 4;

            // Custom render to extract per-page text with Visual Sorting
            const options = {
                pagerender: async function (pageData) {
                    pageCounter++;
                    if (pageCounter > MAX_PAGES) {
                        return "";
                    }

                    const textContent = await pageData.getTextContent();
                    const items = textContent.items.filter(item => item.str.trim().length > 0);

                    // Group items into lines based on Y-coordinate (with tolerance)
                    const lines = [];
                    const Y_TOLERANCE = 5; // Tolerance for grouping items into the same line

                    for (const item of items) {
                        const y = item.transform[5];
                        // Find an existing line that matches Y within tolerance
                        const line = lines.find(l => Math.abs(l.y - y) < Y_TOLERANCE);
                        if (line) {
                            line.items.push(item);
                        } else {
                            lines.push({ y, items: [item] });
                        }
                    }

                    // Sort lines from Top to Bottom (Y descending)
                    lines.sort((a, b) => b.y - a.y);

                    let pageText = "";
                    for (const line of lines) {
                        // Sort items within the line from Left to Right (X ascending)
                        line.items.sort((a, b) => a.transform[4] - b.transform[4]);

                        // Join items with a space
                        const lineStr = line.items.map(i => i.str).join(' ');
                        pageText += lineStr + '\n';
                    }

                    pageTexts.push(pageText);
                    return pageText;
                }
            }

            const data = await pdfParse(dataBuffer, options);

            // Check if we got text
            // Enhanced Validation: Must have substantial length AND keywords to trust logical extraction
            const extractedFullText = data.text || "";
            const minLength = 100;
            const keywords = ['abrechnung', 'kosten', 'betrag', 'eur', '€', 'wohnung', 'anteil', 'heizung', 'warmwasser', 'gesamt'];

            const hasSubstantialText = extractedFullText.length > minLength;
            const hasKeywords = keywords.some(k => extractedFullText.toLowerCase().includes(k));

            if (hasSubstantialText && hasKeywords) {
                return { fullText: extractedFullText, pages: pageTexts };
            }

            console.log(`Text Extraction Failed Validation: Length=${extractedFullText.length}, HasKeywords=${hasKeywords}`);
            // Fallthrough to Image OCR logic below

            console.log("Detecting Scanned PDF (insufficient text). Switching to Puppeteer Image OCR...");
            const FALLBACK_MAX_PAGES = 4;
            const images = await convertPdfToImages(filePath, FALLBACK_MAX_PAGES);

            let scannedPages = [];
            let fullText = "";
            for (let i = 0; i < images.length; i++) {
                // console.log(`OCR Processing Page ${i + 1}/${images.length}...`);
                const base64Data = images[i].split(',')[1];
                const result = await Tesseract.recognize(
                    Buffer.from(base64Data, 'base64'),
                    'deu'
                );
                scannedPages.push(result.data.text);
                fullText += `\n\n--- Page ${i + 1} ---\n\n` + result.data.text;
            }
            return { fullText: fullText, pages: scannedPages };

        } else {
            // Assume image for other extensions
            const result = await Tesseract.recognize(
                filePath,
                'deu'
                // { logger: m => console.log(m) } // Silent mode
            );
            return { fullText: result.data.text, pages: [result.data.text] };
        }
    } catch (error) {
        console.error('OCR/Extraction Error:', error);
        throw error;
    }
};

const convertPdfToImages = async (filePath) => {
    // console.log("Launching Puppeteer...");
    const browser = await puppeteer.launch({
        headless: "new",
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    const page = await browser.newPage();

    // Read PDF as Base64 to pass to browser
    const pdfData = fs.readFileSync(filePath).toString('base64');
    // console.log("Rendering PDF pages to images in headless browser...");

    const resultImages = await page.evaluate(async (pdfBase64) => {
        // Dynamically load PDF.js in the browser context
        await new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });

        // Set worker (must match lib version)
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

        const loadingTask = window.pdfjsLib.getDocument({ data: atob(pdfBase64) });
        const pdf = await loadingTask.promise;
        const imgs = [];

        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const viewport = page.getViewport({ scale: 2.0 }); // Higher scale for better OCR
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');
            canvas.height = viewport.height;
            canvas.width = viewport.width;

            await page.render({ canvasContext: context, viewport: viewport }).promise;
            imgs.push(canvas.toDataURL('image/png'));
        }
        return imgs;
    }, pdfData);

    await browser.close();
    // console.log(`Puppeteer finished. Got ${resultImages.length} page images.`);
    return resultImages;
};

const extractDateFromText = (text) => {

    const data = {};


    const dateMatch = text.match(/(\d{2}\.\d{2}\.\d{4})/);
    if (dateMatch) data.date = dateMatch[1];

    return data;
};

module.exports = { processDocument, extractDateFromText };
