const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Type-specific prompts for different bill types
const getPromptForBillType = (billType) => {
  // Common rules for all bill types
  const commonRules = `
### CRITICAL: NUMBER FORMATTING & CURRENCY
- **GERMAN NUMBER FORMAT**: Use comma (,) for decimals and dot (.) for thousands separator.
  - Example: "1.234,56" is 1234.56
  - Example: "1,23" is 1.23
- **CURRENCY SYMBOLS**: IGNORE currency symbols (€, EUR) when extracting values.
- **CLEAN VALUES**: The "reported" and "correct" fields in "errors_found" should contain the raw string from the document (e.g. "1.234,56 €"), but the numerical comparison must be done correctly.
- **FALSE POSITIVES**: DO NOT flag a value as an error just because it has a currency symbol. Only flag if the NUMBER itself is wrong.
- **NO PHANTOM ERRORS**: If the "reported" value and "correct" value are mathematically equivalent (e.g. "-868,68" vs "-868.68"), DO NOT REPORT IT.
- **IDENTICAL VALUES**: If "reported" string equals "correct" string, IT IS NOT AN ERROR. Return it ONLY if there is a genuine discrepancy.
- **TOLERANCE**: Ignore differences less than 1.00 € (rounding differences). Only report significant discrepancies.
- **DECIMAL SEPARATOR**: Do not confuse 2,41 with 241.
- **TRUST THE DOCUMENT**: If the document explicitly printed "241" (with no comma), assume it is 241.00. DO NOT flag it as "missing decimal separator" just because you expect 2,41. Only flag if it causes a sum mismatch.`;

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

${commonRules}

### CRITICAL: ONLY REPORT ACTUAL ERRORS
The \"errors_found\" array should ONLY contain ACTUAL ERRORS or PROBLEMS.

**ABSOLUTELY DO NOT INCLUDE:**
- Successful verifications (\"calculation is correct\", \"No error\", \"is correct\")
- Confirmations that values match
- Statements saying something is working correctly
- Items where reported value equals correct value
- **ROUNDING DIFFERENCES less than 1€ or 1%** (these are normal and acceptable)
- Items with descriptions containing \"correct\", \"No error\", \"verified\", \"matches\"

**ONLY INCLUDE items where:**
- The reported value is SIGNIFICANTLY DIFFERENT from the correct value (difference > 1€ AND > 1%)
- There is an ACTUAL MATHEMATICAL ERROR

If a calculation is CORRECT, DO NOT add it to errors_found. Leave errors_found as an EMPTY ARRAY [].
If everything checks out, return: \"errors_found\": []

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
      return `You are an expert German Energy Bill Auditor (KALO, Techem, ista style). Your task is to audit comprehensive "Energieabrechnungen" that include heating, water, and fuel costs.

${commonRules}

### JSON STRUCTURE FOR ENERGIE BILLS:
{
  "document_info": {
    "format_version": "string",
    "verwalter": "string (e.g. KALO, Techem, ista)",
    "eigentuemer": "string",
    "unit_location": "string (Liegenschaft address)",
    "abrechnungseinheit": "string",
    "abrechnungszeitraum": "string (e.g. 01.01.2023 - 31.12.2023)",
    "nutzungszeitraum": "string",
    "bill_type": "energie"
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
    "brennstoffkosten": 0.00,
    "brennstoff_menge_kwh": 0.00,
    "heizkosten_gesamt": 0.00,
    "warmwasserkosten": 0.00,
    "kaltwasserkosten": 0.00,
    "niederschlagswasser": 0.00,
    "abrechnungsservice": 0.00,
    "co2_kostenanteil": 0.00,
    "nutzerbezogene_kosten": 0.00,
    "gesamtkosten_liegenschaft": 0.00,
    "ihr_kostenanteil": 0.00,
    "vorauszahlungen": 0.00,
    "final_balance": 0.00
  }
}

### EXTRACTION RULES FOR KALO/TECHEM ENERGY BILLS:
- "brennstoffkosten": Gas/Oil fuel costs (look for "Brennstoffkosten", "Erdgas", "+ Rechnung")
- "brennstoff_menge_kwh": Total kWh consumed (look for "Menge" or "Mengenangabe in kWh")
- "heizkosten_gesamt": "Zu verteilende Kosten für Heizung und Wassererwärmung"
- "warmwasserkosten": "Kosten nur für Warmwasser" (Miete Messanlage)
- "kaltwasserkosten": "Zu verteilende Kosten für Kaltwasser" (includes Abwasser + Kaltwasser + service)
- "niederschlagswasser": "Zu verteilende Kosten für Niederschlagswasser"
- "abrechnungsservice": Service fees for billing
- "co2_kostenanteil": CO2 cost allocation (usually negative = credit from landlord's share)
- "nutzerbezogene_kosten": User-specific costs
- "gesamtkosten_liegenschaft": Total property costs
- "ihr_kostenanteil": YOUR share (tenant's portion) - this is the key number!
- "final_balance": Same as ihr_kostenanteil for standalone energy bills

### CRITICAL CALCULATIONS TO VERIFY:
1. **Brennstoffkosten**: Menge (kWh) × Preis pro kWh should equal the Brennstoffkosten total
2. **Heizkosten + Warmwasser**: Should add up to "Aufgegebene Kosten für Heizung und Wassererwärmung"
3. **CO2-Kostenanteil**: Vermieter pays 35-50% based on building efficiency, verify the percentage matches
4. **Kaltwasser**: Abwasser + Kaltwasser + Service + Miete should equal "Zu verteilende Kosten für Kaltwasser"
5. **Sum Check**: All "Zu verteilende Kosten" categories should sum to "Gesamtkosten der Liegenschaft"

### ONLY FLAG ACTUAL ERRORS (difference > 1€ AND > 1%):
- Calculation mistakes in subtotals
- Wrong CO2 percentage applied
- Meter readings that don't match consumption
- Duplicate charges
- If everything is correct, return: "errors_found": []

Return ONLY valid JSON.`;



    case 'nebenkosten':
      return `You are an expert German Rental Nebenkosten Auditor. Your task is to audit "Nebenkostenabrechnung" (Tenant Operating Cost Statements) for rental apartments and detect calculation errors.

${commonRules}

### JSON STRUCTURE FOR NEBENKOSTEN:
{
  "document_info": {
    "format_version": "string",
    "verwalter": "string (landlord or property manager)",
    "eigentuemer": "string (tenant name)",
    "unit_location": "string (apartment address)",
    "wohnflaeche_qm": number,
    "gesamt_wohnflaeche_qm": number,
    "verteilerschluessel": "string (e.g. 31/4575qm Wohnfläche)",
    "abrechnungszeitraum": "string (e.g. 01.01.2024 - 31.12.2024)",
    "bill_type": "nebenkosten"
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
    "allgemeinstrom": 0.00,
    "frischwasser": 0.00,
    "abwasser": 0.00,
    "niederschlagswasser": 0.00,
    "muellgebuehren": 0.00,
    "gebaeudeversicherung": 0.00,
    "haftpflichtversicherung": 0.00,
    "hausreinigung": 0.00,
    "gartenarbeit": 0.00,
    "strassenreinigung": 0.00,
    "aufzugswartung": 0.00,
    "hausmeister": 0.00,
    "grundsteuer": 0.00,
    "sonstige_kosten": 0.00,
    "summe_umlagefaehig_ohne_heizung": 0.00,
    "heizkosten": 0.00,
    "warmwasser": 0.00,
    "summe_heizkosten": 0.00,
    "betriebskosten_umlagefaehig": 0.00,
    "vorauszahlungen": 0.00,
    "final_balance": 0.00
  }
}

### EXTRACTION RULES FOR NEBENKOSTEN:
- Extract tenant's share (Ihr Anteil), NOT building totals
- Values are typically NEGATIVE (costs to tenant) or shown without sign
- "Summe umlagefähige Kosten (ohne Heizung)": Sum of all operating costs except heating
- "Heizkosten und Warmwasser": Usually from external provider (Brunata, Techem, KALO)
- "Summe der Vorauszahlungen": Total advance payments made by tenant (POSITIVE)
- "final_balance": Nachzahlung (tenant owes) is NEGATIVE, Guthaben (refund) is POSITIVE

### CRITICAL CALCULATIONS TO VERIFY:
1. **Sum of individual costs**: All cost items should add up to "Summe umlagefähige Kosten"
2. **Total costs**: Umlagefähige Kosten + Heizkosten = Summe der umlagefähigen Kosten
3. **Final balance**: Vorauszahlungen - Total costs = Nachzahlung/Guthaben
4. **Verteilerschlüssel**: Verify the distribution key is applied consistently (e.g., 31/4575 × Total = Your Share)

### LEGAL CHECKS (§556 BGB):
- Flag any costs that are NOT legally apportionable:
  - Reparaturkosten (repairs) - NOT allowed
  - Verwaltungskosten (admin fees) - NOT allowed for renters
  - Instandhaltungsrücklage - NOT allowed for renters
  - Leerstandskosten (vacancy costs) - NOT allowed

### ONLY FLAG ACTUAL ERRORS (difference > 1€ AND > 1%):
- Sum calculations that don't add up
- Illegal costs being charged
- Wrong Verteilerschlüssel calculation
- If everything is correct, return: "errors_found": []

Return ONLY valid JSON.`;



    default: // hausgeld
      return `You are an expert Real Estate Auditor. Your task is to perform a rigorous mathematical audit of German "Hausgeldabrechnungen" (Property Management Statements) and return a structured JSON object.

${commonRules}

### CRITICAL: EXTRACT TENANT'S SHARE, NOT BUILDING TOTALS
There are TWO document formats. Both have a "Gesamtkosten" or "Objekt gesamt" column (building totals) and an "Ihr Anteil" column (tenant's share).
**ALWAYS EXTRACT VALUES FROM THE "IHR ANTEIL" COLUMN** - this is the tenant's actual cost, NOT the building total.

### FORMAT DETECTION:
1. **2015_Style**: Columns "Gesamtkosten" | "Ihr Anteil" - Extract from "Ihr Anteil"
2. **2023_Style**: Columns "Objekt gesamt" | "Ihr Anteil" - Extract from "Ihr Anteil"

### EXTRACTION RULES FOR HAUSGELD:
- "betriebskosten_umlagefaehig": Costs that can be passed to tenant.
- "betriebskosten_nicht_umlagefaehig": Costs borne by owner (Verwaltung, Instandhaltung).
- "advance_total": SUM of ALL advance payments (Vorauszahlungen) made by the tenant (Hausgeld + Heizung + Reserves). Look for "abzgl. Vorauszahlungen".
- "final_balance": The final result ("Nachzahlung insgesamt" or "Ergebnis"). Positive value = Tenant pays. Negative value = Tenant receives refund. PREFER EXTRACTED VALUE OVER CALCULATION.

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

    // Post-processing: Filter out phantom errors
    if (parsed.errors_found && Array.isArray(parsed.errors_found)) {
      parsed.errors_found = parsed.errors_found.filter(err => {
        if (!err.reported || !err.correct) return true;

        // Helper to parse numbers (German or US format)
        const parseNum = (str) => {
          // Keep only numbers, minus, dot, comma
          let clean = str.replace(/[^0-9,.-]/g, '');
          if (!clean) return NaN;

          // Check format logic
          // If comma is the last separator (or only separator), treat as German decimal
          if (clean.indexOf(',') > -1 && (clean.indexOf('.') === -1 || clean.lastIndexOf(',') > clean.lastIndexOf('.'))) {
            clean = clean.replace(/\./g, ''); // remove thousands dots
            clean = clean.replace(',', '.');  // replace decimal comma
          } else {
            // Assume US format (dot is decimal)
            clean = clean.replace(/,/g, '');
          }
          return parseFloat(clean);
        };

        // 1. Direct string comparison (trimmed)
        if (err.reported.trim() === err.correct.trim()) return false;

        // 2. Numeric comparison
        const numReported = parseNum(err.reported);
        const numCorrect = parseNum(err.correct);

        if (!isNaN(numReported) && !isNaN(numCorrect)) {
          // Tolerance 1.00 as requested
          if (Math.abs(numReported - numCorrect) < 1.00) return false;
        }

        return true;
      });

      // Deduplicate errors (same item + description + page)
      const uniqueErrors = [];
      const seenErrors = new Set();

      parsed.errors_found.forEach(err => {
        const key = `${err.item}|${err.description}|${err.page}|${err.reported}`;
        if (!seenErrors.has(key)) {
          seenErrors.add(key);
          uniqueErrors.push(err);
        }
      });
      parsed.errors_found = uniqueErrors;
    }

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

const Bill = require('../models/Bill');
const Building = require('../models/Building');
const User = require('../models/User');
const Apartment = require('../models/Apartment');

// Helper to calculate tokens or just safe slice
const simplifyBill = (bill) => ({
  property: bill.property ? `${bill.property.name} (${bill.property.street})` : 'Unassigned',
  type: bill.billType,
  year: bill.year,
  amount: bill.abrechnung ? (bill.abrechnung.final_balance || 0).toFixed(2) : 'N/A',
  errors_count: bill.anomalies ? bill.anomalies.length : 0,
  anomalies: bill.anomalies ? bill.anomalies.map(a => `${a.item}: Reported "${a.reported}" vs Correct "${a.correct}"`) : [],
  date: bill.document ? new Date(bill.document.uploadDate).toLocaleDateString('de-DE') : 'N/A'
});

const tools = [
  {
    functionDeclarations: [
      {
        name: "get_all_buildings",
        description: "Get a list of all managed buildings with names and addresses."
      },
      {
        name: "get_users",
        description: "Get a list of users. Can filter by role (tenant, property_manager, admin) or search by name.",
        parameters: {
          type: "OBJECT",
          properties: {
            role: { type: "STRING", description: "Filter by role: 'tenant', 'property_manager', 'admin'" },
            search_term: { type: "STRING", description: "Search by username or email" }
          }
        }
      },
      {
        name: "get_apartments",
        description: "Get a list of apartments. Can filter by building name (fuzzy match) or availability.",
        parameters: {
          type: "OBJECT",
          properties: {
            building_name: { type: "STRING", description: "Name of the building to filter by (partial match allowed)" },
            available_only: { type: "BOOLEAN", description: "If true, only return apartments without a tenant" }
          }
        }
      },
      {
        name: "get_documents",
        description: "Get a list of uploaded documents. Can filter by tenant name, building name, or date.",
        parameters: {
          type: "OBJECT",
          properties: {
            tenant_name: { type: "STRING", description: "Filter by tenant username (fuzzy match)" },
            building_name: { type: "STRING", description: "Filter by building name (fuzzy match)" },
            date_from: { type: "STRING", description: "Filter by upload date (YYYY-MM-DD)" }
          }
        }
      },
      {
        name: "search_bills",
        description: "Search for bills and statements. Use this to find costs, errors, or documents for specific buildings or years.",
        parameters: {
          type: "OBJECT",
          properties: {
            building_name: { type: "STRING", description: "Name of the building to filter by" },
            year: { type: "NUMBER", description: "The billing year (e.g. 2023)" },
            has_errors: { type: "BOOLEAN", description: "If true, only return bills with errors/anomalies" },
            min_amount: { type: "NUMBER", description: "Minimum bill amount" },
            max_amount: { type: "NUMBER", description: "Maximum bill amount" }
          }
        }
      }
    ]
  }
];

const chatWithDatabase = async (query, history = []) => {
  try {
    const model = genAI.getGenerativeModel({
      model: "gemini-2.0-flash",
      tools: tools
    });

    const systemPrompt = [
      {
        role: "user",
        parts: [{
          text: `You are an intelligent Property Management Assistant for "Abrechnungswächter".
You have direct access to the database via tools.
Current Date: ${new Date().toLocaleDateString()}

### RULES:
1. **ALWAYS use tools** to answer questions about data (users, buildings, apartments, documents, bills).
2. **Be precise**: If you don't find data, say "I couldn't find any data matching [criteria]".
3. **Complex Queries**: Break down complex questions into multiple tool calls if needed.
   - Example: "Who lives in Sky Tower?" -> Call get_apartments(building_name="Sky Tower") -> List tenants from the result.
   - Example: "Show me Bills for John" -> Call get_users(search_term="John") -> Get user ID -> Call get_documents(tenant_name="John").
4. **Privacy**: Do not reveal passwords or sensitive hashes.
5. **Language**: Answer in the language of the user's query (usually German).

` }]
      },
      {
        role: "model",
        parts: [{ text: "Understood. I am ready to assist with real-time database access." }]
      }
    ];

    const chat = model.startChat({
      history: [...systemPrompt, ...history]
    });

    // First call: Model decides if it needs to call a tool
    let result = await chat.sendMessage(query);
    let response = result.response;
    let functionCalls = response.functionCalls();

    // Loop to handle multiple tool calls (though usually one round trip is enough for simple queries)
    // Gemini 2.0 Flash can chain calls.
    while (functionCalls && functionCalls.length > 0) {
      const toolParts = [];

      for (const call of functionCalls) {
        console.log("Calling tool:", call.name, call.args);
        let toolResult = null;

        try {
          if (call.name === "get_all_buildings") {
            const buildings = await Building.find().select('name street city units').lean();
            toolResult = { count: buildings.length, buildings: buildings };
          }
          else if (call.name === "get_users") {
            const filter = {};
            if (call.args.role) filter.role = call.args.role;
            if (call.args.search_term) {
              filter.$or = [
                { username: { $regex: call.args.search_term, $options: 'i' } },
                { email: { $regex: call.args.search_term, $options: 'i' } }
              ];
            }
            const users = await User.find(filter).select('username email role').lean();
            toolResult = { count: users.length, users: users };
          }
          else if (call.name === "get_apartments") {
            const filter = {};
            if (call.args.available_only) filter.tenant = null;

            if (call.args.building_name) {
              const buildings = await Building.find({ name: { $regex: call.args.building_name, $options: 'i' } }).select('_id');
              if (buildings.length > 0) {
                filter.building = { $in: buildings.map(b => b._id) };
              } else {
                toolResult = { message: "No building found with that name." };
              }
            }

            if (!toolResult) {
              const apartments = await Apartment.find(filter)
                .populate('building', 'name')
                .populate('tenant', 'username email')
                .lean();
              toolResult = { count: apartments.length, apartments: apartments };
            }
          }
          else if (call.name === "get_documents") {
            const filter = {};

            // Filter by Tenant Name
            if (call.args.tenant_name) {
              const users = await User.find({ username: { $regex: call.args.tenant_name, $options: 'i' } }).select('_id');
              if (users.length > 0) {
                filter.tenant = { $in: users.map(u => u._id) };
              } else {
                toolResult = { message: `No tenant found matching "${call.args.tenant_name}"` };
              }
            }

            // Filter by Building Name
            if (!toolResult && call.args.building_name) {
              const buildings = await Building.find({ name: { $regex: call.args.building_name, $options: 'i' } }).select('_id');
              if (buildings.length > 0) {
                filter.building = { $in: buildings.map(b => b._id) };
              } else {
                toolResult = { message: `No building found matching "${call.args.building_name}"` };
              }
            }

            // Filter by Date
            if (!toolResult && call.args.date_from) {
              filter.uploadDate = { $gte: new Date(call.args.date_from) };
            }

            if (!toolResult) {
              const docs = await require('../models/Document').find(filter)
                .populate('tenant', 'username')
                .populate('building', 'name')
                .sort({ uploadDate: -1 })
                .limit(20)
                .lean();

              toolResult = {
                count: docs.length,
                documents: docs.map(d => ({
                  name: d.documentName || d.originalName,
                  tenant: d.tenant?.username || 'Unknown',
                  building: d.building?.name || 'N/A',
                  date: d.uploadDate
                }))
              };
            }
          }
          else if (call.name === "search_bills") {
            const filter = {};
            if (call.args.year) filter.year = call.args.year;

            if (call.args.building_name) {
              const buildings = await Building.find({ name: { $regex: call.args.building_name, $options: 'i' } }).select('_id');
              if (buildings.length > 0) {
                filter.building = { $in: buildings.map(b => b._id) };
              } else {
                toolResult = { message: "No building found with that name." };
              }
            }

            if (call.args.has_errors) {
              filter['anomalies.0'] = { $exists: true };
            }

            if (!toolResult) { // If valid filter
              const bills = await Bill.find(filter)
                .sort({ year: -1 })
                .populate('building', 'name address')
                .populate('document', 'uploadDate')
                .lean();

              // Filter by amount in memory (since amounts are strings in db mostly, but simplifiedBill converts them)
              let simplified = bills.map(simplifyBill);

              if (call.args.min_amount !== undefined) {
                simplified = simplified.filter(b => parseFloat(b.amount) >= call.args.min_amount);
              }
              if (call.args.max_amount !== undefined) {
                simplified = simplified.filter(b => parseFloat(b.amount) <= call.args.max_amount);
              }

              toolResult = {
                count: simplified.length,
                bills: simplified
              };
            }
          }
        } catch (toolError) {
          console.error("Tool Execution Error:", toolError);
          toolResult = { error: "Failed to execute tool", details: toolError.message };
        }

        toolParts.push({
          functionResponse: {
            name: call.name,
            response: toolResult
          }
        });
      }

      // Send tool outputs back to model
      result = await chat.sendMessage(toolParts);
      response = result.response;
      functionCalls = response.functionCalls();
    }

    return response.text();

  } catch (error) {
    console.error("Gemini Chat Error:", error);
    return "Entschuldigung, ich habe gerade Probleme, die Anfrage zu verarbeiten.";
  }
};

module.exports = { processGemini, chatWithDatabase };