import React from 'react';
import axios from 'axios';

const AnalysisResult = ({ document, onUpdate }) => {
    if (!document) return null;

    const { bill } = document;
    // If we just uploaded, document might not have bill structure directly attached in state in standard way depending on how parent passed it. 
    // But our backend now returns { ...doc, bill }.

    // Safety check
    if (!bill) {
        return (
            <div className="text-center py-8 bg-gray-50 rounded-lg border border-gray-200">
                <p className="text-gray-500 text-sm">Keine Abrechnungsdaten verfügbar.</p>
            </div>
        );
    }

    const { abrechnung, betriebskosten, heizkosten, anomalies, document_info, yearOverYearAnalysis } = bill;

    const formatValue = (val) => {
        if (val === undefined || val === null) return 'N/A';
        if (typeof val === 'number') {
            return val.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        }
        if (typeof val === 'string') {
            // If it's a clean US float string "-372.45" or "-372", format it
            // But careful not to break strings that are already German or text
            if (/^-?\d+(\.\d+)?$/.test(val)) {
                return parseFloat(val).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
            }
        }
        return val;
    };

    return (
        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-200 overflow-hidden">
            {/* Header */}
            <div className="p-6 bg-gradient-to-r from-blue-500 to-indigo-600">
                <h3 className="text-lg font-semibold text-white">Analyseergebnis</h3>
                <p className="text-sm text-blue-100 mt-1">{document.documentName}</p>
            </div>

            <div className="p-6 space-y-8">

                {/* 0. Document Info (New) */}
                {document_info && (
                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                        <h4 className="text-md font-semibold text-gray-900 mb-3">Dokumenten-Infos ({document_info.format_version || 'Unbekannt'})</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2 text-sm">
                            {document_info.verwalter && (
                                <div className="flex flex-col"><span className="text-gray-500">Verwalter:</span> <span className="font-medium">{document_info.verwalter}</span></div>
                            )}
                            {document_info.eigentuemer && (
                                <div className="flex flex-col"><span className="text-gray-500">Eigentümer:</span> <span className="font-medium">{document_info.eigentuemer}</span></div>
                            )}
                            {document_info.unit_location && (
                                <div className="flex flex-col"><span className="text-gray-500">Einheit:</span> <span className="font-medium">{document_info.unit_location}</span></div>
                            )}
                        </div>
                    </div>
                )}

                {/* 1. Anomalies Section (High Priority) */}
                {anomalies && anomalies.length > 0 ? (
                    <div className="bg-red-50 border border-red-200 rounded-lg overflow-hidden">
                        <div className="px-4 py-3 bg-red-100/50 border-b border-red-200 flex items-center">
                            <svg className="w-5 h-5 text-red-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                            <h4 className="font-semibold text-red-800">Gefundene Auffälligkeiten ({anomalies.length})</h4>
                        </div>
                        <div className="p-4 space-y-3">
                            {anomalies.map((ano, idx) => (
                                <div key={idx} className="flex items-start text-sm text-red-700 bg-white p-3 rounded border border-red-100 shadow-sm relative group">
                                    <div className="flex-1">
                                        <span className="font-bold block text-red-800">{ano.item || ano.kostenart || 'Fehler'}:</span>
                                        <span className="block mb-1">{ano.description || ano.message || 'Keine Beschreibung'}</span>
                                        {(ano.reported || ano.correct || ano.expected || ano.actual) && (
                                            <div className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded inline-block border border-red-200">
                                                <span className="font-semibold">Gemeldet:</span> {formatValue(ano.reported || ano.expected)} <span className="mx-1">|</span> <span className="font-semibold">Korrekt:</span> {formatValue(ano.correct || ano.actual)}
                                            </div>
                                        )}
                                    </div>
                                    {ano.page && <span className="text-xs text-gray-400 ml-2">Seite {ano.page}</span>}

                                    <button
                                        onClick={async (e) => {
                                            e.stopPropagation();
                                            // Optimistic update or wait? Wait is safer.
                                            try {
                                                const res = await axios.delete(`/api/documents/${document._id}/anomalies/${idx}`);
                                                if (onUpdate) onUpdate(res.data);
                                            } catch (err) {
                                                console.error("Error dismissing anomaly", err);
                                                alert("Fehler beim Ignorieren.");
                                            }
                                        }}
                                        className="ml-3 text-red-300 hover:text-red-500 transition-colors p-1 rounded hover:bg-red-50"
                                        title="Als falsch positiv markieren (löschen)"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center shadow-sm">
                        <div className="flex-shrink-0 bg-green-100 rounded-full p-2 mr-3 border border-green-200">
                            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                        <div>
                            <h4 className="text-lg font-semibold text-green-800">Alles in Ordnung!</h4>
                            <p className="text-green-700 text-sm">Keine Auffälligkeiten in dieser Abrechnung gefunden.</p>
                        </div>
                    </div>
                )}

                {/* 1.5 Year-over-Year Comparison Section */}
                {yearOverYearAnalysis && yearOverYearAnalysis.length > 0 && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg overflow-hidden">
                        <div className="px-4 py-3 bg-blue-100/50 border-b border-blue-200 flex items-center">
                            <svg className="w-5 h-5 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                            </svg>
                            <h4 className="font-semibold text-blue-800">Jahresvergleich (automatisch)</h4>
                        </div>
                        <div className="p-4">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="text-left text-blue-700">
                                        <th className="pb-2 font-semibold">Kategorie</th>
                                        <th className="pb-2 font-semibold text-right">Vorjahr</th>
                                        <th className="pb-2 font-semibold text-right">Aktuell</th>
                                        <th className="pb-2 font-semibold text-right">Abweichung</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {yearOverYearAnalysis.map((item, idx) => (
                                        <tr key={idx} className={`border-t border-blue-100 ${item.flagged ? 'bg-orange-50' : ''}`}>
                                            <td className="py-2 capitalize">{item.category}</td>
                                            <td className="py-2 text-right font-mono">{item.previousYear?.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €</td>
                                            <td className="py-2 text-right font-mono">{item.currentYear?.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €</td>
                                            <td className={`py-2 text-right font-mono font-bold ${item.flagged ? (item.deviationPercent > 0 ? 'text-red-600' : 'text-green-600') : 'text-gray-600'}`}>
                                                {item.deviationPercent !== null && item.deviationPercent !== undefined ? (
                                                    <>
                                                        {item.deviationPercent > 0 ? '+' : ''}{item.deviationPercent.toFixed(1)}%
                                                        {item.flagged && <span className="ml-1">⚠️</span>}
                                                    </>
                                                ) : (
                                                    <span className="text-gray-400 font-normal">Neu</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            <p className="text-xs text-blue-600 mt-3">⚠️ = Abweichung größer als 10% zum Vorjahr</p>
                        </div>
                    </div>
                )}

                {/* 2. Summary (Abrechnung) */}
                {abrechnung && (
                    <div>
                        <h4 className="text-md font-semibold text-gray-900 mb-3 border-l-4 border-blue-500 pl-3">Zusammenfassung</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
                            {Object.entries(abrechnung)
                                .filter(([key, value]) => value !== 0 && key !== '_id') // Filter out 0 values and database IDs
                                .map(([key, value]) => (
                                    <div key={key} className="flex justify-between items-center bg-white p-3 rounded shadow-sm border border-gray-100">
                                        <span className="text-sm text-gray-600 capitalize">
                                            {key.replace(/_/g, ' ').replace('ue', 'ü').replace('ae', 'ä').replace('oe', 'ö')}
                                        </span>
                                        <span className={`font-mono font-medium ${(key === 'final_balance' || key === 'nachzahlung') && value > 0 ? 'text-red-600' :
                                                (key === 'final_balance' || key === 'guthaben') && value < 0 ? 'text-green-600' :
                                                    'text-gray-900'
                                            }`}>
                                            {typeof value === 'number' ? value.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : value}
                                            {key === 'verbrauchseinheiten' ? '' : ' €'}
                                        </span>
                                    </div>
                                ))}
                        </div>
                    </div>
                )}

                {/* 3. Betriebskosten Details - Only show if we have detailed line items */}
                {betriebskosten && (
                    (betriebskosten.umlagefaehige_kosten?.length > 0 ||
                        betriebskosten.nicht_umlagefaehige_kosten?.length > 0 ||
                        betriebskosten.einnahmen?.length > 0) && (
                        <div>
                            <h4 className="text-md font-semibold text-gray-900 mb-3 border-l-4 border-indigo-500 pl-3">Betriebskosten Details</h4>

                            {betriebskosten.umlagefaehige_kosten && betriebskosten.umlagefaehige_kosten.length > 0 && (
                                <div className="mb-4">
                                    <h5 className="text-sm font-semibold text-gray-700 mb-2">Umlagefähige Kosten</h5>
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full text-sm divide-y divide-gray-200 border border-gray-200 rounded-lg overflow-hidden">
                                            <thead className="bg-gray-100">
                                                <tr>
                                                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Art</th>
                                                    <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Gesamt</th>
                                                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Verteiler</th>
                                                    <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Einheiten</th>
                                                    <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Ihr Anteil</th>
                                                    <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Kosten</th>
                                                </tr>
                                            </thead>
                                            <tbody className="bg-white divide-y divide-gray-200">
                                                {betriebskosten.umlagefaehige_kosten.map((item, idx) => (
                                                    <tr key={idx} className="hover:bg-gray-50">
                                                        <td className="px-3 py-2 font-medium text-gray-900">{item.kostenart}</td>
                                                        <td className="px-3 py-2 text-right text-gray-600">{item.gesamtkosten?.toFixed(2)}</td>
                                                        <td className="px-3 py-2 text-gray-600">{item.verteilt_nach}</td>
                                                        <td className="px-3 py-2 text-right text-gray-600">{item.gesamteinheiten?.toFixed(2)}</td>
                                                        <td className="px-3 py-2 text-right text-gray-600">{item.ihr_anteil?.toFixed(2)}</td>
                                                        <td className="px-3 py-2 text-right font-semibold text-gray-900">{item.ihr_kostenanteil?.toFixed(2)} €</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                            {betriebskosten.umlagefaehige_kosten_zwischensumme !== undefined && (
                                                <tfoot className="bg-gray-100 font-semibold text-gray-900">
                                                    <tr>
                                                        <td colSpan="5" className="px-3 py-2 text-right">Zwischensumme:</td>
                                                        <td className="px-3 py-2 text-right">{betriebskosten.umlagefaehige_kosten_zwischensumme.toFixed(2)} €</td>
                                                    </tr>
                                                </tfoot>
                                            )}
                                        </table>
                                    </div>
                                </div>
                            )}

                            {betriebskosten.nicht_umlagefaehige_kosten && betriebskosten.nicht_umlagefaehige_kosten.length > 0 && (
                                <div className="mb-4">
                                    <h5 className="text-sm font-semibold text-gray-700 mb-2">Nicht umlagefähige Kosten</h5>
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full text-sm divide-y divide-gray-200 border border-gray-200 rounded-lg overflow-hidden">
                                            <thead className="bg-gray-100">
                                                <tr>
                                                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Art</th>
                                                    <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Gesamt</th>
                                                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Verteiler</th>
                                                    <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Einheiten</th>
                                                    <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Ihr Anteil</th>
                                                    <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Kosten</th>
                                                </tr>
                                            </thead>
                                            <tbody className="bg-white divide-y divide-gray-200">
                                                {betriebskosten.nicht_umlagefaehige_kosten.map((item, idx) => (
                                                    <tr key={idx} className="hover:bg-gray-50">
                                                        <td className="px-3 py-2 font-medium text-gray-900">{item.kostenart}</td>
                                                        <td className="px-3 py-2 text-right text-gray-600">{item.gesamtkosten?.toFixed(2)}</td>
                                                        <td className="px-3 py-2 text-gray-600">{item.verteilt_nach}</td>
                                                        <td className="px-3 py-2 text-right text-gray-600">{item.gesamteinheiten?.toFixed(2)}</td>
                                                        <td className="px-3 py-2 text-right text-gray-600">{item.ihr_anteil?.toFixed(2)}</td>
                                                        <td className="px-3 py-2 text-right font-semibold text-gray-900">{item.ihr_kostenanteil?.toFixed(2)} €</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                            {betriebskosten.nicht_umlagefaehige_kosten_zwischensumme !== undefined && (
                                                <tfoot className="bg-gray-100 font-semibold text-gray-900">
                                                    <tr>
                                                        <td colSpan="5" className="px-3 py-2 text-right">Zwischensumme:</td>
                                                        <td className="px-3 py-2 text-right">{betriebskosten.nicht_umlagefaehige_kosten_zwischensumme.toFixed(2)} €</td>
                                                    </tr>
                                                </tfoot>
                                            )}
                                        </table>
                                    </div>
                                </div>
                            )}

                            {/* Einnahmen */}
                            {betriebskosten.einnahmen && betriebskosten.einnahmen.length > 0 && (
                                <div className="mt-4">
                                    <h5 className="text-sm font-semibold text-gray-700 mb-2">Einnahmen (Gutschriften)</h5>
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full text-sm divide-y divide-gray-200 border border-gray-200 rounded-lg">
                                            <thead className="bg-green-50">
                                                <tr>
                                                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Art</th>
                                                    <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase">Gesamtertrag</th>
                                                    <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase">Ihr Betrag</th>
                                                </tr>
                                            </thead>
                                            <tbody className="bg-white divide-y divide-gray-200">
                                                {betriebskosten.einnahmen.map((item, idx) => (
                                                    <tr key={idx}>
                                                        <td className="px-3 py-2 font-medium text-gray-900">{item.art}</td>
                                                        <td className="px-3 py-2 text-right text-gray-600">{item.gesamtertrag?.toFixed(2)}</td>
                                                        <td className="px-3 py-2 text-right font-semibold text-green-600">-{item.ihr_betrag?.toFixed(2)} €</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                            {betriebskosten.einnahmen_zwischensumme !== undefined && (
                                                <tfoot className="bg-green-50 font-semibold text-green-800">
                                                    <tr>
                                                        <td colSpan="2" className="px-3 py-2 text-right">Zwischensumme:</td>
                                                        <td className="px-3 py-2 text-right">-{betriebskosten.einnahmen_zwischensumme.toFixed(2)} €</td>
                                                    </tr>
                                                </tfoot>
                                            )}
                                        </table>
                                    </div>
                                </div>
                            )}
                        </div>
                    )
                )}

                {/* 4. Heizkosten Details - Only show if we have detailed line items */}
                {heizkosten && heizkosten.heizkostenabrechnung && heizkosten.heizkostenabrechnung.length > 0 && (
                    <div>
                        <h4 className="text-md font-semibold text-gray-900 mb-3 border-l-4 border-orange-500 pl-3">Heizkosten Details</h4>

                        {/* Gesamtkosten Heizanlage Display */}
                        {heizkosten.heizkostenaufstellung && heizkosten.heizkostenaufstellung.gesamtkosten_heizanlage > 0 && (
                            <div className="bg-orange-50 p-3 rounded mb-4 border border-orange-100 flex justify-between items-center">
                                <span className="text-sm font-medium text-gray-700">Gesamtkosten der Heizanlage:</span>
                                <span className="font-bold text-orange-700">{heizkosten.heizkostenaufstellung.gesamtkosten_heizanlage.toFixed(2)} €</span>
                            </div>
                        )}

                        <div className="overflow-x-auto">
                            <table className="min-w-full text-sm divide-y divide-gray-200 border border-gray-200 rounded-lg">
                                <thead className="bg-orange-50">
                                    <tr>
                                        <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Kostenart</th>
                                        <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase">Gesamt</th>
                                        <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Verteiler</th>
                                        <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase">Ihr Anteil</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {heizkosten.heizkostenabrechnung.map((item, idx) => (
                                        <tr key={idx}>
                                            <td className="px-3 py-2 font-medium text-gray-900">{item.kostenart}</td>
                                            <td className="px-3 py-2 text-right text-gray-600">{item.gesamtkosten?.toFixed(2)}</td>
                                            <td className="px-3 py-2 text-gray-600">{item.verteilt_nach ? item.verteilt_nach : ''}</td>
                                            <td className="px-3 py-2 text-right font-semibold text-gray-900">
                                                {item.ihr_kostenanteil && Math.abs(item.ihr_kostenanteil) > 0.001
                                                    ? `${item.ihr_kostenanteil.toFixed(2)} €`
                                                    : ''}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                                {heizkosten.ihr_heizkostenanteil_gesamt && (
                                    <tfoot className="bg-orange-50">
                                        <tr>
                                            <td colSpan="3" className="px-3 py-2 text-right font-bold text-gray-900">Gesamt Heizkosten:</td>
                                            <td className="px-3 py-2 text-right font-bold text-orange-600">{heizkosten.ihr_heizkostenanteil_gesamt.toFixed(2)} €</td>
                                        </tr>
                                    </tfoot>
                                )}
                            </table>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
};

export default AnalysisResult;
