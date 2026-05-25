import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { CalendarPlus, History, User } from 'lucide-react';
import { motion } from 'framer-motion';

const Dashboard = () => {
    const { user } = useContext(AuthContext);

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.15 }
        }
    };
    
    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 100 } }
    };

    return (
        <motion.div 
            className="max-w-4xl mx-auto py-12"
            initial="hidden"
            animate="visible"
            variants={containerVariants}
        >
            <motion.div variants={itemVariants} className="glass-panel p-8 mb-10">
                <div className="flex items-center gap-6">
                    <div className="bg-purple-500/20 p-5 rounded-full text-purple-400 border border-purple-500/30">
                        <User className="h-10 w-10" />
                    </div>
                    <div>
                        <h1 className="text-4xl font-extrabold text-white mb-2">Welcome, <span className="text-gradient">{user?.username}</span>!</h1>
                        <p className="text-gray-400 text-lg">Manage your dining experience</p>
                    </div>
                </div>
            </motion.div>

            <motion.div variants={containerVariants} className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <motion.div variants={itemVariants} whileHover={{ y: -8 }}>
                    <Link to="/book-table" className="block h-full">
                        <div className="glass-panel p-8 h-full flex flex-col group">
                            <div className="bg-blue-500/10 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 border border-blue-500/20 group-hover:bg-blue-500/20 group-hover:border-blue-500/40 transition-all">
                                <CalendarPlus className="h-8 w-8 text-blue-400 group-hover:scale-110 transition-transform" />
                            </div>
                            <h2 className="text-2xl font-bold text-white mb-3">Book a Table</h2>
                            <p className="text-gray-400 leading-relaxed">Reserve a table for your next visit. Choose your preferred date, time, and party size.</p>
                        </div>
                    </Link>
                </motion.div>

                <motion.div variants={itemVariants} whileHover={{ y: -8 }}>
                    <Link to="/my-bookings" className="block h-full">
                        <div className="glass-panel p-8 h-full flex flex-col group">
                            <div className="bg-pink-500/10 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 border border-pink-500/20 group-hover:bg-pink-500/20 group-hover:border-pink-500/40 transition-all">
                                <History className="h-8 w-8 text-pink-400 group-hover:scale-110 transition-transform" />
                            </div>
                            <h2 className="text-2xl font-bold text-white mb-3">My Bookings</h2>
                            <p className="text-gray-400 leading-relaxed">View your upcoming reservations, check booking details, or cancel an existing reservation.</p>
                        </div>
                    </Link>
                </motion.div>
            </motion.div>
        </motion.div>
    );
};

export default Dashboard;
