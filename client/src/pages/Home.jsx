import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Home = () => {
    const [isDark, setIsDark] = useState(true);
    const { user } = useContext(AuthContext);

    useEffect(() => {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'light') {
            setIsDark(false);
            document.documentElement.classList.remove('dark');
        } else {
            setIsDark(true);
            document.documentElement.classList.add('dark');
        }
    }, []);

    const toggleTheme = () => {
        setIsDark(!isDark);
        if (!isDark) {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }
    };

    return (
        <div className={`min-h-screen font-sans selection:bg-cyan-500 selection:text-white ${isDark ? 'bg-slate-950' : 'bg-slate-100'}`}>

            {/* Navigation */}
            <nav className={`fixed top-0 w-full backdrop-blur-lg border-b z-50 transition-all duration-300 ${isDark ? 'bg-slate-950/80 border-slate-800' : 'bg-slate-100/80 border-slate-200'}`}>
                <div className="max-w-7xl mx-auto px-6 lg:px-8">
                    <div className="flex justify-between items-center h-20">
                        {/* Logo */}
                        <div className="flex items-center space-x-3 group cursor-pointer">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:scale-105 ${isDark ? 'bg-gradient-to-tr from-cyan-500 to-blue-500 shadow-lg shadow-cyan-500/20' : 'bg-gradient-to-tr from-slate-700 to-slate-800'}`}>
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <span className={`text-xl font-bold tracking-tight ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
                                Abrechnungs<span className="text-cyan-500">wächter</span>
                            </span>
                        </div>

                        {/* Nav Links */}
                        <div className="flex items-center space-x-8">
                            <div className="hidden md:flex items-center space-x-6">
                                {user && (
                                    <Link to="/dashboard" className={`text-sm font-medium transition-colors ${isDark ? 'text-slate-400 hover:text-cyan-400' : 'text-slate-600 hover:text-slate-900'}`}>
                                        Dashboard
                                    </Link>
                                )}
                                <a href="#features" className={`text-sm font-medium transition-colors ${isDark ? 'text-slate-400 hover:text-cyan-400' : 'text-slate-600 hover:text-slate-900'}`}>Features</a>
                                <button onClick={() => document.getElementById('faq').scrollIntoView({ behavior: 'smooth' })} className={`text-sm font-medium transition-colors ${isDark ? 'text-slate-400 hover:text-cyan-400' : 'text-slate-600 hover:text-slate-900'}`}>
                                    FAQ
                                </button>
                            </div>

                            <div className="flex items-center space-x-4">
                                <button
                                    onClick={toggleTheme}
                                    className={`p-2 rounded-full transition-all ${isDark ? 'bg-slate-900 text-slate-400 hover:text-cyan-400' : 'bg-slate-200 text-slate-600 hover:text-slate-900'}`}
                                >
                                    {isDark ? (
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                                    ) : (
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
                                    )}
                                </button>
                                <Link to="/login" className={`text-sm font-semibold transition-colors ${isDark ? 'text-slate-300 hover:text-white' : 'text-slate-700 hover:text-slate-900'}`}>
                                    Log in
                                </Link>
                                <Link to="/register" className={`px-5 py-2.5 text-sm font-semibold rounded-lg transition-all shadow-lg hover:shadow-cyan-500/25 ${isDark ? 'bg-cyan-500 text-white hover:bg-cyan-400' : 'bg-slate-800 text-white hover:bg-slate-700'}`}>
                                    Get Started
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <div className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
                {/* Background Gradients */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full z-0 pointer-events-none">
                    <div className={`absolute top-20 left-1/4 w-96 h-96 rounded-full blur-3xl opacity-20 mix-blend-screen ${isDark ? 'bg-cyan-500' : 'bg-cyan-300'}`}></div>
                    <div className={`absolute top-40 right-1/4 w-96 h-96 rounded-full blur-3xl opacity-20 mix-blend-screen ${isDark ? 'bg-blue-600' : 'bg-blue-300'}`}></div>
                </div>

                <div className="relative z-10 max-w-7xl mx-auto px-6 text-center">
                    <div className={`inline-flex items-center px-4 py-2 rounded-full border mb-8 backdrop-blur-sm ${isDark ? 'border-slate-800 bg-slate-900/50 text-cyan-400' : 'border-slate-300 bg-white/50 text-cyan-700'}`}>
                        <span className="flex h-2 w-2 rounded-full bg-cyan-500 mr-2 animate-pulse"></span>
                        <span className="text-xs font-bold tracking-wide uppercase">Now with AI Anomaly Detection</span>
                    </div>

                    <h1 className={`text-5xl md:text-7xl font-bold tracking-tight mb-8 leading-tight ${isDark ? 'text-white' : 'text-slate-800'}`}>
                        Intelligent Billing <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
                            Protection & Analysis
                        </span>
                    </h1>

                    <p className={`text-lg md:text-xl mb-12 max-w-2xl mx-auto leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                        Automate your document review process. Detect errors, prevent overcharges, and gain insights with our military-grade AI watchdog.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                        <Link to="/register" className="group relative px-8 py-4 text-base font-bold rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 transition-all hover:-translate-y-0.5">
                            Start Analyzing Now
                            <span className="absolute inset-0 rounded-xl bg-white/20 group-hover:opacity-0 transition-opacity"></span>
                        </Link>
                        <button onClick={() => document.getElementById('features').scrollIntoView({ behavior: 'smooth' })} className={`px-8 py-4 text-base font-bold rounded-xl border transition-all hover:-translate-y-0.5 ${isDark ? 'border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white' : 'border-slate-300 text-slate-700 hover:bg-white hover:text-slate-900'}`}>
                            Learn More
                        </button>
                    </div>

                    {/* Mock Interface Preview */}
                    <div className="mt-20 relative mx-auto max-w-4xl">
                        <div className={`rounded-2xl p-1 ${isDark ? 'bg-gradient-to-b from-slate-700 to-slate-900' : 'bg-gradient-to-b from-slate-300 to-slate-100'} shadow-2xl`}>
                            <div className={`rounded-xl overflow-hidden border ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                                {/* Browser Bar */}
                                <div className={`h-10 flex items-center px-4 space-x-2 border-b ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                                    <div className="flex space-x-1.5">
                                        <div className="w-3 h-3 rounded-full bg-red-400"></div>
                                        <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                                        <div className="w-3 h-3 rounded-full bg-green-400"></div>
                                    </div>
                                    <div className={`ml-4 flex-1 h-6 rounded-md text-xs flex items-center px-3 ${isDark ? 'bg-slate-800 text-slate-500' : 'bg-white border border-slate-200 text-slate-400'}`}>
                                        abrechnungswaechter.com/dashboard
                                    </div>
                                </div>

                                {/* Content Area */}
                                <div className="p-8 flex flex-col items-center justify-center min-h-[300px] text-center">
                                    <div className={`w-20 h-20 mb-6 rounded-2xl flex items-center justify-center ${isDark ? 'bg-slate-800 text-cyan-400' : 'bg-slate-100 text-cyan-600'}`}>
                                        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                        </svg>
                                    </div>
                                    <h3 className={`text-xl font-bold mb-2 ${isDark ? 'text-white' : 'text-slate-800'}`}>Upload your Billing Statement</h3>
                                    <p className={`text-sm mb-6 max-w-md ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                                        Drag and drop your PDF or image file here to instantly analyze for errors and anomalies.
                                    </p>
                                    <div className={`px-6 py-3 rounded-lg border border-dashed ${isDark ? 'border-slate-700 text-slate-500' : 'border-slate-300 text-slate-400'}`}>
                                        Select a file to upload
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Features Grid */}
            <div id="features" className={`py-24 ${isDark ? 'bg-slate-900' : 'bg-white'}`}>
                <div className="max-w-7xl mx-auto px-6">
                    <div className="text-center mb-20">
                        <h2 className={`text-3xl md:text-4xl font-bold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>Enterprise-Grade Analysis</h2>
                        <p className={`text-lg ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Built for precision, speed, and reliability.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {[
                            { title: 'Deep OCR', desc: 'Extracts text from any scanned document or image with 99% accuracy.', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
                            { title: 'Anomaly Detection', desc: 'AI flags unusual billing patterns and potential errors instantly.', icon: 'M13 10V3L4 14h7v7l9-11h-7z' },
                            { title: 'Secure Vault', desc: 'Bank-level encryption keeps your sensitive financial data safe.', icon: 'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z' },
                        ].map((feature, i) => (
                            <div key={i} className={`group p-8 rounded-2xl border transition-all hover:-translate-y-1 ${isDark ? 'bg-slate-950 border-slate-800 hover:border-cyan-500/50' : 'bg-slate-50 border-slate-200 hover:border-cyan-500/50'}`}>
                                <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-6 transition-colors ${isDark ? 'bg-slate-900 text-cyan-400 group-hover:bg-cyan-500 group-hover:text-white' : 'bg-white text-cyan-600 group-hover:bg-cyan-500 group-hover:text-white shadow-sm'}`}>
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={feature.icon} /></svg>
                                </div>
                                <h3 className={`text-xl font-bold mb-3 ${isDark ? 'text-white' : 'text-slate-900'}`}>{feature.title}</h3>
                                <p className={`leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>{feature.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* FAQ Section */}
            <div id="faq" className={`py-24 ${isDark ? 'bg-slate-950' : 'bg-slate-100'}`}>
                <div className="max-w-3xl mx-auto px-6">
                    <h2 className={`text-3xl font-bold text-center mb-12 ${isDark ? 'text-white' : 'text-slate-900'}`}>Frequently Asked Questions</h2>
                    <div className="space-y-4">
                        {[
                            { q: "Is my data secure?", a: "Absolutely. We use AES-256 encryption for all stored documents and TLS 1.3 for all data in transit." },
                            { q: "How accurate is the OCR?", a: "Our OCR engine is powered by state-of-the-art machine learning models, achieving over 99% accuracy on standard invoices." },
                            { q: "Is it really free?", a: "Yes! Abrechnungswächter is completely free for individual users. We believe everyone deserves protection against billing errors." },
                            { q: "Can I export reports?", a: "Yes, you can export all analysis reports to PDF, CSV, or Excel formats for easy integration with your accounting software." },
                        ].map((faq, i) => (
                            <div key={i} className={`p-6 rounded-xl border ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'}`}>
                                <h3 className={`text-lg font-semibold mb-2 ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>{faq.q}</h3>
                                <p className={`${isDark ? 'text-slate-400' : 'text-slate-600'}`}>{faq.a}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Modern Footer */}
            <footer className={`pt-20 pb-10 border-t ${isDark ? 'bg-slate-950 border-slate-900' : 'bg-slate-200 border-slate-300'}`}>
                <div className="max-w-7xl mx-auto px-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-16">
                        <div className="col-span-2 md:col-span-1">
                            <div className="flex items-center space-x-2 mb-6">
                                <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-500 to-blue-500 flex items-center justify-center">
                                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                </div>
                                <span className={`text-lg font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Abrechnungswächter</span>
                            </div>
                            <p className={`text-sm leading-relaxed mb-6 ${isDark ? 'text-slate-500' : 'text-slate-600'}`}>
                                The intelligent way to monitor, analyze, and secure your billing documents.
                            </p>
                        </div>

                        <div>
                            <h4 className={`font-bold mb-6 ${isDark ? 'text-white' : 'text-slate-900'}`}>Product</h4>
                            <ul className={`space-y-4 text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                                <li><a href="#features" className="hover:text-cyan-500 transition-colors">Features</a></li>
                                <li><a href="#" className="hover:text-cyan-500 transition-colors">Security</a></li>
                                <li><a href="#faq" className="hover:text-cyan-500 transition-colors">FAQ</a></li>
                            </ul>
                        </div>

                        <div>
                            <h4 className={`font-bold mb-6 ${isDark ? 'text-white' : 'text-slate-900'}`}>Company</h4>
                            <ul className={`space-y-4 text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                                <li><a href="#" className="hover:text-cyan-500 transition-colors">About Us</a></li>
                                <li><a href="#" className="hover:text-cyan-500 transition-colors">Careers</a></li>
                                <li><a href="#" className="hover:text-cyan-500 transition-colors">Contact</a></li>
                            </ul>
                        </div>

                        <div>
                            <h4 className={`font-bold mb-6 ${isDark ? 'text-white' : 'text-slate-900'}`}>Legal</h4>
                            <ul className={`space-y-4 text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                                <li><a href="#" className="hover:text-cyan-500 transition-colors">Privacy Policy</a></li>
                                <li><a href="#" className="hover:text-cyan-500 transition-colors">Terms of Service</a></li>
                            </ul>
                        </div>
                    </div>

                    <div className={`pt-8 border-t flex flex-col md:flex-row justify-between items-center ${isDark ? 'border-slate-900' : 'border-slate-300'}`}>
                        <p className={`text-sm ${isDark ? 'text-slate-600' : 'text-slate-500'}`}>&copy; 2024 Abrechnungswächter Inc. All rights reserved.</p>
                        <div className="flex space-x-6 mt-4 md:mt-0">
                            {/* Social Icons Placeholder */}
                            <div className={`w-5 h-5 ${isDark ? 'bg-slate-800' : 'bg-slate-400'} rounded-full`}></div>
                            <div className={`w-5 h-5 ${isDark ? 'bg-slate-800' : 'bg-slate-400'} rounded-full`}></div>
                            <div className={`w-5 h-5 ${isDark ? 'bg-slate-800' : 'bg-slate-400'} rounded-full`}></div>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Home;
