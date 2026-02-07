import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import Navbar from '../components/Navbar';

import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
    const { user } = useContext(AuthContext);
    const [properties, setProperties] = useState([]);
    const [selectedProperty, setSelectedProperty] = useState(null);
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    // Fetch all properties on mount
    useEffect(() => {
        fetchProperties();
    }, []);

    // Fetch documents when property is selected
    useEffect(() => {
        if (selectedProperty) {
            fetchDocuments(selectedProperty._id);
        } else {
            setDocuments([]);
        }
    }, [selectedProperty]);

    const fetchProperties = async () => {
        try {
            setLoading(true);
            const res = await axios.get('/api/properties');
            setProperties(res.data);
            setLoading(false);
        } catch (err) {
            console.error('Error fetching properties', err);
            setLoading(false);
        }
    };

    const fetchDocuments = async (propertyId) => {
        try {
            const res = await axios.get(`/api/documents?property=${propertyId}`);
            setDocuments(res.data);
        } catch (err) {
            console.error('Error fetching documents', err);
        }
    };

    const handleSelectDocument = (doc) => {
        navigate(`/analysis?docId=${doc._id}`);
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
            <Navbar />

            <main className="max-w-7xl mx-auto px-6 lg:px-12 py-12">
                <div className="flex justify-between items-end mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">
                            {selectedProperty ? selectedProperty.name : 'Admin Dashboard'}
                        </h1>
                        <p className="text-slate-500 mt-2">
                            {selectedProperty
                                ? `Verwaltung der Dokumente für ${selectedProperty.street}, ${selectedProperty.city}`
                                : 'Übersicht aller verwalteten Immobilien'}
                        </p>
                    </div>
                    {selectedProperty && (
                        <button
                            onClick={() => setSelectedProperty(null)}
                            className="text-slate-500 hover:text-slate-900 font-medium flex items-center gap-2"
                        >
                            &larr; Zurück zur Übersicht
                        </button>
                    )}
                </div>

                {loading ? (
                    <div className="flex justify-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-600"></div>
                    </div>
                ) : !selectedProperty ? (
                    /* Property Grid */
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {properties.map(prop => (
                            <div
                                key={prop._id}
                                onClick={() => setSelectedProperty(prop)}
                                className="bg-white p-6 rounded-2xl border border-slate-200 cursor-pointer hover:shadow-lg hover:border-cyan-300 transition-all duration-200 group"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center group-hover:bg-cyan-50 group-hover:text-cyan-600 transition-colors">
                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                        </svg>
                                    </div>
                                    <span className="text-xs font-bold px-2 py-1 bg-slate-100 rounded text-slate-500">
                                        {prop.units ? `${prop.units.length} Einheiten` : 'Immobilie'}
                                    </span>
                                </div>
                                <h3 className="text-xl font-bold text-slate-800 mb-1">{prop.name}</h3>
                                <p className="text-slate-500 text-sm mb-4">
                                    {prop.street}, {prop.postalCode} {prop.city}
                                </p>
                                <div className="pt-4 border-t border-slate-100 flex justify-between items-center text-sm">
                                    <span className="text-slate-400">Verwaltet seit {new Date(prop.createdAt).getFullYear()}</span>
                                    <span className="text-cyan-600 font-medium group-hover:translate-x-1 transition-transform">
                                        Öffnen &rarr;
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    /* Documents List for Selected Property */
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {documents.length === 0 ? (
                            <div className="col-span-full py-12 text-center bg-white rounded-2xl border border-dashed border-slate-300">
                                <p className="text-slate-500">Keine Dokumente für diese Immobilie gefunden.</p>
                            </div>
                        ) : (
                            documents.map((doc) => (
                                <div
                                    key={doc._id}
                                    onClick={() => handleSelectDocument(doc)}
                                    className="group relative bg-white p-6 rounded-2xl border border-slate-200 transition-all duration-300 cursor-pointer hover:-translate-y-2 hover:shadow-xl hover:shadow-slate-200/50 hover:border-cyan-200"
                                >
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="p-3 bg-slate-50 rounded-xl group-hover:bg-cyan-50 transition-colors">
                                            <svg className="w-8 h-8 text-slate-400 group-hover:text-cyan-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                            </svg>
                                        </div>
                                        {doc.anomalies && doc.anomalies.length > 0 ? (
                                            <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-50 text-red-600 border border-red-100">
                                                {doc.anomalies.length} Fehler
                                            </span>
                                        ) : (
                                            <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.4)]"></div>
                                        )}
                                    </div>
                                    <h4 className="text-lg font-semibold text-slate-800 mb-2 truncate group-hover:text-cyan-600 transition-colors">
                                        {doc.documentName || doc.originalName}
                                    </h4>
                                    <p className="text-sm text-slate-500 mb-6 flex items-center gap-2">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                        {new Date(doc.uploadDate).toLocaleDateString('de-DE')}
                                    </p>
                                    <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-100">
                                        <span className={`text-xs font-bold tracking-wider uppercase ${doc.bill ? 'text-cyan-700' : 'text-yellow-600'}`}>
                                            {doc.bill ? 'Vollständig' : 'Wird verarbeitet'}
                                        </span>
                                        <span className="text-xs text-slate-500 group-hover:text-cyan-600 transition-colors">Ergebnis ansehen &rarr;</span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}

            </main>

        </div>
    );
};

export default AdminDashboard;
