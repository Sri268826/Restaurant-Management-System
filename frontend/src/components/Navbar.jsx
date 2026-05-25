import React, { useContext, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Utensils, LogOut, User as UserIcon, Sun, Moon } from 'lucide-react';
import { motion } from 'framer-motion';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme(theme === 'dark' ? 'light' : 'dark');
    };

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <motion.nav 
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            transition={{ type: "spring", stiffness: 100, damping: 20 }}
            className="sticky top-0 z-50 glass-panel mx-4 mt-4 px-2 py-1 rounded-2xl border-b-0"
        >
            <div className="container mx-auto px-4">
                <div className="flex justify-between items-center h-16">
                    <Link to="/" className="flex items-center gap-2 text-2xl font-black text-gradient">
                        <motion.div 
                            whileHover={{ rotate: 180 }}
                            transition={{ duration: 0.3 }}
                        >
                            <Utensils className="h-7 w-7 text-purple-400" />
                        </motion.div>
                        <span>Luxe Dine</span>
                    </Link>

                    <div className="flex items-center gap-6">
                        <Link to="/menu" className="nav-link font-medium">
                            Menu
                        </Link>
                        {user ? (
                            <>
                                <Link to={user.is_staff ? "/admin" : "/dashboard"} className="nav-link font-medium">
                                    Dashboard
                                </Link>
                                {!user.is_staff && (
                                    <Link to="/my-bookings" className="nav-link font-medium">
                                        My Bookings
                                    </Link>
                                )}
                                <button 
                                    onClick={toggleTheme} 
                                    className="p-2 rounded-full bg-white/5 border border-white/10 text-gray-300 hover:text-white transition-colors ml-2"
                                    title="Toggle Theme"
                                >
                                    {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                                </button>
                                <div className="flex items-center gap-3 ml-4 pl-6 border-l border-white/10">
                                    <div className="bg-white/10 p-2 rounded-full border border-white/20">
                                        <UserIcon className="h-4 w-4 text-gray-300" />
                                    </div>
                                    <span className="text-sm font-semibold tracking-wide text-gray-200">{user.username}</span>
                                    <motion.button 
                                        whileHover={{ scale: 1.1, rotate: 10 }}
                                        whileTap={{ scale: 0.9 }}
                                        onClick={handleLogout}
                                        className="ml-3 text-pink-500 hover:text-pink-400 transition-colors p-2 bg-pink-500/10 rounded-full"
                                        title="Logout"
                                    >
                                        <LogOut className="h-4 w-4" />
                                    </motion.button>
                                </div>
                            </>
                        ) : (
                            <>
                                <Link to="/login" className="nav-link font-semibold">
                                    Login
                                </Link>
                                <button 
                                    onClick={toggleTheme} 
                                    className="p-2 rounded-full bg-white/5 border border-white/10 text-gray-300 hover:text-white transition-colors mx-2"
                                    title="Toggle Theme"
                                >
                                    {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                                </button>
                                <Link to="/register" className="btn-gradient px-6 py-2">
                                    Register
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </motion.nav>
    );
};

export default Navbar;
