import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import axios from 'axios';

const PropertiesPage = () => {
    const { user } = useContext(AuthContext);
    const [properties, setProperties] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingProperty, setEditingProperty] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        unitLocation: '',
        miteigentumsanteil: '',
        address: { street: '', city: '', postalCode: '' }
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        fetchProperties();
    }, []);

    const fetchProperties = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('/api/properties', {
                headers: { 'x-auth-token': token }
            });
            setProperties(res.data);
        } catch (err) {
            console.error('Error fetching properties:', err);
            setError('Fehler beim Laden der Immobilien');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        try {
            const token = localStorage.getItem('token');
            const payload = {
                ...formData,
                miteigentumsanteil: parseFloat(formData.miteigentumsanteil) || 0
            };

            if (editingProperty) {
                await axios.put(`/api/properties/${editingProperty._id}`, payload, {
                    headers: { 'x-auth-token': token }
                });
                setSuccess('Immobilie erfolgreich aktualisiert');
            } else {
                await axios.post('/api/properties', payload, {
                    headers: { 'x-auth-token': token }
                });
                setSuccess('Immobilie erfolgreich hinzugefügt');
            }

            setFormData({
                name: '',
                unitLocation: '',
                miteigentumsanteil: '',
                address: { street: '', city: '', postalCode: '' }
            });
            setShowForm(false);
            setEditingProperty(null);
            fetchProperties();
        } catch (err) {
            setError(err.response?.data?.message || 'Fehler beim Speichern');
        }
    };

    const handleEdit = (property) => {
        setEditingProperty(property);
        setFormData({
            name: property.name,
            unitLocation: property.unitLocation,
            miteigentumsanteil: property.miteigentumsanteil?.toString() || '',
            address: property.address || { street: '', city: '', postalCode: '' }
        });
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Möchten Sie diese Immobilie wirklich löschen?')) return;

        try {
            const token = localStorage.getItem('token');
            await axios.delete(`/api/properties/${id}`, {
                headers: { 'x-auth-token': token }
            });
            setSuccess('Immobilie erfolgreich gelöscht');
            fetchProperties();
        } catch (err) {
            setError(err.response?.data?.message || 'Fehler beim Löschen');
        }
    };

    const resetForm = () => {
        setFormData({
            name: '',
            unitLocation: '',
            miteigentumsanteil: '',
            address: { street: '', city: '', postalCode: '' }
        });
        setEditingProperty(null);
        setShowForm(false);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
            <Navbar />

            <main className="max-w-6xl mx-auto px-4 py-8">
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Meine Immobilien</h1>
                        <p className="text-gray-600 mt-1">Verwalten Sie Ihre Einheiten</p>
                    </div>
                    <button
                        onClick={() => setShowForm(!showForm)}
                        className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg shadow-blue-500/25"
                    >
                        {showForm ? 'Abbrechen' : '+ Neue Immobilie'}
                    </button>
                </div>

                {/* Messages */}
                {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700">
                        {error}
                    </div>
                )}
                {success && (
                    <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl text-green-700">
                        {success}
                    </div>
                )}

                {/* Form */}
                {showForm && (
                    <div className="mb-8 bg-white rounded-2xl shadow-xl shadow-slate-200/50 p-6 border border-slate-200">
                        <h2 className="text-xl font-semibold mb-4">
                            {editingProperty ? 'Immobilie bearbeiten' : 'Neue Immobilie hinzufügen'}
                        </h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                                    <input
                                        type="text"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        placeholder="z.B. Wohnung Frankfurt"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Einheit</label>
                                    <input
                                        type="text"
                                        value={formData.unitLocation}
                                        onChange={(e) => setFormData({ ...formData, unitLocation: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        placeholder="z.B. Wohnung 3, 2. OG"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Miteigentumsanteil (%)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={formData.miteigentumsanteil}
                                        onChange={(e) => setFormData({ ...formData, miteigentumsanteil: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        placeholder="z.B. 5.25"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Straße</label>
                                    <input
                                        type="text"
                                        value={formData.address.street}
                                        onChange={(e) => setFormData({
                                            ...formData,
                                            address: { ...formData.address, street: e.target.value }
                                        })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        placeholder="Musterstraße 123"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Stadt</label>
                                    <input
                                        type="text"
                                        value={formData.address.city}
                                        onChange={(e) => setFormData({
                                            ...formData,
                                            address: { ...formData.address, city: e.target.value }
                                        })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        placeholder="Frankfurt"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">PLZ</label>
                                    <input
                                        type="text"
                                        value={formData.address.postalCode}
                                        onChange={(e) => setFormData({
                                            ...formData,
                                            address: { ...formData.address, postalCode: e.target.value }
                                        })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        placeholder="60311"
                                    />
                                </div>
                            </div>
                            <div className="flex gap-3">
                                <button
                                    type="submit"
                                    className="px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
                                >
                                    {editingProperty ? 'Speichern' : 'Hinzufügen'}
                                </button>
                                <button
                                    type="button"
                                    onClick={resetForm}
                                    className="px-6 py-2 bg-gray-200 text-gray-700 font-medium rounded-lg hover:bg-gray-300 transition-colors"
                                >
                                    Abbrechen
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Properties List */}
                {loading ? (
                    <div className="flex justify-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                    </div>
                ) : properties.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-2xl shadow-lg border border-slate-200">
                        <div className="text-gray-400 mb-4">
                            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                            </svg>
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">Keine Immobilien vorhanden</h3>
                        <p className="text-gray-500">Fügen Sie Ihre erste Immobilie hinzu, um loszulegen.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {properties.map((property) => (
                            <div key={property._id} className="bg-white rounded-2xl shadow-lg shadow-slate-200/50 border border-slate-200 overflow-hidden hover:shadow-xl transition-shadow">
                                <div className="p-6">
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                                            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                            </svg>
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleEdit(property)}
                                                className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                            >
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                </svg>
                                            </button>
                                            <button
                                                onClick={() => handleDelete(property._id)}
                                                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                            >
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                            </button>
                                        </div>
                                    </div>
                                    <h3 className="text-lg font-semibold text-gray-900 mb-1">{property.name}</h3>
                                    <p className="text-sm text-gray-600 mb-3">{property.unitLocation}</p>
                                    {property.miteigentumsanteil > 0 && (
                                        <div className="inline-flex items-center px-3 py-1 bg-blue-50 text-blue-700 text-sm font-medium rounded-full">
                                            {property.miteigentumsanteil}% Anteil
                                        </div>
                                    )}
                                    {property.address?.city && (
                                        <p className="text-xs text-gray-400 mt-3">
                                            {property.address.street && `${property.address.street}, `}
                                            {property.address.postalCode} {property.address.city}
                                        </p>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
};

export default PropertiesPage;
