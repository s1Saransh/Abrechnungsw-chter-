const mongoose = require('mongoose');

const BillSchema = new mongoose.Schema({
    document: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Document',
        required: true
    },
    tenant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    property: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Property'
    },
    year: {
        type: Number
    },
    status: {
        type: String,
        enum: ['pending', 'analyzed', 'reviewed', 'error'],
        default: 'pending'
    },
    billType: {
        type: String,
        enum: ['hausgeld', 'heizung', 'energie', 'nebenkosten'],
        default: 'hausgeld'
    },
    document_info: {
        format_version: String,
        verwalter: String,
        eigentuemer: String,
        unit_location: String
    },
    anomalies: [{
        item: String,
        reported: String,
        correct: String,
        description: String,
        page: Number
    }],
    abrechnung: {
        // Heizkosten specific fields
        heizkosten_gesamt: { type: Number, default: 0.00 },
        grundkosten: { type: Number, default: 0.00 },
        verbrauchskosten: { type: Number, default: 0.00 },
        warmwasserkosten: { type: Number, default: 0.00 },
        verbrauchseinheiten: { type: Number, default: 0.00 },
        preis_pro_einheit: { type: Number, default: 0.00 },

        // Standard Hausgeld/Nebenkosten fields
        betriebskosten_umlagefaehig: { type: Number, default: 0.00 },
        betriebskosten_nicht_umlagefaehig: { type: Number, default: 0.00 },
        abzgl_einnahmen: { type: Number, default: 0.00 },
        abzgl_entnahme_aus_ruecklage: { type: Number, default: 0.00 },
        heizkosten: { type: Number, default: 0.00 }, // Generic placeholder often used in Hausgeld
        abzgl_hausgeldvorschuesse: { type: Number, default: 0.00 },
        betriebskosten_anpassung_der_vorschuesse: { type: Number, default: 0.00 },
        zufuehrung_zur_instandhaltung: { type: Number, default: 0.00 },
        abzgl_ruecklagenvorschuesse_instandhaltung: { type: Number, default: 0.00 },
        ruecklagen_nachschuesse_zur_kostentragung: { type: Number, default: 0.00 },
        abrechnungssaldo_gesamt_anpassung_der_vorschuesse: { type: Number, default: 0.00 },
        advance_total: { type: Number, default: 0.00 },
        final_balance: { type: Number, default: 0.00 }
    },
    betriebskosten: {
        umlagefaehige_kosten: [{
            kostenart: String,
            gesamtkosten: Number,
            verteilt_nach: String,
            gesamteinheiten: { type: Number, default: null },
            ihr_anteil: Number,
            ihr_kostenanteil: Number
        }],
        umlagefaehige_kosten_zwischensumme: { type: Number, default: 0.00 }, // NEW
        nicht_umlagefaehige_kosten: [{
            kostenart: String,
            gesamtkosten: Number,
            verteilt_nach: String,
            gesamteinheiten: { type: Number, default: null },
            ihr_anteil: Number,
            ihr_kostenanteil: Number
        }],
        nicht_umlagefaehige_kosten_zwischensumme: { type: Number, default: 0.00 }, // NEW
        einnahmen: [{
            art: String,
            gesamtertrag: Number,
            verteilt_nach: String,
            gesamteinheiten: { type: Number, default: null },
            ihr_anteil: Number,
            ihr_betrag: Number
        }],
        einnahmen_zwischensumme: { type: Number, default: 0.00 } // NEW
    },
    heizkosten: {
        heizkostenaufstellung: {
            gesamtkosten_heizanlage: { type: Number, default: 0.00 },
            abrechnungshinweis: String
        },
        heizkostenabrechnung: [{
            kostenart: String,
            gesamtkosten: Number,
            verteilt_nach: { type: String, default: null },
            ihr_kostenanteil: { type: Number, default: null }
        }],
        ihr_heizkostenanteil_gesamt: { type: Number, default: 0.00 }
    },
    anomalies: [{
        item: String,           // Gemini returns "item" for the cost category
        description: String,    // Gemini returns "description" for error explanation
        reported: String,       // Gemini returns "reported" for the value in document
        correct: String,        // Gemini returns "correct" for the expected value
        page: Number,           // Page number where error was found
        // Legacy fields for backwards compatibility
        kostenart: String,
        message: String,
        expected: Number,
        actual: Number,
        type: { type: String, enum: ['ERROR', 'WARNING'] }
    }],
    yearOverYearAnalysis: [{
        category: String,
        previousYear: Number,
        currentYear: Number,
        deviationPercent: Number,
        flagged: { type: Boolean, default: false }
    }],
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Bill', BillSchema);
