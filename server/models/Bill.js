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

    building: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Building'
    },
    apartment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Apartment'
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
        page: Number,
        // Legacy fields for backwards compatibility
        kostenart: String,
        message: String,
        expected: Number,
        actual: Number,
        type: { type: String, enum: ['ERROR', 'WARNING'] }
    }],
    abrechnung: {
        // Heizkosten specific fields
        heizkosten_gesamt: { type: Number, default: 0.00 },
        grundkosten: { type: Number, default: 0.00 },
        verbrauchskosten: { type: Number, default: 0.00 },
        warmwasserkosten: { type: Number, default: 0.00 },
        verbrauchseinheiten: { type: Number, default: 0.00 },
        preis_pro_einheit: { type: Number, default: 0.00 },

        // Energie bill specific fields (KALO, Techem, ista)
        brennstoffkosten: { type: Number, default: 0.00 },
        brennstoff_menge_kwh: { type: Number, default: 0.00 },
        kaltwasserkosten: { type: Number, default: 0.00 },
        niederschlagswasser: { type: Number, default: 0.00 },
        abrechnungsservice: { type: Number, default: 0.00 },
        co2_kostenanteil: { type: Number, default: 0.00 },
        nutzerbezogene_kosten: { type: Number, default: 0.00 },
        gesamtkosten_liegenschaft: { type: Number, default: 0.00 },
        ihr_kostenanteil: { type: Number, default: 0.00 },
        vorauszahlungen: { type: Number, default: 0.00 },

        // Nebenkosten specific fields (rental apartments)
        allgemeinstrom: { type: Number, default: 0.00 },
        frischwasser: { type: Number, default: 0.00 },
        abwasser: { type: Number, default: 0.00 },
        muellgebuehren: { type: Number, default: 0.00 },
        gebaeudeversicherung: { type: Number, default: 0.00 },
        haftpflichtversicherung: { type: Number, default: 0.00 },
        hausreinigung: { type: Number, default: 0.00 },
        gartenarbeit: { type: Number, default: 0.00 },
        strassenreinigung: { type: Number, default: 0.00 },
        aufzugswartung: { type: Number, default: 0.00 },
        hausmeister: { type: Number, default: 0.00 },
        grundsteuer: { type: Number, default: 0.00 },
        sonstige_kosten: { type: Number, default: 0.00 },
        summe_umlagefaehig_ohne_heizung: { type: Number, default: 0.00 },
        summe_heizkosten: { type: Number, default: 0.00 },

        // Standard Hausgeld/Nebenkosten fields
        betriebskosten_umlagefaehig: { type: Number, default: 0.00 },
        betriebskosten_nicht_umlagefaehig: { type: Number, default: 0.00 },
        abzgl_einnahmen: { type: Number, default: 0.00 },
        abzgl_entnahme_aus_ruecklage: { type: Number, default: 0.00 },
        heizkosten: { type: Number, default: 0.00 },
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
        umlagefaehige_kosten_zwischensumme: { type: Number, default: 0.00 },
        nicht_umlagefaehige_kosten: [{
            kostenart: String,
            gesamtkosten: Number,
            verteilt_nach: String,
            gesamteinheiten: { type: Number, default: null },
            ihr_anteil: Number,
            ihr_kostenanteil: Number
        }],
        nicht_umlagefaehige_kosten_zwischensumme: { type: Number, default: 0.00 },
        einnahmen: [{
            art: String,
            gesamtertrag: Number,
            verteilt_nach: String,
            gesamteinheiten: { type: Number, default: null },
            ihr_anteil: Number,
            ihr_betrag: Number
        }],
        einnahmen_zwischensumme: { type: Number, default: 0.00 }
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
