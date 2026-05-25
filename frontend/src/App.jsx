import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import Home from './pages/Home';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import Dashboard from './pages/Customer/Dashboard';
import BookTable from './pages/Customer/BookTable';
import MyBookings from './pages/Customer/MyBookings';
import CheckInMenu from './pages/Customer/CheckInMenu';
import Menu from './pages/Menu';
import AdminDashboard from './pages/Admin/AdminDashboard';
import Navbar from './components/Navbar';

import BackgroundBlobs from './components/BackgroundBlobs';

const ProtectedRoute = ({ children, adminOnly = false }) => {
    const { user, loading } = useContext(AuthContext);
    
    if (loading) return <div className="flex h-screen items-center justify-center text-white">Loading...</div>;
    if (!user) return <Navigate to="/login" />;
    if (adminOnly && !user.is_staff) return <Navigate to="/dashboard" />;
    
    return children;
};

function App() {
    return (
        <AuthProvider>
            <Router>
                <div className="min-h-screen flex flex-col relative text-gray-100">
                    {/* Global Fixed Parallax Background */}
                    <div 
                        className="fixed inset-0 z-[-2] bg-cover bg-center bg-no-repeat bg-fixed"
                        style={{ 
                            backgroundImage: 'url("https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&q=80&w=1920")',
                        }}
                    >
                        {/* Dark Overlay that adapts somewhat to themes if needed, or stays dark */}
                        <div className="absolute inset-0 bg-[var(--bg-dark)]/80 backdrop-blur-[2px]"></div>
                    </div>
                    
                    <BackgroundBlobs />
                    <Navbar />
                    <main className="flex-grow container mx-auto px-4 py-8">
                        <Routes>
                            <Route path="/" element={<Home />} />
                            <Route path="/menu" element={<Menu />} />
                            <Route path="/login" element={<Login />} />
                            <Route path="/register" element={<Register />} />
                            
                            <Route path="/dashboard" element={
                                <ProtectedRoute>
                                    <Dashboard />
                                </ProtectedRoute>
                            } />
                            
                            <Route path="/book-table" element={
                                <ProtectedRoute>
                                    <BookTable />
                                </ProtectedRoute>
                            } />
                            
                            <Route path="/my-bookings" element={
                                <ProtectedRoute>
                                    <MyBookings />
                                </ProtectedRoute>
                            } />
                            
                            <Route path="/checkin-menu/:bookingId" element={
                                <ProtectedRoute>
                                    <CheckInMenu />
                                </ProtectedRoute>
                            } />
                            
                            <Route path="/admin" element={
                                <ProtectedRoute adminOnly={true}>
                                    <AdminDashboard />
                                </ProtectedRoute>
                            } />
                        </Routes>
                    </main>
                </div>
            </Router>
        </AuthProvider>
    );
}

export default App;
