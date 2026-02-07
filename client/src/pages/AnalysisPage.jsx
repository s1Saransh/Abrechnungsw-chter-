import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import FileUpload from '../components/FileUpload';
import AnalysisResult from '../components/AnalysisResult';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';

const AnalysisPage = () => {
    const [selectedDoc, setSelectedDoc] = useState(null);
    const [searchParams] = useSearchParams();
    const docId = searchParams.get('docId');

    useEffect(() => {
        if (docId) {
            fetchDocument(docId);
        }
    }, [docId]);

    const fetchDocument = async (id) => {
        try {
            const res = await axios.get(`/api/documents/${id}`);
            setSelectedDoc(res.data);
        } catch (err) {
            console.error('Error fetching document', err);
        }
    };

    const handleUploadSuccess = (response) => {
        const newDoc = { ...response.document, bill: response.bill };
        setSelectedDoc(newDoc);
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
            {/* Background Gradients */}
            <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
                <div className="absolute top-[10%] right-[20%] w-[30%] h-[30%] rounded-full bg-cyan-100/50 blur-[100px]" />
                <div className="absolute bottom-[20%] left-[10%] w-[25%] h-[25%] rounded-full bg-blue-100/50 blur-[100px]" />
            </div>

            <Navbar />

            <main className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12 py-12 animate-fadeIn">
                <div className="space-y-12">

                    {/* Header */}
                    <div className="text-center">
                        <h1 className="text-3xl font-bold text-slate-900 mb-2">Analyse & Auswertung</h1>
                        <p className="text-slate-500">Laden Sie eine neue Abrechnung hoch oder sehen Sie sich Details an.</p>
                    </div>

                    {!selectedDoc ? (
                        <div className="max-w-xl mx-auto">
                            <div className="bg-white rounded-3xl border border-slate-200 p-1 shadow-xl shadow-slate-200/50">
                                <div className="p-8 border border-slate-100 rounded-[1.3rem] bg-slate-50/50">
                                    <h2 className="text-xl font-semibold text-slate-800 mb-6 text-center">Neues Dokument hochladen</h2>
                                    <FileUpload onUploadSuccess={handleUploadSuccess} />
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="max-w-5xl mx-auto space-y-6">
                            <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg shadow-md shadow-cyan-500/20">
                                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500 uppercase tracking-wider font-bold">Aktuelles Dokument</p>
                                        <h2 className="text-slate-900 font-semibold">{selectedDoc.documentName}</h2>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setSelectedDoc(null)}
                                        className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-sm font-medium text-slate-600 transition-colors"
                                    >
                                        Neues Dokument scannen
                                    </button>
                                    <button
                                        onClick={async () => {
                                            if (window.confirm('Möchten Sie dieses Dokument wirklich löschen?')) {
                                                try {
                                                    await axios.delete(`/api/documents/${selectedDoc._id}`);
                                                    setSelectedDoc(null);
                                                    window.location.href = '/analysis';
                                                } catch (err) {
                                                    console.error('Error deleting document', err);
                                                    alert(`Fehler beim Löschen: ${err.response?.data?.message || err.message}`);
                                                }
                                            }
                                        }}
                                        className="px-4 py-2 rounded-lg bg-red-50 hover:bg-red-100 text-sm font-medium text-red-600 transition-colors"
                                    >
                                        Löschen
                                    </button>
                                </div>
                            </div>

                            <AnalysisResult document={selectedDoc} onUpdate={setSelectedDoc} />
                        </div>
                    )}
                </div>
            </main >
        </div >
    );
};

export default AnalysisPage;
