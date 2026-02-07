const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const processGemini = async (text, promptType = 'summary') => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    let promptText = `You are an expert Real Estate Auditor. Your task is to perform a rigorous mathematical audit of German "Hausgeldabrechnungen" (Property Management Statements) and return a structured JSON object.

### CRITICAL: EXTRACT TENANT'S SHARE, NOT BUILDING TOTALS
There are TWO document formats. Both have a "Gesamtkosten" or "Objekt gesamt" column (building totals) and an "Ihr Anteil" column (tenant's share).
**ALWAYS EXTRACT VALUES FROM THE "IHR ANTEIL" COLUMN** - this is the tenant's actual cost, NOT the building total.

Example:
- Wrong: Gesamtkosten = 37.262,48 € (this is the whole building)
- Correct: Ihr Anteil = 1.996,85 € (this is what the tenant pays)

### FORMAT DETECTION:
1. **2015_Style**: Columns "Gesamtkosten" | "Ihr Anteil" - Extract from "Ihr Anteil"
2. **2023_Style**: Columns "Objekt gesamt" | "Ihr Anteil" - Extract from "Ihr Anteil"

### AUDIT LOGIC & DEFINITIONS:
1.  **Balance Interpretation**: 
    - A negative balance (e.g., -202,55 € or -756,76 €) or labels like "Guthaben," "Erstattung," or "Überdeckung" indicate an excess payment that must be REFUNDED to the owner.
    - A positive balance or the label "Nachzahlung" indicates a debt (additional payment) owed by the owner.
2.  **Planning Discrepancies**: Compare the "Plan/Soll" (Economic Plan/EWP) against "Actual/Ist" (Paid). If the Plan/Soll lists 0,00 € for a category (like heating) but actual costs were incurred and paid, flag this as a planning discrepancy.
3.  **Proportional Verification**: On the detailed cost page, verify calculations using the tenant's share formula.
4.  **Formatting Check**: Flag instances where decimal points are used incorrectly in a German context.
5.  **ANTEIL CONSISTENCY CHECK (CRITICAL)**: 
    - Look at the "Ihr Anteil" or "Einheit" column showing the tenant's unit share (e.g., "1 Einh.", "1/16", "63,00 MEA").
    - For rows using "Einheit" distribution, the tenant's share should be CONSISTENT (e.g., always "1 Einh." if there are 16 units).
    - If a row shows "Ihr Anteil = 1" but it should be different based on the "Gesamteinheiten" (total units), FLAG THIS AS AN ERROR.
    - Example ERROR: If Gesamteinheiten = 16 and Ihr Anteil shows "1" instead of "1/16", this is WRONG.
    - Also flag if the unit share differs unexpectedly between similar cost categories (e.g., most show "1 Einh." but one shows "0,00 EUR").

### JSON STRUCTURE REQUIREMENTS:
Return ONLY a valid JSON object with the following keys:
- "document_info": Format version (2015_Style or 2023_Style) and owner/manager names.
- "first_page_costs": Raw extraction of the summary table.
- "errors_found": Array of mathematical or logic errors (mismatch in distribution or planning).
- "abrechnung_database": Strictly numerical float values - ALWAYS FROM "IHR ANTEIL" COLUMN.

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

### EXTRACTION RULES FOR abrechnung_database:
- **IMPORTANT**: All values must be from the "Ihr Anteil" column, NOT "Objekt gesamt" or "Gesamtkosten"
- \`betriebskosten_umlagefaehig\`: Tenant's share of "Summe umlagefähig (Mieter)" or similar
- \`betriebskosten_nicht_umlagefaehig\`: Tenant's share of "Summe nicht umlagefähig (Mieter)" or similar
- \`heizkosten\`: Tenant's share of heating costs (Heizkosten, Warmwasser)
- \`advance_total\`: The sum of ALL prepayments (HG-Vorschuss Soll) - this is what tenant already paid
- \`final_balance\`: Use a negative float for refunds (Guthaben/Überdeckung) and a positive float for debts (Nachzahlung)
- No currency symbols in the values.`;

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
    if (parsed.abrechnung_database) {
      console.log("abrechnung_database (Ihr Anteil values):", JSON.stringify(parsed.abrechnung_database, null, 2));
    }
    console.log("--------------------------------------------------");

    return parsed;

  } catch (error) {
    console.error("Gemini Extraction Error:", error);
    throw error;
  }
};

module.exports = { processGemini };