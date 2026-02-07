const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const processGemini = async (text, promptType = 'summary') => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    let promptText = `You are an expert Real Estate Auditor. Your task is to perform a rigorous mathematical audit of German "Hausgeldabrechnungen" (Property Management Statements) and return a structured JSON object.

### AUDIT LOGIC & DEFINITIONS:
1.  **Balance Interpretation**: 
    - A negative balance (e.g., -202,55 € or -756,76 €) or labels like "Guthaben," "Erstattung," or "Überdeckung" indicate an excess payment that must be REFUNDED to the owner.
    - A positive balance or the label "Nachzahlung" indicates a debt (additional payment) owed by the owner.
2.  **Planning Discrepancies**: Compare the "Plan/Soll" (Economic Plan/EWP) against "Actual/Ist" (Paid). If the Plan/Soll lists 0,00 € for a category (like heating) but actual costs were incurred and paid, flag this as a planning discrepancy.
3.  **Proportional Verification**: On the detailed cost page (usually Page 3), verify for each row: (Total Building Cost / Total Units or Area) * Unit Share = Unit Cost Anteil.
4.  **Formatting Check**: Flag instances where decimal points are used incorrectly in a German context (e.g., using "." instead of "," for cents).

### JSON STRUCTURE REQUIREMENTS:
Return ONLY a valid JSON object with the following keys:
- "document_info": Format version (2015_Style or 2023_Style) and owner/manager names.
- "first_page_costs": Raw extraction of the summary table.
- "errors_found": Array of mathematical or logic errors (mismatch in distribution or planning).
- "abrechnung_database": Strictly numerical float values for your database.

### JSON STRUCTURE (EXACT):
{
  "document_info": {
    "format_version": "string",
    "verwalter": "string",
    "eigentuemer": "string",
    "unit_location": "string"
  },
  "first_page_costs": {
    "description": "amount_string"
  },
  "errors_found": [
    {
      "item": "string",
      "reported": "string",
      "correct": "string",
      "description": "string",
      "page": integer
    }
  ],
  "abrechnung_database": {
    "betriebskosten_umlagefaehig": 0.00,
    "betriebskosten_nicht_umlagefaehig": 0.00,
    "heizkosten": 0.00,
    "advance_total": 0.00,
    "final_balance": 0.00
  }
}

### EXTRACTION RULES:
- \`advance_total\`: The sum of ALL prepayments (Hausgeld + Heating + Reserves).
- \`final_balance\`: Use a negative float for refunds (Guthaben) and a positive float for debts (Nachzahlung).
- No currency symbols in the \`abrechnung_database\` values.`;

    const fullPrompt = `${promptText}

HIER IST DER TEXT:
<<<
${text}
>>>`;

    const result = await model.generateContent(fullPrompt);
    const response = await result.response;
    const textResponse = response.text();

    // Cleanup markdown formatting if present
    const jsonString = textResponse.replace(/^```json\n|\n```$/g, '').trim();

    const parsed = JSON.parse(jsonString);

    // Debug log to see what Gemini returned
    console.log("--------------------------------------------------");
    console.log("GEMINI RESPONSE:");
    console.log("errors_found:", JSON.stringify(parsed.errors_found, null, 2));
    console.log("--------------------------------------------------");

    return parsed;

  } catch (error) {
    console.error("Gemini Extraction Error:", error);
    throw error;
  }
};

module.exports = { processGemini };