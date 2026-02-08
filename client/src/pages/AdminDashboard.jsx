import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
    const { user } = useContext(AuthContext);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            setLoading(true);
            const res = await axios.get('/api/admin/stats');
            setStats(res.data);
            setLoading(false);
        } catch (err) {
            console.error('Error fetching admin stats', err);
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-cyan-500 selection:text-white">
            <Navbar />

            <main className="max-w-7xl mx-auto px-6 lg:px-8 py-20 animate-fadeIn">
                <header className="mb-12 mt-8">
                    <h1 className="text-5xl font-extrabold text-slate-900 tracking-tight mb-3 bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700">Admin Dashboard</h1>
                    <p className="text-slate-500 text-xl font-light">Willkommen zurück. Hier ist der aktuelle Systemstatus.</p>
                </header>

                {loading ? (
                    <div className="flex justify-center py-32">
                        <div className="animate-spin rounded-full h-16 w-16 border-4 border-slate-100 border-t-cyan-500"></div>
                    </div>
                ) : (
                    <>
                        {/* Stats Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
                            {/* Users Stat */}
                            <div className="bg-white p-8 rounded-[2rem] shadow-xl shadow-slate-200/50 border border-slate-100 hover:shadow-2xl hover:shadow-blue-500/10 hover:-translate-y-2 transition-all duration-300 group">
                                <div className="flex justify-between items-start mb-6">
                                    <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
                                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                                    </div>
                                    <span className="text-4xl font-black text-slate-900 tracking-tight">{stats?.counts?.users || 0}</span>
                                </div>
                                <h3 className="text-xl font-bold text-slate-800 mb-1">Benutzer</h3>
                                <p className="text-slate-400 font-medium">Registriert im System</p>
                            </div>

                            {/* Buildings Stat */}
                            <div className="bg-white p-8 rounded-[2rem] shadow-xl shadow-slate-200/50 border border-slate-100 hover:shadow-2xl hover:shadow-cyan-500/10 hover:-translate-y-2 transition-all duration-300 group">
                                <div className="flex justify-between items-start mb-6">
                                    <div className="p-4 bg-cyan-50 text-cyan-600 rounded-2xl group-hover:bg-cyan-600 group-hover:text-white transition-colors duration-300">
                                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                                    </div>
                                    <span className="text-4xl font-black text-slate-900 tracking-tight">{stats?.counts?.buildings || 0}</span>
                                </div>
                                <h3 className="text-xl font-bold text-slate-800 mb-1">Immobilien</h3>
                                <p className="text-slate-400 font-medium">Verwaltete Objekte</p>
                            </div>

                            {/* Documents Stat */}
                            <div className="bg-white p-8 rounded-[2rem] shadow-xl shadow-slate-200/50 border border-slate-100 hover:shadow-2xl hover:shadow-emerald-500/10 hover:-translate-y-2 transition-all duration-300 group">
                                <div className="flex justify-between items-start mb-6">
                                    <div className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl group-hover:bg-emerald-600 group-hover:text-white transition-colors duration-300">
                                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                                    </div>
                                    <span className="text-4xl font-black text-slate-900 tracking-tight">{stats?.counts?.documents || 0}</span>
                                </div>
                                <h3 className="text-xl font-bold text-slate-800 mb-1">Dokumente</h3>
                                <p className="text-slate-400 font-medium">Erfolgreich analysiert</p>
                            </div>
                        </div>

                        {/* Recent Activity & Quick Actions */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                            {/* Quick Actions */}
                            <div className="lg:col-span-1 space-y-8">
                                <h2 className="text-2xl font-bold text-slate-800 px-2">Schnellzugriff</h2>
                                <div className="bg-white rounded-[2rem] p-6 border border-slate-100 shadow-xl shadow-slate-200/40 space-y-4">
                                    <button
                                        onClick={() => navigate('/properties')}
                                        className="w-full flex items-center justify-between p-4 rounded-2xl bg-slate-50 hover:bg-slate-100 transition-all group duration-300"
                                    >
                                        <div className="flex items-center gap-5">
                                            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-slate-400 shadow-sm border border-slate-100 group-hover:text-cyan-600 group-hover:border-cyan-100 group-hover:shadow-md transition-all">
                                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                                            </div>
                                            <div className="text-left">
                                                <h4 className="font-bold text-slate-800 text-lg">Immobilie</h4>
                                                <p className="text-sm font-medium text-slate-400">Neues Gebäude anlegen</p>
                                            </div>
                                        </div>
                                        <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-slate-300 group-hover:text-cyan-600 group-hover:translate-x-1 transition-all shadow-sm">
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" /></svg>
                                        </div>
                                    </button>

                                    <button
                                        onClick={() => navigate('/users')}
                                        className="w-full flex items-center justify-between p-4 rounded-2xl bg-slate-50 hover:bg-slate-100 transition-all group duration-300"
                                    >
                                        <div className="flex items-center gap-5">
                                            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-slate-400 shadow-sm border border-slate-100 group-hover:text-blue-600 group-hover:border-blue-100 group-hover:shadow-md transition-all">
                                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" /></svg>
                                            </div>
                                            <div className="text-left">
                                                <h4 className="font-bold text-slate-800 text-lg">Benutzer</h4>
                                                <p className="text-sm font-medium text-slate-400">Account erstellen</p>
                                            </div>
                                        </div>
                                        <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-slate-300 group-hover:text-blue-600 group-hover:translate-x-1 transition-all shadow-sm">
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" /></svg>
                                        </div>
                                    </button>
                                </div>

                                <div className="bg-slate-900 rounded-[2rem] p-8 text-white shadow-2xl shadow-slate-900/20 relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/20 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-cyan-500/30 transition-all duration-700"></div>
                                    <h3 className="text-xl font-bold mb-2 relative z-10">System Status</h3>
                                    <p className="text-slate-400 text-sm mb-6 relative z-10 font-medium">Alle Dienste laufen normal.</p>
                                    <div className="flex items-center gap-3 text-sm relative z-10 bg-white/10 w-fit px-4 py-2 rounded-full backdrop-blur-md">
                                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.5)] animate-pulse"></span>
                                        <span className="text-emerald-100 font-bold tracking-wide">OPERATIONAL</span>
                                    </div>
                                </div>
                            </div>

                            {/* Recent Activity List */}
                            <div className="lg:col-span-2">
                                <h2 className="text-2xl font-bold text-slate-800 mb-8 px-2">Letzte Aktivitäten</h2>
                                <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/40 overflow-hidden">
                                    {/* Recent Users */}
                                    <div className="p-8 border-b border-slate-50">
                                        <div className="flex items-center justify-between mb-6">
                                            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Neue Benutzer</h3>
                                            <button onClick={() => navigate('/users')} className="text-sm font-bold text-blue-600 hover:text-blue-700 hover:underline">Alle anzeigen</button>
                                        </div>
                                        <div className="space-y-4">
                                            {stats?.recentActivity?.users?.map(u => (
                                                <div key={u._id} className="flex items-center justify-between group p-3 rounded-2xl hover:bg-slate-50 transition-colors">
                                                    <div className="flex items-center gap-4">
                                                        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-sm text-white font-bold shadow-md ${u.role === 'admin' ? 'bg-purple-500 shadow-purple-200' : 'bg-blue-500 shadow-blue-200'} group-hover:scale-110 transition-transform`}>
                                                            {u.username.charAt(0).toUpperCase()}
                                                        </div>
                                                        <div>
                                                            <p className="font-bold text-slate-800">{u.username}</p>
                                                            <p className="text-xs font-medium text-slate-400">{u.email}</p>
                                                        </div>
                                                    </div>
                                                    <span className="text-xs font-semibold text-slate-400 bg-white px-3 py-1 rounded-full border border-slate-100 shadow-sm">{new Date(u.createdAt).toLocaleDateString('de-DE')}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Recent Documents */}
                                    <div className="p-8 bg-slate-50/50">
                                        <div className="flex items-center justify-between mb-6">
                                            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Letzte Dokumente</h3>
                                            <button onClick={() => navigate('/analysis')} className="text-sm font-bold text-cyan-600 hover:text-cyan-700 hover:underline">Alle anzeigen</button>
                                        </div>
                                        <div className="space-y-4">
                                            {stats?.recentActivity?.documents?.map(d => (
                                                <div key={d._id} className="flex items-center justify-between group p-3 rounded-2xl bg-white border border-slate-100 hover:border-cyan-200 hover:shadow-md transition-all">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-10 h-10 rounded-2xl bg-orange-50 flex items-center justify-center text-orange-500 group-hover:bg-orange-100 transition-colors">
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                                                        </div>
                                                        <div>
                                                            <p className="font-bold text-slate-800 truncate max-w-[150px] md:max-w-[250px]">{d.originalName}</p>
                                                            <p className="text-xs font-medium text-slate-500">von <span className="text-slate-700">{d.tenant?.username || 'Unbekannt'}</span></p>
                                                        </div>
                                                    </div>
                                                    <span className="text-xs font-semibold text-slate-400">{new Date(d.uploadDate).toLocaleDateString('de-DE')}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </>
                )}
            </main>
        </div>
    );
};

export default AdminDashboard;
