import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import axios from 'axios';

const UsersPage = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        role: 'tenant',
        buildingId: '',
        apartmentId: ''
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Building and apartment state
    const [buildings, setBuildings] = useState([]);
    const [apartments, setApartments] = useState([]);
    const [loadingBuildings, setLoadingBuildings] = useState(false);
    const [loadingApartments, setLoadingApartments] = useState(false);

    // Redirect non-admin users
    useEffect(() => {
        if (user && user.role !== 'admin') {
            navigate('/dashboard');
        }
    }, [user, navigate]);

    useEffect(() => {
        fetchUsers();
        fetchBuildings();
    }, []);

    // Fetch apartments when building is selected
    useEffect(() => {
        const fetchApartments = async () => {
            if (!formData.buildingId) {
                setApartments([]);
                return;
            }

            setLoadingApartments(true);
            try {
                const token = localStorage.getItem('token');
                const res = await axios.get(`/api/apartments?buildingId=${formData.buildingId}`, {
                    headers: { 'x-auth-token': token }
                });
                setApartments(res.data);
            } catch (err) {
                console.error('Error fetching apartments:', err);
            } finally {
                setLoadingApartments(false);
            }
        };
        fetchApartments();
    }, [formData.buildingId]);

    const fetchUsers = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('/api/users', {
                headers: { 'x-auth-token': token }
            });
            setUsers(res.data);
        } catch (err) {
            console.error('Error fetching users:', err);
            setError('Fehler beim Laden der Benutzer');
        } finally {
            setLoading(false);
        }
    };

    const fetchBuildings = async () => {
        setLoadingBuildings(true);
        try {
            const res = await axios.get('/api/buildings');
            setBuildings(res.data);
        } catch (err) {
            console.error('Error fetching buildings:', err);
        } finally {
            setLoadingBuildings(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        try {
            const token = localStorage.getItem('token');

            if (editingUser) {
                const updateData = { ...formData };
                if (!updateData.password) delete updateData.password;

                await axios.put(`/api/users/${editingUser._id}`, updateData, {
                    headers: { 'x-auth-token': token }
                });
                setSuccess('Benutzer erfolgreich aktualisiert');
            } else {
                await axios.post('/api/users', formData, {
                    headers: { 'x-auth-token': token }
                });
                setSuccess('Benutzer erfolgreich erstellt');
            }

            resetForm();
            fetchUsers();
        } catch (err) {
            setError(err.response?.data?.message || 'Fehler beim Speichern');
        }
    };

    const handleEdit = async (userToEdit) => {
        setEditingUser(userToEdit);

        // Find if user has an apartment assigned
        let userBuildingId = '';
        let userApartmentId = '';

        try {
            const token = localStorage.getItem('token');
            // Find apartment where this user is the tenant
            const apartmentsRes = await axios.get('/api/apartments', {
                headers: { 'x-auth-token': token }
            });
            const userApartment = apartmentsRes.data.find(apt => apt.tenant?._id === userToEdit._id || apt.tenant === userToEdit._id);
            if (userApartment) {
                userApartmentId = userApartment._id;
                userBuildingId = userApartment.building?._id || userApartment.building;
            }
        } catch (err) {
            console.error('Error fetching user apartment:', err);
        }

        setFormData({
            username: userToEdit.username,
            email: userToEdit.email,
            password: '',
            role: userToEdit.role,
            buildingId: userBuildingId,
            apartmentId: userApartmentId
        });
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Möchten Sie diesen Benutzer wirklich löschen?')) return;

        try {
            const token = localStorage.getItem('token');
            await axios.delete(`/api/users/${id}`, {
                headers: { 'x-auth-token': token }
            });
            setSuccess('Benutzer erfolgreich gelöscht');
            fetchUsers();
        } catch (err) {
            setError(err.response?.data?.message || 'Fehler beim Löschen');
        }
    };

    const resetForm = () => {
        setFormData({
            username: '',
            email: '',
            password: '',
            role: 'tenant',
            buildingId: '',
            apartmentId: ''
        });
        setEditingUser(null);
        setShowForm(false);
        setApartments([]);
    };

    const getRoleBadgeColor = (role) => {
        switch (role) {
            case 'admin':
                return 'bg-purple-100 text-purple-700';
            case 'property_manager':
                return 'bg-blue-100 text-blue-700';
            default:
                return 'bg-gray-100 text-gray-700';
        }
    };

    const getRoleLabel = (role) => {
        switch (role) {
            case 'admin':
                return 'Administrator';
            case 'property_manager':
                return 'Hausverwalter';
            default:
                return 'Mieter';
        }
    };

    // Get user's apartment info from the apartments list
    const getUserApartmentInfo = (userId) => {
        // We'd need to fetch this from apartments endpoint
        // For now just return placeholder
        return null;
    };

    if (!user || user.role !== 'admin') {
        return null;
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
            <Navbar />

            <main className="max-w-6xl mx-auto px-4 pt-32 pb-12">
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Benutzerverwaltung</h1>
                        <p className="text-gray-600 mt-1">Verwalten Sie alle Benutzer</p>
                    </div>
                    <button
                        onClick={() => setShowForm(!showForm)}
                        className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg shadow-blue-500/25"
                    >
                        {showForm ? 'Abbrechen' : '+ Neuer Benutzer'}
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
                            {editingUser ? 'Benutzer bearbeiten' : 'Neuen Benutzer erstellen'}
                        </h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Benutzername</label>
                                    <input
                                        type="text"
                                        value={formData.username}
                                        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        placeholder="max.mustermann"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">E-Mail</label>
                                    <input
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        placeholder="max@example.com"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Passwort {editingUser && <span className="text-gray-400 font-normal">(leer lassen = unverändert)</span>}
                                    </label>
                                    <input
                                        type="password"
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        placeholder="••••••••"
                                        required={!editingUser}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Rolle</label>
                                    <select
                                        value={formData.role}
                                        onChange={(e) => setFormData({ ...formData, role: e.target.value, buildingId: '', apartmentId: '' })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    >
                                        <option value="tenant">Mieter</option>
                                        <option value="property_manager">Hausverwalter</option>
                                        <option value="admin">Administrator</option>
                                    </select>
                                </div>

                                {/* Building and Apartment selection for tenants */}
                                {formData.role === 'tenant' && (
                                    <>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Gebäude</label>
                                            <select
                                                value={formData.buildingId}
                                                onChange={(e) => setFormData({ ...formData, buildingId: e.target.value, apartmentId: '' })}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                disabled={loadingBuildings}
                                            >
                                                <option value="">
                                                    {loadingBuildings ? 'Laden...' : 'Gebäude auswählen...'}
                                                </option>
                                                {buildings.map((building) => (
                                                    <option key={building._id} value={building._id}>
                                                        {building.name}
                                                        {building.address?.city && ` - ${building.address.city}`}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Wohnung</label>
                                            <select
                                                value={formData.apartmentId}
                                                onChange={(e) => setFormData({ ...formData, apartmentId: e.target.value })}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                disabled={loadingApartments || !formData.buildingId}
                                            >
                                                <option value="">
                                                    {!formData.buildingId
                                                        ? 'Zuerst Gebäude wählen...'
                                                        : loadingApartments
                                                            ? 'Laden...'
                                                            : 'Wohnung auswählen...'}
                                                </option>
                                                {apartments.map((apartment) => (
                                                    <option key={apartment._id} value={apartment._id}>
                                                        {apartment.name}
                                                        {apartment.miteigentumsanteil > 0 && ` (${apartment.miteigentumsanteil}%)`}
                                                        {apartment.tenant && ` - Belegt`}
                                                    </option>
                                                ))}
                                            </select>
                                            {apartments.length === 0 && formData.buildingId && !loadingApartments && (
                                                <p className="mt-1 text-xs text-gray-400">
                                                    Keine Wohnungen in diesem Gebäude vorhanden
                                                </p>
                                            )}
                                        </div>
                                    </>
                                )}
                            </div>
                            <div className="flex gap-3">
                                <button
                                    type="submit"
                                    className="px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
                                >
                                    {editingUser ? 'Speichern' : 'Erstellen'}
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

                {/* Users List */}
                {loading ? (
                    <div className="flex justify-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                    </div>
                ) : users.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-2xl shadow-lg border border-slate-200">
                        <div className="text-gray-400 mb-4">
                            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                            </svg>
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">Keine Benutzer vorhanden</h3>
                        <p className="text-gray-500">Erstellen Sie Ihren ersten Benutzer.</p>
                    </div>
                ) : (
                    <div className="bg-white rounded-2xl shadow-lg shadow-slate-200/50 border border-slate-200 overflow-hidden">
                        <table className="w-full">
                            <thead className="bg-slate-50 border-b border-slate-200">
                                <tr>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Benutzer</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">E-Mail</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Rolle</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Erstellt am</th>
                                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">Aktionen</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {users.map((u) => (
                                    <tr key={u._id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
                                                    <span className="text-white font-semibold text-sm">
                                                        {u.username.charAt(0).toUpperCase()}
                                                    </span>
                                                </div>
                                                <div>
                                                    <p className="font-medium text-gray-900">{u.username}</p>
                                                    {u._id === user._id && (
                                                        <span className="text-xs text-gray-400">(Sie)</span>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-gray-600">{u.email}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getRoleBadgeColor(u.role)}`}>
                                                {getRoleLabel(u.role)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-gray-500 text-sm">
                                            {new Date(u.createdAt).toLocaleDateString('de-DE')}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => handleEdit(u)}
                                                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                    title="Bearbeiten"
                                                >
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                    </svg>
                                                </button>
                                                {u._id !== user._id && (
                                                    <button
                                                        onClick={() => handleDelete(u._id)}
                                                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                        title="Löschen"
                                                    >
                                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                        </svg>
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </main>
        </div>
    );
};

export default UsersPage;
