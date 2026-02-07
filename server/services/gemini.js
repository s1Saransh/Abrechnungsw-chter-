const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Type-specific prompts for different bill types
const getPromptForBillType = (billType) => {
  // Base structure for Hausgeld/Nebenkosten
  const hausgeldStructure = `
### JSON STRUCTURE (EXACT):
{
  "document_info": {
    "format_version": "string",
    "verwalter": "string",
    "eigentuemer": "string",
    "unit_location": "string",
    "bill_type": "${billType}"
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
}`;

  // Heizkosten-specific structure
  const heizungStructure = `
### JSON STRUCTURE (EXACT):
{
  "document_info": {
    "format_version": "string",
    "verwalter": "string",
    "eigentuemer": "string",
    "unit_location": "string",
    "bill_type": "heizung",
    "abrechnungszeitraum": "string"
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
    "heizkosten_gesamt": 0.00,
    "grundkosten": 0.00,
    "verbrauchskosten": 0.00,
    "warmwasserkosten": 0.00,
    "verbrauchseinheiten": 0.00,
    "preis_pro_einheit": 0.00,
    "advance_total": 0.00,
    "final_balance": 0.00
  }
}

### EXTRACTION RULES FOR HEIZKOSTEN:
- "heizkosten_gesamt": Total heating costs ("Ihre Heizkosten" or "Ihr Anteil an den Gesamtkosten")
- "grundkosten": 30% base costs (look for "30% Grundkosten")
- "verbrauchskosten": 70% consumption costs (look for "70% Verbrauchskosten")
- "warmwasserkosten": Hot water costs if separate
- "verbrauchseinheiten": Consumption units (from "Ihre Einheiten" or meter readings)
- "preis_pro_einheit": Price per unit (usually calculated from Verbrauchskosten / Einheiten)
- "final_balance": The total amount the tenant pays (usually same as heizkosten_gesamt for standalone Heizkosten bills)`;

  switch (billType) {
    case 'heizung':
      return `You are an expert Heating Cost Auditor. Your task is to audit German "Heizkostenabrechnung" (Heating Cost Statements) and detect anomalies.

### CRITICAL: ONLY REPORT ACTUAL ERRORS
The "errors_found" array should ONLY contain ACTUAL ERRORS or PROBLEMS.
DO NOT include:
- Successful verifications ("calculation is correct")
- Confirmations that values are reasonable
- Standard procedures that are working as expected
- **ROUNDING DIFFERENCES less than 1€ or 1%** (these are normal and acceptable)

ONLY include items where something is SIGNIFICANTLY WRONG (difference > 1€ AND > 1%).

### HEATING BILL SPECIFIC CHECKS:
1. **Verbrauchsberechnung (Consumption Calculation)**: Verify that kWh × Preis pro Einheit = Gesamtkosten
2. **Warmwasseranteil**: Check if hot water is calculated separately (usually 30% Grundkosten, 70% Verbrauch)
3. **Verteilerschlüssel**: Verify the distribution key (Miteigentumsanteil, Wohnfläche, or Verbrauchseinheiten)
4. **Ablesewerte**: Check meter readings (Anfang vs Ende) if available
5. **Energiepreise**: Flag unusual price increases compared to typical market rates (>0.15€/kWh for gas is HIGH)
6. **Umlageschlüssel**: Verify 30% Grundkosten to 70% Verbrauchskosten split

### ONLY FLAG THESE AS ERRORS (if difference > 1€ AND > 1%):
- Calculations that DON'T add up correctly by more than 1€
- Price per kWh is unusually high (>0.15€/kWh for gas, >0.35€/kWh for electricity)
- Meter readings that don't match consumption by significant amounts
- 30/70 split that is significantly different from 30/70
- Missing or incorrect values

If everything checks out correctly (within normal rounding tolerance), return an EMPTY errors_found array: []

${heizungStructure}

Return ONLY valid JSON.`;

    case 'energie':
      return `You are an expert Energy Bill Auditor. Your task is to audit German "Energieabrechnungen" (Electricity, Gas, Water bills) and detect anomalies.

### ENERGY BILL SPECIFIC CHECKS:
1. **Zählerstandsprüfung (Meter Reading Check)**: Verify (End reading - Start reading) × Price = Total
2. **Grundgebühr**: Check if base fees are correctly applied
3. **Arbeitspreis**: Verify consumption charges per kWh/m³
4. **Steuern und Abgaben**: Check if taxes and levies are correctly calculated
5. **Abschlagszahlungen**: Verify advance payments match the statement

### COMMON ENERGY ANOMALIES TO FLAG:
- Meter readings don't match consumption
- Price per unit significantly differs from market average
- Double-charged fees
- Missing credits for overpayments
- Unusual spikes in consumption

${hausgeldStructure}

Return ONLY valid JSON.`;

    case 'nebenkosten':
      return `You are an expert Rental Operating Costs Auditor. Your task is to audit German "Nebenkostenabrechnung" (Tenant Operating Cost Statements) and detect anomalies.

### RENTAL NEBENKOSTEN SPECIFIC CHECKS:
1. **Umlagefähigkeit**: Verify only legally allowed costs are charged (§556 BGB)
2. **Verteilerschlüssel**: Check if distribution keys are consistent and fair
3. **Abrechnungszeitraum**: Verify the billing period is exactly 12 months
4. **Vorauszahlungen**: Check if advance payments are correctly credited
5. **Nicht umlagefähige Kosten**: Flag any non-apportionable costs being charged

### COMMON NEBENKOSTEN ANOMALIES TO FLAG:
- Repair costs (Reparaturen) charged as operating costs
- Administrative costs exceeding typical limits
- Vacancy costs charged to tenants
- Incorrect square meter calculations
- Missing cost documentation

${hausgeldStructure}

Return ONLY valid JSON.`;

    default: // hausgeld
      return `You are an expert Real Estate Auditor. Your task is to perform a rigorous mathematical audit of German "Hausgeldabrechnungen" (Property Management Statements) and return a structured JSON object.

### CRITICAL: EXTRACT TENANT'S SHARE, NOT BUILDING TOTALS
There are TWO document formats. Both have a "Gesamtkosten" or "Objekt gesamt" column (building totals) and an "Ihr Anteil" column (tenant's share).
**ALWAYS EXTRACT VALUES FROM THE "IHR ANTEIL" COLUMN** - this is the tenant's actual cost, NOT the building total.

### FORMAT DETECTION:
1. **2015_Style**: Columns "Gesamtkosten" | "Ihr Anteil" - Extract from "Ihr Anteil"
2. **2023_Style**: Columns "Objekt gesamt" | "Ihr Anteil" - Extract from "Ihr Anteil"

### AUDIT LOGIC & DEFINITIONS:
1. **Balance Interpretation**: Negative = Guthaben (refund), Positive = Nachzahlung (debt)
2. **Planning Discrepancies**: Compare Plan/Soll vs Actual/Ist
3. **Proportional Verification**: Verify cost distributions
4. **Anteil Consistency**: Check if "Ihr Anteil" values are consistent

${hausgeldStructure}

Return ONLY valid JSON.`;
  }
};

const processGemini = async (text, billType = 'hausgeld') => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const promptText = getPromptForBillType(billType);
    console.log("Using prompt for bill type:", billType);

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