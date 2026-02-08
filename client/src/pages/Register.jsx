import React, { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const Register = () => {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        role: 'tenant',
        secretCode: '',
        buildingId: '',
        apartmentId: ''
    });
    const { register } = useContext(AuthContext);
    const navigate = useNavigate();
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    // Building and apartment state
    const [buildings, setBuildings] = useState([]);
    const [apartments, setApartments] = useState([]);
    const [loadingBuildings, setLoadingBuildings] = useState(false);
    const [loadingApartments, setLoadingApartments] = useState(false);

    // Fetch buildings on mount
    useEffect(() => {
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
        fetchBuildings();
    }, []);

    // Fetch apartments when building is selected
    useEffect(() => {
        const fetchApartments = async () => {
            if (!formData.buildingId) {
                setApartments([]);
                setFormData(prev => ({ ...prev, apartmentId: '' }));
                return;
            }

            setLoadingApartments(true);
            try {
                const res = await axios.get(`/api/apartments?buildingId=${formData.buildingId}&available=true`);
                setApartments(res.data);
            } catch (err) {
                console.error('Error fetching apartments:', err);
            } finally {
                setLoadingApartments(false);
            }
        };
        fetchApartments();
    }, [formData.buildingId]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            await register(
                formData.username,
                formData.email,
                formData.password,
                formData.role,
                formData.secretCode,
                formData.role === 'tenant' ? formData.apartmentId : null
            );
            navigate('/dashboard');
        } catch (err) {
            const errorMessage = err.response?.data?.message || 'Registration failed. Please try again.';
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex bg-slate-950">
            {/* Left Side - Visual & Branding */}
            <div className="hidden lg:flex lg:w-1/2 relative bg-slate-900 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-900/40 to-blue-900/40 z-0"></div>
                <div className="absolute -top-24 -left-24 w-96 h-96 bg-cyan-500 rounded-full blur-[128px] opacity-20"></div>
                <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-blue-600 rounded-full blur-[128px] opacity-20"></div>

                <div className="relative z-10 flex flex-col justify-between p-12 w-full">
                    <div>
                        <Link to="/" className="flex items-center gap-3 w-fit">
                            <div className="p-2 bg-gradient-to-tr from-cyan-500 to-blue-600 rounded-lg shadow-lg shadow-cyan-500/20">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <span className="text-xl font-bold text-white tracking-wide">Abrechnungswächter</span>
                        </Link>
                    </div>

                    <div className="space-y-8">
                        <h1 className="text-4xl font-bold text-white leading-tight">
                            Smart Billing Analysis <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
                                Made Simple.
                            </span>
                        </h1>
                        <p className="text-slate-400 text-lg max-w-md">
                            Join thousands of tenants and property managers who trust us to analyze, verify, and secure their billing documents.
                        </p>

                        <div className="space-y-4">
                            {[
                                { text: "AI-Powered Analysis", icon: "M13 10V3L4 14h7v7l9-11h-7z" },
                                { text: "Bank-Level Security", icon: "M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" },
                                { text: "Instant Verification", icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" }
                            ].map((item, i) => (
                                <div key={i} className="flex items-center gap-4 text-slate-300">
                                    <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-cyan-400">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} /></svg>
                                    </div>
                                    <span className="font-medium">{item.text}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="text-sm text-slate-500">
                        &copy; {new Date().getFullYear()} Abrechnungswächter Inc.
                    </div>
                </div>
            </div>

            {/* Right Side - Registration Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-6 lg:p-12 overflow-y-auto">
                <div className="w-full max-w-md space-y-8">
                    <div className="text-center lg:text-left">
                        <h2 className="text-3xl font-bold text-white mb-2">Create Account</h2>
                        <p className="text-slate-400">
                            Already have an account?{' '}
                            <Link to="/login" className="text-cyan-500 hover:text-cyan-400 font-medium transition-colors">
                                Sign In
                            </Link>
                        </p>
                    </div>

                    {error && (
                        <div className="bg-red-500/10 border border-red-500/50 text-red-400 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
                            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div>
                                <label htmlFor="username" className="block text-sm font-medium text-slate-300 mb-1.5">Username</label>
                                <input
                                    id="username"
                                    type="text"
                                    placeholder="johndoe"
                                    className="w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all"
                                    value={formData.username}
                                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label htmlFor="role" className="block text-sm font-medium text-slate-300 mb-1.5">Role</label>
                                <div className="relative">
                                    <select
                                        id="role"
                                        className="w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all appearance-none"
                                        value={formData.role}
                                        onChange={(e) => setFormData({ ...formData, role: e.target.value, buildingId: '', apartmentId: '' })}
                                    >
                                        <option value="tenant">Tenant</option>
                                        <option value="property_manager">Property Manager</option>
                                        <option value="admin">Administrator</option>
                                    </select>
                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-1.5">Email Address</label>
                            <input
                                id="email"
                                type="email"
                                placeholder="name@example.com"
                                className="w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                required
                            />
                        </div>

                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-slate-300 mb-1.5">Password</label>
                            <div className="relative">
                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="••••••••"
                                    className="w-full px-4 py-3 pr-12 bg-slate-900 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                                >
                                    {showPassword ? (
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                                    ) : (
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                                    )}
                                </button>
                            </div>
                        </div>

                        <div>
                            <label htmlFor="secretCode" className="block text-sm font-medium text-slate-300 mb-1.5 flex justify-between">
                                <span>Specific Role Code</span>
                                <span className="text-xs text-slate-500 font-normal">Ask your admin</span>
                            </label>
                            <input
                                id="secretCode"
                                type="password"
                                placeholder="Enter secret code"
                                className="w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all"
                                value={formData.secretCode}
                                onChange={(e) => setFormData({ ...formData, secretCode: e.target.value })}
                                required
                            />
                        </div>

                        {/* Building and Apartment selection for tenants */}
                        {formData.role === 'tenant' && (
                            <div className="p-5 bg-slate-900/50 border border-slate-800 rounded-xl space-y-4">
                                <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Property Details</h3>
                                <div>
                                    <label className="block text-xs font-medium text-slate-400 mb-1.5">Building</label>
                                    <div className="relative">
                                        <select
                                            className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all appearance-none text-sm"
                                            value={formData.buildingId}
                                            onChange={(e) => setFormData({ ...formData, buildingId: e.target.value, apartmentId: '' })}
                                            disabled={loadingBuildings}
                                        >
                                            <option value="">{loadingBuildings ? 'Loading...' : 'Select Building'}</option>
                                            {buildings.map((building) => (
                                                <option key={building._id} value={building._id}>
                                                    {building.name} {building.address?.city && `- ${building.address.city}`}
                                                </option>
                                            ))}
                                        </select>
                                        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                                        </div>
                                    </div>
                                </div>

                                {formData.buildingId && (
                                    <div>
                                        <label className="block text-xs font-medium text-slate-400 mb-1.5">Apartment</label>
                                        <div className="relative">
                                            <select
                                                className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all appearance-none text-sm"
                                                value={formData.apartmentId}
                                                onChange={(e) => setFormData({ ...formData, apartmentId: e.target.value })}
                                                disabled={loadingApartments}
                                            >
                                                <option value="">{loadingApartments ? 'Loading...' : 'Select Apartment'}</option>
                                                {apartments.map((apartment) => (
                                                    <option key={apartment._id} value={apartment._id}>
                                                        {apartment.name} {apartment.miteigentumsanteil > 0 && `(${apartment.miteigentumsanteil}%)`}
                                                    </option>
                                                ))}
                                            </select>
                                            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                                            </div>
                                        </div>
                                        {apartments.length === 0 && !loadingApartments && (
                                            <p className="mt-2 text-xs text-amber-500 flex items-center gap-1">
                                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                                                No available apartments found.
                                            </p>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold py-3.5 rounded-xl hover:from-cyan-400 hover:to-blue-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 hover:-translate-y-0.5"
                        >
                            {loading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Creating Account...
                                </span>
                            ) : 'Sign Up'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Register;
