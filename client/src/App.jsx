import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import AnalysisPage from './pages/AnalysisPage';
import HistoryPage from './pages/HistoryPage';
import ComparisonPage from './pages/ComparisonPage';
import UsersPage from './pages/UsersPage';
import PropertiesPage from './pages/PropertiesPage';
import ForgotPassword from './pages/ForgotPassword';
import AdminChatbot from './components/AdminChatbot';

const PrivateRoute = ({ children }) => {
    const { user, loading } = useContext(AuthContext);
    const location = useLocation();

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-4 text-gray-600">Loading...</p>
            </div>
        </div>
    );

    if (!user) return <Navigate to="/login" />;

    // Redirect admin from standard dashboard to admin dashboard
    if (user.role === 'admin' && location.pathname === '/dashboard') {
        return <Navigate to="/admin" />;
    }

    return children;
};

const GlobalChatbot = () => {
    const { user } = useContext(AuthContext);
    const location = useLocation();

    // Optional: Hide on login/landing pages if desired, or let it show if user is logged in
    const hidePaths = ['/login', '/register', '/'];
    if (hidePaths.includes(location.pathname)) return null;

    if (user && (user.role === 'admin' || user.role === 'property_manager')) {
        return <AdminChatbot />;
    }
    return null;
};

function App() {
    return (
        <AuthProvider>
            <Router>
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/forgot-password" element={<ForgotPassword />} />
                    <Route
                        path="/dashboard"
                        element={
                            <PrivateRoute>
                                <Dashboard />
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/admin"
                        element={
                            <PrivateRoute>
                                <AdminDashboard />
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/analysis"
                        element={
                            <PrivateRoute>
                                <AnalysisPage />
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/history"
                        element={
                            <PrivateRoute>
                                <HistoryPage />
                            </PrivateRoute>
                        }
                    />

                    <Route
                        path="/comparison"
                        element={
                            <PrivateRoute>
                                <ComparisonPage />
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/users"
                        element={
                            <PrivateRoute>
                                <UsersPage />
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/properties"
                        element={
                            <PrivateRoute>
                                <PropertiesPage />
                            </PrivateRoute>
                        }
                    />
                    {/* Catch all redirect */}
                    <Route path="*" element={<Navigate to="/" />} />
                </Routes>
                <GlobalChatbot />
            </Router>
        </AuthProvider>
    );
}

export default App;
