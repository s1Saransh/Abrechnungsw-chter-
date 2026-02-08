import React, { useContext } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const isActive = (path) => {
        return location.pathname === path;
    };

    const [searchQuery, setSearchQuery] = React.useState('');
    const [searchResults, setSearchResults] = React.useState(null);
    const [showResults, setShowResults] = React.useState(false);
    const searchRef = React.useRef(null);
    const [isSearching, setIsSearching] = React.useState(false);

    // Close search results when clicking outside
    React.useEffect(() => {
        const handleClickOutside = (event) => {
            if (searchRef.current && !searchRef.current.contains(event.target)) {
                setShowResults(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    React.useEffect(() => {
        const delayDebounceFn = setTimeout(async () => {
            if (searchQuery.length >= 2) {
                setIsSearching(true);
                try {
                    const res = await axios.get(`/api/search?q=${searchQuery}`);
                    setSearchResults(res.data);
                    setShowResults(true);
                } catch (error) {
                    console.error("Search error", error);
                } finally {
                    setIsSearching(false);
                }
            } else {
                setSearchResults(null);
            }
        }, 300);

        return () => clearTimeout(delayDebounceFn);
    }, [searchQuery]);

    const handleResultClick = (path) => {
        navigate(path);
        setShowResults(false);
        setSearchQuery('');
    };

    return (
        <div className="fixed top-4 left-0 right-0 z-50 px-4 md:px-8">
            <nav className="max-w-7xl mx-auto bg-white/90 backdrop-blur-xl border border-white/20 shadow-xl shadow-slate-200/40 rounded-2xl transition-all duration-300">
                <div className="px-6 lg:px-8">
                    <div className="flex justify-between items-center h-20">
                        {/* Logo */}
                        <Link to={user?.role === 'admin' ? "/admin" : "/dashboard"} className="flex items-center gap-3 group">
                            <div className="p-2.5 bg-gradient-to-tr from-cyan-500 to-blue-600 rounded-xl shadow-lg shadow-cyan-500/30 group-hover:scale-105 transition-transform duration-300">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-800 to-slate-600 tracking-tight">Abrechnungswächter</span>
                        </Link>

                        {/* Search Bar - Center */}
                        {user && (
                            <div className="hidden lg:block flex-1 max-w-xl mx-12 relative" ref={searchRef}>
                                <div className="relative group">
                                    <input
                                        type="text"
                                        placeholder="Suche..."
                                        className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 placeholder:text-slate-400 focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 focus:bg-white transition-all shadow-inner"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        onFocus={() => { if (searchResults) setShowResults(true); }}
                                    />
                                    <svg className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 group-focus-within:text-cyan-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                    </svg>
                                    {isSearching && (
                                        <div className="absolute right-4 top-1/2 -translate-y-1/2">
                                            <div className="animate-spin rounded-full h-4 w-4 border-2 border-slate-200 border-t-cyan-500"></div>
                                        </div>
                                    )}
                                </div>

                                {/* Search Results Dropdown */}
                                {showResults && searchResults && (
                                    <div className="absolute top-full left-0 right-0 mt-3 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden max-h-[28rem] overflow-y-auto animate-fadeIn z-50">

                                        {/* Categories... (same logic as before, just smoother styling) */}
                                        {searchResults.buildings?.length > 0 && (
                                            <div className="p-2">
                                                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-3 py-2">Gebäude</div>
                                                {searchResults.buildings.map(b => (
                                                    <div key={b._id} onClick={() => handleResultClick('/admin')} className="px-3 py-3 hover:bg-slate-50 rounded-xl cursor-pointer transition-colors flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-lg bg-cyan-50 flex items-center justify-center text-cyan-600">
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                                                        </div>
                                                        <div>
                                                            <div className="font-medium text-slate-800 text-sm">{b.name}</div>
                                                            <div className="text-xs text-slate-500">{b.address?.street}, {b.address?.city}</div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {/* Users */}
                                        {searchResults.users?.length > 0 && (
                                            <div className="p-2 border-t border-slate-50">
                                                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-3 py-2">Benutzer</div>
                                                {searchResults.users.map(u => (
                                                    <div key={u._id} onClick={() => handleResultClick('/users')} className="px-3 py-3 hover:bg-slate-50 rounded-xl cursor-pointer transition-colors flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 text-xs font-bold">
                                                            {u.username.charAt(0).toUpperCase()}
                                                        </div>
                                                        <div>
                                                            <div className="font-medium text-slate-800 text-sm">{u.username}</div>
                                                            <div className="text-xs text-slate-500">{u.email}</div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {/* Apartments */}
                                        {searchResults.apartments?.length > 0 && (
                                            <div className="p-2 border-t border-slate-50">
                                                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-3 py-2">Wohnungen</div>
                                                {searchResults.apartments.map(a => (
                                                    <div key={a._id} onClick={() => handleResultClick('/admin')} className="px-3 py-3 hover:bg-slate-50 rounded-xl cursor-pointer transition-colors flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
                                                        </div>
                                                        <div>
                                                            <div className="font-medium text-slate-800 text-sm">{a.name}</div>
                                                            <div className="text-xs text-slate-500">in {a.building?.name}</div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {/* Documents */}
                                        {searchResults.documents?.length > 0 && (
                                            <div className="p-2 border-t border-slate-50">
                                                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-3 py-2">Dokumente</div>
                                                {searchResults.documents.map(d => (
                                                    <div key={d._id} onClick={() => handleResultClick(`/analysis?docId=${d._id}`)} className="px-3 py-3 hover:bg-slate-50 rounded-xl cursor-pointer transition-colors flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-lg bg-orange-50 flex items-center justify-center text-orange-600">
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                                                        </div>
                                                        <div className="min-w-0">
                                                            <div className="font-medium text-slate-800 text-sm truncate">{d.documentName || d.originalName}</div>
                                                            <div className="text-xs text-slate-500">{new Date(d.uploadDate).toLocaleDateString()}</div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {Object.values(searchResults).every(arr => arr.length === 0) && (
                                            <div className="p-8 text-center">
                                                <svg className="w-12 h-12 text-slate-200 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                                                <p className="text-slate-500 text-sm">Keine Ergebnisse gefunden.</p>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Main Navigation Links */}
                        <div className="hidden md:flex items-center gap-2">
                            {user?.role === 'admin' ? (
                                <>
                                    <Link to="/admin" className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${isActive('/admin') ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'}`}>Admin</Link>
                                    <Link to="/properties" className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${isActive('/properties') ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'}`}>Immobilien</Link>
                                    <Link to="/users" className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${isActive('/users') ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'}`}>Benutzer</Link>
                                    <Link to="/analysis" className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${isActive('/analysis') ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'}`}>Analyse</Link>
                                    <Link to="/comparison" className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${isActive('/comparison') ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'}`}>Vergleich</Link>
                                </>
                            ) : user ? (
                                <>
                                    <Link to="/dashboard" className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${isActive('/dashboard') ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'}`}>Dashboard</Link>
                                    <Link to="/analysis" className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${isActive('/analysis') ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'}`}>Analyse</Link>
                                    <Link to="/history" className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${isActive('/history') ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'}`}>Verlauf</Link>
                                    <Link to="/comparison" className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${isActive('/comparison') ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'}`}>Vergleich</Link>
                                </>
                            ) : (
                                <>
                                    <Link to="/login" className="px-6 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-all">Sign In</Link>
                                    <Link to="/register" className="px-6 py-2.5 rounded-xl text-sm font-semibold bg-slate-900 text-white shadow-lg shadow-slate-900/20 hover:bg-slate-800 hover:shadow-xl hover:-translate-y-0.5 transition-all">Get Started</Link>
                                </>
                            )}

                            {/* User Profile */}
                            {user && (
                                <div className="pl-4 ml-2 border-l border-slate-200 flex items-center gap-4">
                                    <button
                                        onClick={handleLogout}
                                        className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                                        title="Abmelden"
                                    >
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                        </svg>
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </nav>
        </div>
    );
};

export default Navbar;
