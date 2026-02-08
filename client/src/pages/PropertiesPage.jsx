import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const PropertiesPage = () => {
    const { user } = useContext(AuthContext);
    const [properties, setProperties] = useState([]);
    const [selectedProperty, setSelectedProperty] = useState(null);
    const [documents, setDocuments] = useState([]);
    const [apartments, setApartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('documents'); // 'documents' or 'apartments'
    const navigate = useNavigate();

    // Modal States
    const [showCreateBuilding, setShowCreateBuilding] = useState(false);
    const [showCreateApartment, setShowCreateApartment] = useState(false);

    // Form States
    const [newBuilding, setNewBuilding] = useState({ name: '', street: '', city: '', postalCode: '' });
    const [newApartment, setNewApartment] = useState({ name: '', miteigentumsanteil: 0 });

    useEffect(() => {
        fetchProperties();
    }, []);

    useEffect(() => {
        if (selectedProperty) {
            fetchDocuments(selectedProperty._id);
            fetchApartments(selectedProperty._id);
        }
    }, [selectedProperty]);

    const fetchProperties = async () => {
        try {
            setLoading(true);
            const res = await axios.get('/api/buildings');
            setProperties(res.data);
            setLoading(false);
        } catch (err) {
            console.error('Error fetching properties', err);
            setLoading(false);
        }
    };

    const fetchDocuments = async (propertyId) => {
        try {
            const res = await axios.get(`/api/documents?buildingId=${propertyId}`);
            setDocuments(res.data);
        } catch (err) {
            console.error('Error fetching documents', err);
        }
    };

    const fetchApartments = async (propertyId) => {
        try {
            const res = await axios.get(`/api/apartments?buildingId=${propertyId}`);
            setApartments(res.data);
        } catch (err) {
            console.error('Error fetching apartments', err);
        }
    };

    const handleCreateBuilding = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/api/buildings', {
                name: newBuilding.name,
                address: {
                    street: newBuilding.street,
                    city: newBuilding.city,
                    postalCode: newBuilding.postalCode
                }
            });
            setShowCreateBuilding(false);
            setNewBuilding({ name: '', street: '', city: '', postalCode: '' });
            fetchProperties();
        } catch (err) {
            alert('Fehler beim Erstellen des Gebäudes');
        }
    };

    const handleCreateApartment = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/api/apartments', {
                name: newApartment.name,
                miteigentumsanteil: newApartment.miteigentumsanteil,
                buildingId: selectedProperty._id
            });
            setShowCreateApartment(false);
            setNewApartment({ name: '', miteigentumsanteil: 0 });
            fetchApartments(selectedProperty._id);
        } catch (err) {
            alert('Fehler beim Erstellen der Wohnung');
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-cyan-500 selection:text-white">
            <Navbar />

            <main className="max-w-7xl mx-auto px-6 lg:px-12 pt-32 pb-12 animate-fadeIn">
                <div className="flex justify-between items-end mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">
                            {selectedProperty ? selectedProperty.name : 'Immobilienverwaltung'}
                        </h1>
                        <p className="text-slate-500 mt-2">
                            {selectedProperty
                                ? `${selectedProperty.address?.street}, ${selectedProperty.address?.city}`
                                : 'Verwalten Sie Ihre Gebäude und Wohneinheiten effizient.'}
                        </p>
                    </div>
                    {selectedProperty ? (
                        <button
                            onClick={() => setSelectedProperty(null)}
                            className="text-slate-500 hover:text-slate-900 font-medium flex items-center gap-2 transition-colors"
                        >
                            &larr; Zurück zur Übersicht
                        </button>
                    ) : (
                        <button
                            onClick={() => setShowCreateBuilding(true)}
                            className="bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 rounded-xl font-medium transition-all shadow-lg hover:shadow-slate-900/20 flex items-center gap-2"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                            Gebäude hinzufügen
                        </button>
                    )}
                </div>

                {loading ? (
                    <div className="flex justify-center py-24">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900"></div>
                    </div>
                ) : !selectedProperty ? (
                    /* Property Grid */
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {properties.map(prop => (
                            <div
                                key={prop._id}
                                onClick={() => setSelectedProperty(prop)}
                                className="group bg-white p-6 rounded-2xl border border-slate-200 cursor-pointer hover:shadow-xl hover:shadow-slate-200/50 hover:border-cyan-200 transition-all duration-300"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div className="w-12 h-12 bg-slate-100 text-slate-600 rounded-xl flex items-center justify-center group-hover:bg-cyan-50 group-hover:text-cyan-600 transition-colors">
                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                        </svg>
                                    </div>
                                    <span className="text-xs font-bold px-2.5 py-1 bg-slate-100 rounded-lg text-slate-500 uppercase tracking-wide">
                                        Immobilie
                                    </span>
                                </div>
                                <h3 className="text-xl font-bold text-slate-800 mb-1 group-hover:text-cyan-700 transition-colors">{prop.name}</h3>
                                <p className="text-slate-500 text-sm mb-6">
                                    {prop.address?.street}, {prop.address?.postalCode} {prop.address?.city}
                                </p>
                                <div className="pt-4 border-t border-slate-50 flex justify-between items-center text-sm">
                                    <span className="text-slate-400 font-medium">Verwaltet seit {new Date(prop.createdAt).getFullYear()}</span>
                                    <span className="text-cyan-600 font-semibold flex items-center gap-1 group-hover:gap-2 transition-all">
                                        Öffnen <span aria-hidden="true">&rarr;</span>
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div>
                        {/* Tabs */}
                        <div className="flex space-x-1 bg-slate-100 p-1 rounded-xl w-fit mb-8">
                            <button
                                className={`px-6 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${activeTab === 'documents' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
                                onClick={() => setActiveTab('documents')}
                            >
                                Dokumente
                            </button>
                            <button
                                className={`px-6 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${activeTab === 'apartments' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
                                onClick={() => setActiveTab('apartments')}
                            >
                                Wohnungen <span className="ml-1 px-1.5 py-0.5 bg-slate-100 text-slate-500 rounded-md text-xs">{apartments.length}</span>
                            </button>
                        </div>

                        {/* Documents View */}
                        {activeTab === 'documents' && (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {documents.length === 0 ? (
                                    <div className="col-span-full py-16 text-center bg-white rounded-3xl border border-dashed border-slate-300">
                                        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                            <svg className="w-8 h-8 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                                        </div>
                                        <p className="text-slate-500 font-medium">Keine Dokumente für diese Immobilie gefunden.</p>
                                    </div>
                                ) : (
                                    documents.map((doc) => (
                                        <div
                                            key={doc._id}
                                            onClick={() => navigate(`/analysis?docId=${doc._id}`)}
                                            className="group relative bg-white p-6 rounded-2xl border border-slate-200 transition-all duration-300 cursor-pointer hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200/50 hover:border-cyan-200"
                                        >
                                            <div className="flex justify-between items-start mb-6">
                                                <div className="p-3 bg-slate-50 rounded-xl group-hover:bg-cyan-50 transition-colors">
                                                    <svg className="w-8 h-8 text-slate-400 group-hover:text-cyan-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                    </svg>
                                                </div>
                                                {doc.anomalies && doc.anomalies.length > 0 ? (
                                                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-50 text-red-600 border border-red-100 flex items-center gap-1.5">
                                                        <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                                                        {doc.anomalies.length} Fehler
                                                    </span>
                                                ) : (
                                                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-green-50 text-green-600 border border-green-100 flex items-center gap-1.5">
                                                        <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                                                        OK
                                                    </span>
                                                )}
                                            </div>
                                            <h4 className="text-lg font-semibold text-slate-800 mb-2 truncate group-hover:text-cyan-700 transition-colors">
                                                {doc.documentName || doc.originalName}
                                            </h4>
                                            <p className="text-sm text-slate-500 mb-6 flex items-center gap-2">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                                {new Date(doc.uploadDate).toLocaleDateString('de-DE')}
                                            </p>
                                            <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-50">
                                                <span className={`text-xs font-bold tracking-wider uppercase ${doc.bill ? 'text-cyan-700' : 'text-yellow-600'}`}>
                                                    {doc.bill ? 'Vollständig' : 'Wird verarbeitet'}
                                                </span>
                                                <span className="text-xs text-slate-400 group-hover:text-cyan-600 transition-colors font-medium">Details &rarr;</span>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}

                        {/* Apartments View */}
                        {activeTab === 'apartments' && (
                            <div>
                                <div className="flex justify-end mb-6">
                                    <button
                                        onClick={() => setShowCreateApartment(true)}
                                        className="bg-white border border-slate-200 hover:border-cyan-500 hover:text-cyan-600 text-slate-600 px-4 py-2 rounded-xl text-sm font-medium transition-all shadow-sm hover:shadow-md flex items-center gap-2"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                                        Wohnung hinzufügen
                                    </button>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {apartments.length === 0 ? (
                                        <div className="col-span-full py-16 text-center bg-white rounded-3xl border border-dashed border-slate-300">
                                            <p className="text-slate-500 font-medium">Keine Wohnungen angelegt.</p>
                                        </div>
                                    ) : (
                                        apartments.map(apt => (
                                            <div key={apt._id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                                                <div className="flex justify-between items-start mb-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 bg-slate-50 rounded-lg flex items-center justify-center text-slate-400">
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
                                                        </div>
                                                        <div>
                                                            <h4 className="text-lg font-bold text-slate-800">{apt.name}</h4>
                                                            <p className="text-xs text-slate-500">Miteigentumsanteil: {apt.miteigentumsanteil || 0}</p>
                                                        </div>
                                                    </div>
                                                    {apt.tenant ? (
                                                        <span className="px-2.5 py-1 bg-green-50 text-green-700 text-xs font-bold rounded-lg border border-green-100">Vermietet</span>
                                                    ) : (
                                                        <span className="px-2.5 py-1 bg-slate-100 text-slate-500 text-xs font-bold rounded-lg">Leerstehend</span>
                                                    )}
                                                </div>

                                                {apt.tenant ? (
                                                    <div className="mt-4 pt-4 border-t border-slate-50">
                                                        <p className="text-xs text-slate-400 uppercase tracking-widest font-bold mb-1">Mieter</p>
                                                        <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                                                            <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-xs text-slate-600">
                                                                {apt.tenant.username.charAt(0).toUpperCase()}
                                                            </div>
                                                            {apt.tenant.username}
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="mt-4 pt-4 border-t border-slate-50">
                                                        <p className="text-sm text-slate-400 italic">Kein Mieter zugewiesen.</p>
                                                    </div>
                                                )}
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Create Building Modal */}
                {showCreateBuilding && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
                        <div className="bg-white rounded-3xl p-8 w-full max-w-lg shadow-2xl animate-scaleIn">
                            <h2 className="text-2xl font-bold text-slate-900 mb-6">Neues Gebäude</h2>
                            <form onSubmit={handleCreateBuilding} className="space-y-5">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Name des Gebäudes</label>
                                    <input required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:bg-white outline-none transition-all"
                                        value={newBuilding.name} onChange={e => setNewBuilding({ ...newBuilding, name: e.target.value })} placeholder="z.B. Residenz am Park" />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Straße & Hausnummer</label>
                                    <input className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:bg-white outline-none transition-all"
                                        value={newBuilding.street} onChange={e => setNewBuilding({ ...newBuilding, street: e.target.value })} placeholder="Musterstraße 1" />
                                </div>
                                <div className="grid grid-cols-2 gap-5">
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 mb-2">PLZ</label>
                                        <input className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:bg-white outline-none transition-all"
                                            value={newBuilding.postalCode} onChange={e => setNewBuilding({ ...newBuilding, postalCode: e.target.value })} placeholder="12345" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 mb-2">Stadt</label>
                                        <input className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:bg-white outline-none transition-all"
                                            value={newBuilding.city} onChange={e => setNewBuilding({ ...newBuilding, city: e.target.value })} placeholder="Berlin" />
                                    </div>
                                </div>
                                <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-slate-100">
                                    <button type="button" onClick={() => setShowCreateBuilding(false)} className="px-6 py-2.5 text-slate-600 hover:bg-slate-100 rounded-xl font-medium transition-colors">Abbrechen</button>
                                    <button type="submit" className="px-6 py-2.5 bg-slate-900 text-white rounded-xl hover:bg-slate-800 font-medium shadow-lg hover:shadow-slate-900/20 transition-all">Erstellen</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Create Apartment Modal */}
                {showCreateApartment && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
                        <div className="bg-white rounded-3xl p-8 w-full max-w-lg shadow-2xl animate-scaleIn">
                            <h2 className="text-2xl font-bold text-slate-900 mb-2">Neue Wohnung</h2>
                            <p className="text-slate-500 mb-6">Für Gebäude: {selectedProperty.name}</p>

                            <form onSubmit={handleCreateApartment} className="space-y-5">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Wohnungsnummer / Name</label>
                                    <input required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:bg-white outline-none transition-all"
                                        value={newApartment.name} onChange={e => setNewApartment({ ...newApartment, name: e.target.value })} placeholder="z.B. WHG 01 (EG Links)" />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">Miteigentumsanteil (MEA)</label>
                                    <input type="number" step="0.01" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:bg-white outline-none transition-all"
                                        value={newApartment.miteigentumsanteil} onChange={e => setNewApartment({ ...newApartment, miteigentumsanteil: e.target.value })} placeholder="0" />
                                </div>
                                <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-slate-100">
                                    <button type="button" onClick={() => setShowCreateApartment(false)} className="px-6 py-2.5 text-slate-600 hover:bg-slate-100 rounded-xl font-medium transition-colors">Abbrechen</button>
                                    <button type="submit" className="px-6 py-2.5 bg-slate-900 text-white rounded-xl hover:bg-slate-800 font-medium shadow-lg hover:shadow-slate-900/20 transition-all">Erstellen</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

            </main>
        </div>
    );
};

export default PropertiesPage;
