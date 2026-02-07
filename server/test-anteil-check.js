/**
 * Test script to verify Anteil Consistency Check
 * Run with: node test-anteil-check.js
 */

require('dotenv').config();
const { processGemini } = require('./services/gemini');

// Sample text with intentional Anteil problems
const testTextWithAnteilProblems = `
Hausgeldabrechnung 2023
Eckenheimer Landstraße 278, 60435 Frankfurt
Eigentümer: Test User
Abrechnungszeitraum: 01.01.2023 - 31.12.2023

Zusammensetzung der Betriebskosten
Kostenart          Gesamtkosten   Verteilt nach    Gesamteinheiten  Ihr Anteil  Ihr Kostenanteil
-------------------------------------------------------------------------------------------
Straßenreinigung      503,64 €    Einheit           16              1 Einh.       31,48 €
Müllabfuhr          2.352,48 €    Einheit           16              1 Einh.      147,03 €
Hausreinigung       2.700,00 €    Einheit           16              1 Einh.      168,75 €
Winterdienst          457,32 €    Einheit           16              1 Einh.       28,58 €
Gartenpflege          186,86 €    Einheit           16              0 Einh.        0,00 €  <-- PROBLEM: Should be 1 Einh!
Allgemeinstrom      1.044,12 €    Wohnfläche       73,27 m²         73,27 m²      57,71 €
Wasserversorgung    4.286,58 €    laut Abrechnung  241,36 €         1 EUR        241,36 €  <-- PROBLEM: Inconsistent!
Wartung Rauchmelder 1.267,10 €    Einheit           16              1 Einh.       79,19 €

Zwischensumme umlagefähig: 923,19 €
Nicht umlagefähige Kosten: 504,02 €
Gesamtsumme: 1.427,21 €

HG-Vorschuss Soll: 1.514,00 €
Abrechnungsspitze: -86,79 € (Guthaben)
`;

async function runTest() {
    console.log("===========================================");
    console.log("TESTING ANTEIL CONSISTENCY CHECK");
    console.log("===========================================\n");
    console.log("Sending test text with intentional Anteil problems...\n");

    try {
        const result = await processGemini(testTextWithAnteilProblems);

        console.log("\n===========================================");
        console.log("TEST RESULTS:");
        console.log("===========================================\n");

        if (result.errors_found && result.errors_found.length > 0) {
            console.log("✅ ANTEIL PROBLEMS DETECTED:");
            result.errors_found.forEach((err, idx) => {
                console.log(`\n${idx + 1}. ${err.item}`);
                console.log(`   Description: ${err.description}`);
                console.log(`   Reported: ${err.reported} | Correct: ${err.correct}`);
            });
        } else {
            console.log("⚠️ No errors detected - the check may need refinement");
        }

        console.log("\n===========================================");
        console.log("EXTRACTED VALUES:");
        console.log("===========================================");
        console.log(JSON.stringify(result.abrechnung_database, null, 2));

    } catch (error) {
        console.error("Test failed:", error.message);
    }
}

runTest();
