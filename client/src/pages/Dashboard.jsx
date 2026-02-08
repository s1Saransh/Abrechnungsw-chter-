import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
    const { user } = useContext(AuthContext);
    const [documents, setDocuments] = useState([]);
    const navigate = useNavigate();

    const [deleteDocId, setDeleteDocId] = useState(null);

    useEffect(() => {
        fetchDocuments();
    }, []);

    const fetchDocuments = async () => {
        try {
            const res = await axios.get('/api/documents');
            const docs = res.data;
            setDocuments(docs);
        } catch (err) {
            console.error('Error fetching documents', err);
        }
    };

    const confirmDelete = async () => {
        if (!deleteDocId) return;

        try {
            await axios.delete(`/api/documents/${deleteDocId}`);
            setDocuments(documents.filter(doc => doc._id !== deleteDocId));
            setDeleteDocId(null);
        } catch (err) {
            console.error('Error deleting document', err);
            alert(`Fehler beim Löschen des Dokuments: ${err.response?.data?.message || err.message}`);
            setDeleteDocId(null);
        }
    };

    const handleDeleteClick = (e, id) => {
        e.stopPropagation();
        e.preventDefault();
        setDeleteDocId(id);
    };

    const handleSelectDocument = (doc) => {
        navigate(`/analysis?docId=${doc._id}`);
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
            {/* Background Gradients (Subtle Light Mode) */}
            <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
                <div className="absolute top-[10%] left-[20%] w-[30%] h-[30%] rounded-full bg-cyan-100/50 blur-[100px]" />
                <div className="absolute bottom-[20%] right-[10%] w-[25%] h-[25%] rounded-full bg-blue-100/50 blur-[100px]" />
            </div>

            <Navbar />

            {/* Custom Delete Confirmation Modal */}
            {deleteDocId && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 transform transition-all scale-100">
                        <div className="flex items-center justify-center w-12 h-12 mx-auto bg-red-100 rounded-full mb-4">
                            <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-bold text-center text-slate-900 mb-2">Dokument löschen?</h3>
                        <p className="text-slate-500 text-center mb-6">
                            Sind Sie sicher, dass Sie dieses Dokument unwiderruflich löschen möchten? Alle zugehörigen Analysedaten gehen verloren.
                        </p>
                        <div className="flex gap-3 justify-center">
                            <button
                                onClick={() => setDeleteDocId(null)}
                                className="px-5 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-medium hover:bg-slate-200 transition-colors"
                            >
                                Abbrechen
                            </button>
                            <button
                                onClick={confirmDelete}
                                className="px-5 py-2.5 rounded-xl bg-red-600 text-white font-medium hover:bg-red-700 shadow-lg shadow-red-500/30 transition-colors"
                            >
                                Löschen
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <main className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 py-20 animate-fadeIn">
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6 mt-8">
                    <div>
                        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight mb-2">Willkommen zurück, <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 to-blue-600">{user?.username}</span></h1>
                        <p className="text-slate-500 text-lg font-light">Hier ist eine Übersicht Ihrer bisherigen Analysen.</p>
                    </div>
                    <button
                        onClick={() => navigate('/analysis')}
                        className="px-8 py-4 rounded-2xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold shadow-xl shadow-cyan-500/30 transition-all hover:-translate-y-1 hover:shadow-2xl hover:shadow-cyan-500/40"
                    >
                        + Neue Analyse starten
                    </button>
                </div>

                {/* Documents List */}
                <section>
                    <div className="mb-8 flex items-center justify-between border-b border-slate-200 pb-6">
                        <div className="flex items-center gap-3">
                            <h2 className="text-2xl font-bold text-slate-800">Verlauf</h2>
                            <span className="text-xs font-bold text-cyan-600 bg-cyan-50 px-3 py-1 rounded-full border border-cyan-100">
                                {documents.length} DOKUMENTE
                            </span>
                        </div>
                    </div>

                    {documents.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-32 bg-white rounded-[2.5rem] border-2 border-dashed border-slate-200 group hover:border-cyan-200 transition-colors">
                            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6 group-hover:bg-cyan-50 transition-colors">
                                <svg className="w-10 h-10 text-slate-300 group-hover:text-cyan-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                            </div>
                            <p className="text-slate-500 mb-6 text-lg font-medium">Noch keine Analysen vorhanden.</p>
                            <button
                                onClick={() => navigate('/analysis')}
                                className="px-6 py-2.5 rounded-xl text-cyan-600 font-bold hover:bg-cyan-50 transition-colors"
                            >
                                Jetzt erste Abrechnung prüfen
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {documents.map((doc) => (
                                <div
                                    key={doc._id}
                                    onClick={() => handleSelectDocument(doc)}
                                    className="group relative bg-white p-6 rounded-[2rem] border border-slate-100 transition-all duration-300 cursor-pointer hover:-translate-y-2 hover:shadow-2xl hover:shadow-slate-200/50 hover:border-cyan-200 flex flex-col h-full"
                                >
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="p-4 bg-slate-50 rounded-2xl group-hover:bg-cyan-50 transition-colors duration-300">
                                            <svg className="w-8 h-8 text-slate-400 group-hover:text-cyan-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                            </svg>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {doc.anomalies && doc.anomalies.length > 0 ? (
                                                <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-50 text-red-600 border border-red-100 shadow-sm">
                                                    {doc.anomalies.length} Fehler
                                                </span>
                                            ) : (
                                                <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-100">
                                                    <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                                                    <span className="text-xs font-bold text-emerald-600">OK</span>
                                                </div>
                                            )}

                                            {/* Delete Button */}
                                            <button
                                                onClick={(e) => handleDeleteClick(e, doc._id)}
                                                className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors z-10"
                                                title="Dokument löschen"
                                            >
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                            </button>
                                        </div>
                                    </div>

                                    <h4 className="text-lg font-bold text-slate-800 mb-2 truncate group-hover:text-cyan-600 transition-colors">
                                        {doc.documentName || doc.originalName}
                                    </h4>
                                    <p className="text-sm font-medium text-slate-400 mb-8 flex items-center gap-2">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                        {new Date(doc.uploadDate).toLocaleDateString('de-DE')}
                                    </p>

                                    <div className="flex items-center justify-between mt-auto pt-5 border-t border-slate-50">
                                        <span className={`text-xs font-extrabold tracking-wider uppercase ${doc.bill ? 'text-cyan-600' : 'text-amber-500 flex items-center gap-1'}`}>
                                            {doc.bill ? 'ABGESCHLOSSEN' : (
                                                <><span className="animate-pulse">●</span> PROCESSING</>
                                            )}
                                        </span>
                                        <span className="text-sm font-bold text-slate-300 group-hover:translate-x-1 transition-transform group-hover:text-cyan-600">Details &rarr;</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
};

export default Dashboard;
