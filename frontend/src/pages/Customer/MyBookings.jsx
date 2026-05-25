import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Calendar, Clock, Users, Hash, Trash2, Utensils, MessageSquare, CheckCircle, Info, Receipt, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const MyBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [billModal, setBillModal] = useState({ isOpen: false, data: null });
    const [extendModal, setExtendModal] = useState({ isOpen: false, bookingId: null, newEndTime: '' });
    const navigate = useNavigate();

    const fetchBookings = async () => {
        try {
            const res = await api.get('bookings/my/');
            setBookings(res.data);
        } catch (err) {
            setError('Failed to fetch bookings');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    const handleCancel = async (bookingId) => {
        if (!window.confirm('Are you sure you want to cancel this booking?')) return;
        
        try {
            await api.delete(`bookings/${bookingId}/cancel/`);
            fetchBookings();
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to cancel booking');
        }
    };

    const handleCheckIn = async (bookingId) => {
        try {
            await api.post(`bookings/${bookingId}/checkin/`);
            alert('Checked in successfully!');
            fetchBookings();
        } catch (err) {
            alert(err.response?.data?.error || 'Check-in failed');
        }
    };

    const handleCheckout = async (bookingId) => {
        try {
            const res = await api.post(`bookings/${bookingId}/checkout/`);
            setBillModal({ isOpen: true, data: res.data });
            fetchBookings();
        } catch (err) {
            alert(err.response?.data?.error || 'Checkout failed');
        }
    };

    const handleExtendSubmit = async (e) => {
        e.preventDefault();
        if (!extendModal.newEndTime) return;
        try {
            const res = await api.post(`bookings/${extendModal.bookingId}/extend/`, { new_end_time: extendModal.newEndTime });
            alert(res.data.message || 'Booking extended successfully!');
            setExtendModal({ isOpen: false, bookingId: null, newEndTime: '' });
            fetchBookings();
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to extend booking');
        }
    };

    const handleCallWaiter = async (bookingId) => {
        try {
            const res = await api.post(`bookings/${bookingId}/call-waiter/`);
            alert(res.data.message || 'Waiter has been called.');
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to call waiter');
        }
    };

    const isToday = (dateString) => {
        const today = new Date().toISOString().split('T')[0];
        return dateString === today;
    };

    if (loading) {
        return <div className="flex justify-center items-center h-64 text-white">Loading...</div>;
    }

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
    };
    
    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 100 } }
    };

    return (
        <motion.div 
            initial="hidden" 
            animate="visible" 
            variants={containerVariants}
            className="max-w-5xl mx-auto py-8"
        >
            <motion.h1 variants={itemVariants} className="text-4xl font-extrabold text-white mb-8 tracking-tight">
                My <span className="text-gradient">Bookings</span>
            </motion.h1>
            
            {error && (
                <motion.div variants={itemVariants} className="bg-red-500/10 text-red-400 p-4 rounded-xl mb-6 border border-red-500/20">
                    {error}
                </motion.div>
            )}
            
            {bookings.length === 0 ? (
                <motion.div variants={itemVariants} className="glass-panel p-12 text-center">
                    <div className="bg-white/5 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 border border-white/10">
                        <Calendar className="h-10 w-10 text-gray-400" />
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-2 tracking-tight">No Bookings Yet</h2>
                    <p className="text-gray-400">You haven't made any reservations. Book a table to get started.</p>
                </motion.div>
            ) : (
                <div className="space-y-6">
                    {bookings.map((booking) => (
                        <motion.div 
                            variants={itemVariants}
                            whileHover={{ y: -5 }}
                            key={booking.id} 
                            className="glass-panel overflow-hidden transition-all"
                        >
                            <div className="flex flex-col md:flex-row">
                                <div className={`w-full md:w-32 flex flex-col justify-center items-center p-6 text-white ${
                                    booking.status === 'Booked' ? 'bg-gradient-to-br from-blue-600 to-purple-600' : 
                                    booking.status === 'Checked-In' ? 'bg-gradient-to-br from-green-500 to-teal-600' :
                                    booking.status === 'Completed' ? 'bg-gradient-to-br from-gray-700 to-gray-900' : 'bg-gray-600'
                                }`}>
                                    <span className="text-xs font-semibold uppercase tracking-widest mb-1 text-white/80">Status</span>
                                    <span className="font-extrabold text-lg text-center leading-tight tracking-wide">{booking.status}</span>
                                </div>
                                
                                <div className="p-6 flex-grow grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-6 gap-x-6">
                                    <div className="flex items-center text-gray-300">
                                        <Hash className="h-6 w-6 mr-3 text-purple-400" />
                                        <div>
                                            <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">Booking ID</p>
                                            <p className="font-bold text-white text-lg">{booking.booking_id}</p>
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-center text-gray-300">
                                        <Calendar className="h-6 w-6 mr-3 text-blue-400" />
                                        <div>
                                            <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">Date & Time</p>
                                            <p className="font-medium text-white">{booking.booking_date}</p>
                                            <p className="text-sm text-blue-300">{booking.start_time} - {booking.end_time}</p>
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-center text-gray-300">
                                        <Utensils className="h-6 w-6 mr-3 text-pink-400" />
                                        <div>
                                            <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">Table Info</p>
                                            <p className="font-medium text-white">Table {booking.table.table_number}</p>
                                            <p className="text-sm text-pink-300">{booking.guests} Guests</p>
                                        </div>
                                    </div>
                                    
                                    {booking.special_request && (
                                        <div className="flex items-start text-gray-300 md:col-span-2 lg:col-span-3 bg-white/5 p-4 rounded-xl mt-2 border border-white/10">
                                            <MessageSquare className="h-5 w-5 mr-3 text-gray-400 mt-0.5 shrink-0" />
                                            <div>
                                                <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Special Request</p>
                                                <p className="text-sm text-gray-200">{booking.special_request}</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                                
                                <div className="p-6 border-t md:border-t-0 md:border-l border-white/10 flex flex-col items-center justify-center bg-white/[0.02] gap-3 min-w-[220px]">
                                    {booking.status === 'Booked' && (
                                        <>
                                            {isToday(booking.booking_date) ? (
                                                <motion.button 
                                                    whileHover={{ scale: 1.05 }}
                                                    whileTap={{ scale: 0.95 }}
                                                    onClick={() => handleCheckIn(booking.booking_id)}
                                                    className="w-full bg-gradient-to-r from-green-500 to-teal-500 text-white font-bold flex justify-center items-center px-4 py-3 rounded-xl transition-all shadow-[0_0_15px_rgba(20,184,166,0.3)]"
                                                >
                                                    <CheckCircle className="h-5 w-5 mr-2" />
                                                    Check In Now
                                                </motion.button>
                                            ) : (
                                                <div className="text-xs text-center text-blue-300 flex items-center bg-blue-500/10 p-3 rounded-lg border border-blue-500/20 w-full justify-center">
                                                    <Info className="h-4 w-4 mr-1 shrink-0 text-blue-400" />
                                                    Check-in on {booking.booking_date}
                                                </div>
                                            )}
                                            <motion.button 
                                                whileHover={{ scale: 1.02 }}
                                                onClick={() => handleCancel(booking.booking_id)}
                                                className="w-full text-red-400 hover:text-red-300 font-bold flex justify-center items-center bg-white/5 px-4 py-3 rounded-xl border border-red-500/20 hover:bg-red-500/10 transition-colors"
                                            >
                                                <Trash2 className="h-4 w-4 mr-2" />
                                                Cancel
                                            </motion.button>
                                        </>
                                    )}
                                    
                                    {booking.status === 'Checked-In' && (
                                        <>
                                            <motion.button 
                                                whileHover={{ scale: 1.05 }}
                                                whileTap={{ scale: 0.95 }}
                                                onClick={() => navigate(`/checkin-menu/${booking.booking_id}`)}
                                                className="w-full btn-gradient flex justify-center items-center px-4 py-3 rounded-xl text-white font-bold transition-all"
                                            >
                                                <Utensils className="h-5 w-5 mr-2" />
                                                Order More Food
                                            </motion.button>
                                            <motion.button 
                                                whileHover={{ scale: 1.05 }}
                                                whileTap={{ scale: 0.95 }}
                                                onClick={() => handleCheckout(booking.booking_id)}
                                                className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-400 hover:to-red-400 text-white font-bold flex justify-center items-center px-4 py-3 rounded-xl transition-all shadow-[0_0_15px_rgba(249,115,22,0.3)] mt-2"
                                            >
                                                <Receipt className="h-5 w-5 mr-2" />
                                                Generate Bill
                                            </motion.button>
                                            <motion.button 
                                                whileHover={{ scale: 1.05 }}
                                                whileTap={{ scale: 0.95 }}
                                                onClick={() => setExtendModal({ isOpen: true, bookingId: booking.booking_id, newEndTime: '' })}
                                                className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-400 hover:to-purple-400 text-white font-bold flex justify-center items-center px-4 py-3 rounded-xl transition-all shadow-[0_0_15px_rgba(99,102,241,0.3)] mt-2"
                                            >
                                                <Clock className="h-5 w-5 mr-2" />
                                                Extend Booking
                                            </motion.button>
                                            <motion.button 
                                                whileHover={{ scale: 1.05 }}
                                                whileTap={{ scale: 0.95 }}
                                                onClick={() => handleCallWaiter(booking.booking_id)}
                                                className="w-full bg-gradient-to-r from-yellow-500 to-amber-500 hover:from-yellow-400 hover:to-amber-400 text-white font-bold flex justify-center items-center px-4 py-3 rounded-xl transition-all shadow-[0_0_15px_rgba(245,158,11,0.3)] mt-2"
                                            >
                                                <MessageSquare className="h-5 w-5 mr-2" />
                                                Call Waiter
                                            </motion.button>
                                        </>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}

            {/* Bill Modal */}
            <AnimatePresence>
                {billModal.isOpen && billModal.data && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center p-4 z-[100]"
                    >
                        <motion.div 
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            className="glass-panel max-w-md w-full overflow-hidden border border-white/20"
                        >
                            <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-6 flex justify-between items-center text-white">
                                <div className="flex items-center">
                                    <Receipt className="h-6 w-6 mr-3" />
                                    <h2 className="text-xl font-bold tracking-tight">Final Bill</h2>
                                </div>
                                <button onClick={() => setBillModal({ isOpen: false, data: null })} className="text-white/70 hover:text-white transition-colors p-1 rounded-full hover:bg-white/10">
                                    <X className="h-6 w-6" />
                                </button>
                            </div>
                            <div className="p-8 text-center relative">
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-blue-500/20 blur-[50px] rounded-full pointer-events-none"></div>
                                <CheckCircle className="h-16 w-16 text-green-400 mx-auto mb-4 relative z-10" />
                                <h3 className="text-3xl font-bold text-white mb-2 relative z-10">Checkout Successful</h3>
                                <p className="text-gray-300 mb-8 relative z-10">Thank you for dining with us! Here is your final bill total.</p>
                                
                                <div className="bg-white/5 rounded-2xl p-6 mb-8 inline-block w-full border border-white/10 relative z-10 backdrop-blur-md">
                                    <div className="flex justify-between items-center font-bold text-xl">
                                        <span className="text-gray-300">Total Amount:</span>
                                        <span className="text-gradient-teal text-3xl">₹{parseFloat(billModal.data.total_bill).toFixed(2)}</span>
                                    </div>
                                </div>
                                
                                <motion.button 
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => setBillModal({ isOpen: false, data: null })}
                                    className="w-full btn-gradient py-4 rounded-xl text-lg font-bold relative z-10"
                                >
                                    Close
                                </motion.button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Extend Modal */}
            <AnimatePresence>
                {extendModal.isOpen && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center p-4 z-[100]"
                    >
                        <motion.div 
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            className="glass-panel max-w-md w-full p-6 border border-white/20"
                        >
                            <h2 className="text-2xl font-bold text-white mb-4">Extend Booking</h2>
                            <p className="text-gray-300 mb-6">Choose a new end time for your table.</p>
                            <form onSubmit={handleExtendSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">New End Time</label>
                                    <input 
                                        type="time" 
                                        required 
                                        value={extendModal.newEndTime}
                                        onChange={(e) => setExtendModal({...extendModal, newEndTime: e.target.value})}
                                        className="glass-input pl-4 text-white w-full"
                                    />
                                </div>
                                <div className="pt-4 flex justify-end gap-3">
                                    <button type="button" onClick={() => setExtendModal({ isOpen: false, bookingId: null, newEndTime: '' })} className="px-4 py-2 text-gray-400 hover:text-white transition-colors">Cancel</button>
                                    <button type="submit" className="btn-gradient px-6 py-2">Confirm Extension</button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default MyBookings;
