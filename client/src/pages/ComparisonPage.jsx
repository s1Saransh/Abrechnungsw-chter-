import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import axios from 'axios';

const ComparisonPage = () => {
    const { user } = useContext(AuthContext);
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [comparing, setComparing] = useState(false);
    const [currentBillId, setCurrentBillId] = useState('');
    const [previousBillId, setPreviousBillId] = useState('');
    const [comparisonResult, setComparisonResult] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchDocuments();
    }, []);

    const fetchDocuments = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('/api/documents', {
                headers: { 'x-auth-token': token }
            });
            // Filter only documents that have associated bills
            const docsWithBills = res.data.filter(doc => doc.bill);
            setDocuments(docsWithBills);
        } catch (err) {
            console.error('Error fetching documents:', err);
            setError('Fehler beim Laden der Dokumente');
        } finally {
            setLoading(false);
        }
    };

    const handleCompare = async () => {
        if (!currentBillId || !previousBillId) {
            setError('Bitte wählen Sie beide Abrechnungen aus');
            return;
        }

        if (currentBillId === previousBillId) {
            setError('Bitte wählen Sie zwei verschiedene Abrechnungen');
            return;
        }

        setError('');
        setComparing(true);

        try {
            const token = localStorage.getItem('token');
            const res = await axios.post('/api/documents/compare',
                { currentBillId, previousBillId },
                { headers: { 'x-auth-token': token } }
            );
            setComparisonResult(res.data);
        } catch (err) {
            console.error('Comparison error:', err);
            setError(err.response?.data?.message || 'Fehler beim Vergleich');
        } finally {
            setComparing(false);
        }
    };

    const getDeviationColor = (percent, flagged) => {
        if (!flagged) return 'text-gray-600';
        if (percent > 0) return 'text-red-600';
        return 'text-green-600';
    };

    const getDeviationBadge = (percent, flagged) => {
        if (!flagged) return null;
        return (
            <span className={`ml-2 px-2 py-0.5 text-xs font-medium rounded-full ${percent > 0 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                }`}>
                {percent > 0 ? '↑' : '↓'} {Math.abs(percent).toFixed(1)}%
            </span>
        );
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
            <Navbar />

            <main className="max-w-6xl mx-auto px-4 pt-32 pb-12">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Jahresvergleich</h1>
                    <p className="text-gray-600 mt-1">Vergleichen Sie zwei Abrechnungen miteinander</p>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700">
                        {error}
                    </div>
                )}

                {/* Selection Card */}
                <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 p-6 border border-slate-200 mb-8">
                    <h2 className="text-lg font-semibold text-gray-900 mb-6">Abrechnungen auswählen</h2>

                    {loading ? (
                        <div className="flex justify-center py-8">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                        </div>
                    ) : documents.length < 2 ? (
                        <div className="text-center py-8 text-gray-500">
                            <p>Sie benötigen mindestens zwei analysierte Dokumente für einen Vergleich.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Current Year Selection */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Aktuelle Abrechnung
                                </label>
                                <select
                                    value={currentBillId}
                                    onChange={(e) => setCurrentBillId(e.target.value)}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                >
                                    <option value="">Bitte auswählen...</option>
                                    {documents.map((doc) => (
                                        <option key={doc._id} value={doc.bill._id}>
                                            {doc.documentName} {doc.bill.year && `(${doc.bill.year})`} - {doc.bill.billType}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Previous Year Selection */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Vorjahres-Abrechnung
                                </label>
                                <select
                                    value={previousBillId}
                                    onChange={(e) => setPreviousBillId(e.target.value)}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                >
                                    <option value="">Bitte auswählen...</option>
                                    {documents
                                        .filter(doc => {
                                            if (!currentBillId) return true;
                                            const currentDoc = documents.find(d => d.bill._id === currentBillId);
                                            // Only show bills of same type, and exclude the current bill itself
                                            return currentDoc &&
                                                doc.bill.billType === currentDoc.bill.billType &&
                                                doc.bill._id !== currentBillId;
                                        })
                                        .map((doc) => (
                                            <option key={doc._id} value={doc.bill._id}>
                                                {doc.documentName} {doc.bill.year && `(${doc.bill.year})`} - {doc.bill.billType}
                                            </option>
                                        ))}
                                </select>
                            </div>
                        </div>
                    )}

                    {documents.length >= 2 && (
                        <div className="mt-6 flex justify-center">
                            <button
                                onClick={handleCompare}
                                disabled={comparing || !currentBillId || !previousBillId}
                                className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg shadow-blue-500/25 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {comparing ? (
                                    <span className="flex items-center">
                                        <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Vergleiche...
                                    </span>
                                ) : 'Vergleichen'}
                            </button>
                        </div>
                    )}
                </div>

                {/* Comparison Results */}
                {comparisonResult && (
                    <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-200 overflow-hidden">
                        {/* Results Header */}
                        <div className="p-6 bg-gradient-to-r from-blue-500 to-indigo-600">
                            <h3 className="text-lg font-semibold text-white">Vergleichsergebnis</h3>
                            <p className="text-blue-100 text-sm mt-1">
                                {comparisonResult.flaggedCount > 0
                                    ? `${comparisonResult.flaggedCount} Abweichungen über 10% gefunden`
                                    : 'Keine signifikanten Abweichungen gefunden'}
                            </p>
                        </div>

                        {/* Results Table */}
                        <div className="p-6">
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead>
                                        <tr>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Kategorie
                                            </th>
                                            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Vorjahr
                                            </th>
                                            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Aktuell
                                            </th>
                                            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Abweichung
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200">
                                        {comparisonResult.comparison.map((item, idx) => (
                                            <tr key={idx} className={item.flagged ? 'bg-yellow-50' : ''}>
                                                <td className="px-4 py-4 whitespace-nowrap">
                                                    <div className="flex items-center">
                                                        {item.flagged && (
                                                            <svg className="w-5 h-5 text-yellow-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                                                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                                            </svg>
                                                        )}
                                                        <span className="font-medium text-gray-900">{item.category}</span>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4 text-right whitespace-nowrap text-gray-600">
                                                    {item.previousYear.toFixed(2)} €
                                                </td>
                                                <td className="px-4 py-4 text-right whitespace-nowrap text-gray-900 font-medium">
                                                    {item.currentYear.toFixed(2)} €
                                                </td>
                                                <td className={`px-4 py-4 text-right whitespace-nowrap font-medium ${getDeviationColor(item.deviationPercent, item.flagged)}`}>
                                                    {item.deviationPercent.toFixed(1)}%
                                                    {getDeviationBadge(item.deviationPercent, item.flagged)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Legend */}
                            <div className="mt-6 flex items-center justify-center gap-6 text-sm text-gray-500">
                                <div className="flex items-center">
                                    <span className="w-3 h-3 bg-yellow-100 border border-yellow-300 rounded mr-2"></span>
                                    Abweichung &gt; 10%
                                </div>
                                <div className="flex items-center">
                                    <span className="text-red-600 mr-1">↑</span>
                                    Kosten gestiegen
                                </div>
                                <div className="flex items-center">
                                    <span className="text-green-600 mr-1">↓</span>
                                    Kosten gesunken
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default ComparisonPage;
