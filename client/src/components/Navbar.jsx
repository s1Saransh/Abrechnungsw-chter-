import React, { useContext } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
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

    return (
        <nav className="relative z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200 sticky top-0 supports-[backdrop-filter]:bg-white/60">
            <div className="max-w-7xl mx-auto px-6 lg:px-12">
                <div className="flex justify-between items-center h-20">
                    {/* Logo */}
                    <Link to={user?.role === 'admin' ? "/admin" : "/dashboard"} className="flex items-center gap-3 hover:opacity-90 transition-opacity">
                        <div className="p-2 bg-gradient-to-tr from-cyan-500 to-blue-600 rounded-lg shadow-lg shadow-cyan-500/20">
                            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <span className="text-lg font-bold text-slate-800 tracking-wide">Abrechnungswächter</span>
                    </Link>

                    {/* Main Navigation Links */}
                    <div className="hidden md:flex items-center space-x-1 bg-slate-100 p-1 rounded-full border border-slate-200">
                        {user?.role === 'admin' ? (
                            <>
                                <Link
                                    to="/admin"
                                    className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 ${isActive('/admin')
                                        ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200'
                                        : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200/50'
                                        }`}
                                >
                                    Admin
                                </Link>
                                <Link
                                    to="/properties"
                                    className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 ${isActive('/properties')
                                        ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200'
                                        : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200/50'
                                        }`}
                                >
                                    Immobilien
                                </Link>
                                <Link
                                    to="/analysis"
                                    className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 ${isActive('/analysis')
                                        ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200'
                                        : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200/50'
                                        }`}
                                >
                                    Analyse
                                </Link>
                                <Link
                                    to="/comparison"
                                    className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 ${isActive('/comparison')
                                        ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200'
                                        : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200/50'
                                        }`}
                                >
                                    Vergleich
                                </Link>
                            </>
                        ) : (
                            <>
                                <Link
                                    to="/dashboard"
                                    className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 ${isActive('/dashboard')
                                        ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200'
                                        : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200/50'
                                        }`}
                                >
                                    Dashboard
                                </Link>
                                <Link
                                    to="/history"
                                    className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 ${isActive('/history')
                                        ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200'
                                        : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200/50'
                                        }`}
                                >
                                    Verlauf
                                </Link>
                                <Link
                                    to="/analysis"
                                    className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 ${isActive('/analysis')
                                        ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200'
                                        : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200/50'
                                        }`}
                                >
                                    Analyse
                                </Link>
                                <Link
                                    to="/properties"
                                    className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 ${isActive('/properties')
                                        ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200'
                                        : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200/50'
                                        }`}
                                >
                                    Immobilien
                                </Link>
                                <Link
                                    to="/comparison"
                                    className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 ${isActive('/comparison')
                                        ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200'
                                        : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200/50'
                                        }`}
                                >
                                    Vergleich
                                </Link>
                            </>
                        )}
                    </div>

                    {/* User Profile */}
                    <div className="flex items-center gap-4">
                        <div className="hidden md:block text-right">
                            <p className="text-sm font-semibold text-slate-700">{user?.username}</p>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors"
                            title="Abmelden"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
