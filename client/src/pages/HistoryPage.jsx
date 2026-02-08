import React, { useState, useEffect, useMemo } from 'react';
import Navbar from '../components/Navbar';
import axios from 'axios';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend
);

const HistoryPage = () => {
    const [documents, setDocuments] = useState([]);
    const [selectedCostType, setSelectedCostType] = useState('total'); // total, heizkosten, umlagefaehig, etc.

    useEffect(() => {
        fetchDocuments();
    }, []);

    const fetchDocuments = async () => {
        try {
            const res = await axios.get('/api/documents');
            // Filter only processed docs with bill data
            const validDocs = res.data.filter(doc => doc.bill && doc.bill.abrechnung);
            // Sort by date (extracted date or upload date)
            // Sort by date (extracted date or upload date)
            const parseDate = (dateStr) => {
                if (!dateStr) return new Date(0); // Epoch if missing
                // Check format DD.MM.YYYY
                if (typeof dateStr === 'string' && /^\d{2}\.\d{2}\.\d{4}/.test(dateStr)) {
                    const [day, month, year] = dateStr.match(/(\d{2})\.(\d{2})\.(\d{4})/).slice(1);
                    return new Date(`${year}-${month}-${day}`);
                }
                return new Date(dateStr);
            };

            validDocs.sort((a, b) => {
                const dateA = parseDate(a.date || a.uploadDate);
                const dateB = parseDate(b.date || b.uploadDate);
                return dateA - dateB;
            });
            setDocuments(validDocs);
        } catch (err) {
            console.error('Error fetching documents for history', err);
        }
    };

    // Helper for date parsing (reused)
    const parseDateHelper = (dateStr) => {
        if (!dateStr) return new Date();
        if (typeof dateStr === 'string' && /^\d{2}\.\d{2}\.\d{4}/.test(dateStr)) {
            const [day, month, year] = dateStr.match(/(\d{2})\.(\d{2})\.(\d{4})/).slice(1);
            return new Date(`${year}-${month}-${day}`);
        }
        return new Date(dateStr);
    };

    // Aggregate data for Chart
    const chartData = useMemo(() => {
        const labels = documents.map(doc => {
            const dateObj = parseDateHelper(doc.date || doc.uploadDate);
            const dateStr = !isNaN(dateObj) ? dateObj.toLocaleDateString('de-DE') : 'Unbekannt';
            return `${doc.documentName.substring(0, 15)}... (${dateStr})`;
        });

        const dataPoints = documents.map(doc => {
            const bill = doc.bill;
            if (!bill || !bill.abrechnung) return 0;

            const abr = bill.abrechnung;

            switch (selectedCostType) {
                case 'total':
                    // Total Load: Umlagefähig + Nicht-Umlagefähig + Heizkosten
                    return (abr.betriebskosten_umlagefaehig || 0) +
                        (abr.betriebskosten_nicht_umlagefaehig || 0) +
                        (abr.heizkosten || 0);

                case 'heizkosten':
                    return abr.heizkosten || 0;

                case 'umlagefaehig':
                    return abr.betriebskosten_umlagefaehig || 0;

                case 'nicht_umlagefaehig':
                    return abr.betriebskosten_nicht_umlagefaehig || 0;

                case 'nachzahlung':
                    // Use final_balance (new schema) or fallback to old field
                    return abr.final_balance !== undefined ? abr.final_balance : (abr.abrechnungssaldo_gesamt_anpassung_der_vorschuesse || 0);

                default:
                    return 0;
            }
        });

        return {
            labels,
            datasets: [
                {
                    label: getLabel(selectedCostType),
                    data: dataPoints,
                    backgroundColor: 'rgba(56, 189, 248, 0.6)', // Sky-400
                    borderColor: 'rgba(14, 165, 233, 1)', // Sky-500
                    borderWidth: 1,
                    borderRadius: 8,
                },
            ],
        };
    }, [documents, selectedCostType]);

    const options = {
        responsive: true,
        plugins: {
            legend: {
                position: 'top',
                labels: {
                    color: '#1e293b' // Slate-800
                }
            },
            title: {
                display: true,
                text: 'Kostenentwicklung im Zeitverlauf',
                color: '#1e293b',
                font: {
                    size: 16
                }
            },
        },
        scales: {
            y: {
                beginAtZero: true,
                grid: {
                    color: '#e2e8f0' // Slate-200
                },
                ticks: {
                    color: '#64748b', // Slate-500
                    callback: function (value) {
                        return value + ' €';
                    }
                }
            },
            x: {
                grid: {
                    display: false
                },
                ticks: {
                    color: '#64748b'
                }
            }
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
            {/* Background Gradients */}
            <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
                <div className="absolute top-[10%] right-[20%] w-[30%] h-[30%] rounded-full bg-cyan-100/50 blur-[100px]" />
                <div className="absolute bottom-[20%] left-[10%] w-[25%] h-[25%] rounded-full bg-blue-100/50 blur-[100px]" />
            </div>

            <Navbar />

            <main className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12 pt-32 pb-12 animate-fadeIn">
                <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">Kostenverlauf</h1>
                        <p className="text-slate-500 mt-2">Visualisieren Sie Ihre Ausgaben über die Jahre.</p>
                    </div>

                    {/* Filter Dropdown */}
                    <div className="bg-white p-2 rounded-xl shadow-sm border border-slate-200">
                        <select
                            value={selectedCostType}
                            onChange={(e) => setSelectedCostType(e.target.value)}
                            className="bg-transparent text-slate-700 font-medium py-2 px-4 outline-none cursor-pointer hover:text-cyan-600 transition-colors"
                        >
                            <option value="total">Gesamtkosten (Belastung)</option>
                            <option value="heizkosten">Nur Heizkosten</option>
                            <option value="umlagefaehig">Umlagefähige Kosten</option>
                            <option value="nicht_umlagefaehig">Nicht umlagefähige Kosten</option>
                            <option value="nachzahlung">Nachzahlung / Guthaben</option>
                        </select>
                    </div>
                </div>

                {documents.length < 1 ? (
                    <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 border-dashed">
                        <p className="text-slate-500 mb-2">Keine Daten verfügbar.</p>
                        <p className="text-sm text-slate-400">Laden Sie eine Abrechnung hoch, um Daten zu sehen.</p>
                    </div>
                ) : (
                    <div className="bg-white p-6 md:p-10 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-200">
                        <Bar options={options} data={chartData} />
                    </div>
                )}
            </main>
        </div>
    );
};

function getLabel(type) {
    switch (type) {
        case 'total': return 'Gesamtkosten';
        case 'heizkosten': return 'Heizkosten';
        case 'umlagefaehig': return 'Umlagefähige Kosten';
        case 'nicht_umlagefaehig': return 'Nicht umlagefähige Kosten';
        case 'nachzahlung': return 'Ergebnis (Nachzahlung/Guthaben)';
        default: return '';
    }
}

export default HistoryPage;
