import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { UtensilsCrossed, Plus, Minus, ArrowLeft, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const CheckInMenu = () => {
    const { bookingId } = useParams();
    const navigate = useNavigate();
    
    const [menuItems, setMenuItems] = useState([]);
    const [cart, setCart] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    // New state for timer and extension
    const [booking, setBooking] = useState(null);
    const [timeLeft, setTimeLeft] = useState(null);
    const [isTimeUp, setIsTimeUp] = useState(false);
    const [isExtendModalOpen, setIsExtendModalOpen] = useState(false);
    const [newEndTime, setNewEndTime] = useState('');

    useEffect(() => {
        fetchMenu();
        fetchBooking();
    }, []);

    const fetchBooking = async () => {
        try {
            const res = await api.get(`bookings/${bookingId}/`);
            setBooking(res.data);
        } catch (err) {
            console.error("Failed to fetch booking details", err);
        }
    };

    useEffect(() => {
        if (!booking || !booking.end_time) return;

        const calculateTimeLeft = () => {
            const now = new Date();
            const endTimeParts = booking.end_time.split(':');
            // Assuming the booking is for today (which check-ins usually are)
            const endTimeDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), endTimeParts[0], endTimeParts[1], endTimeParts[2] || 0);
            
            const difference = endTimeDate - now;
            
            if (difference <= 0) {
                setIsTimeUp(true);
                setTimeLeft('00:00');
            } else {
                setIsTimeUp(false);
                const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
                const minutes = Math.floor((difference / 1000 / 60) % 60);
                const seconds = Math.floor((difference / 1000) % 60);
                
                setTimeLeft(
                    (hours > 0 ? `${hours.toString().padStart(2, '0')}:` : '') +
                    `${minutes.toString().padStart(2, '0')}:` +
                    `${seconds.toString().padStart(2, '0')}`
                );
            }
        };

        calculateTimeLeft();
        const timer = setInterval(calculateTimeLeft, 1000);
        return () => clearInterval(timer);
    }, [booking]);

    const handleCheckout = async () => {
        try {
            await api.post(`bookings/${bookingId}/checkout/`);
            alert('Checked out successfully!');
            navigate('/my-bookings');
        } catch (err) {
            alert(err.response?.data?.error || 'Checkout failed');
        }
    };

    const handleExtend = async (e) => {
        e.preventDefault();
        if (!newEndTime) return;
        try {
            const res = await api.post(`bookings/${bookingId}/extend/`, { new_end_time: newEndTime });
            alert(res.data.message || 'Extended successfully!');
            setIsExtendModalOpen(false);
            fetchBooking();
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to extend');
        }
    };

    const fetchMenu = async () => {
        try {
            const res = await api.get('menu/items/?available=true');
            setMenuItems(res.data);
        } catch (err) {
            setError('Failed to load menu');
        } finally {
            setLoading(false);
        }
    };

    const handleAddToCart = (item) => {
        setCart(prev => ({
            ...prev,
            [item.id]: (prev[item.id] || 0) + 1
        }));
    };

    const handleRemoveFromCart = (item) => {
        setCart(prev => {
            const newCart = { ...prev };
            if (newCart[item.id] > 1) {
                newCart[item.id]--;
            } else {
                delete newCart[item.id];
            }
            return newCart;
        });
    };

    const calculateTotal = () => {
        return Object.entries(cart).reduce((total, [itemId, qty]) => {
            const item = menuItems.find(i => i.id === parseInt(itemId));
            return total + (item ? parseFloat(item.price) * qty : 0);
        }, 0).toFixed(2);
    };

    const placeOrder = async () => {
        if (Object.keys(cart).length === 0) return;
        
        setIsSubmitting(true);
        setError('');
        
        const items = Object.entries(cart).map(([menu_item_id, quantity]) => ({
            menu_item_id: parseInt(menu_item_id),
            quantity
        }));

        try {
            await api.post('orders/checkin/', {
                booking_id: bookingId,
                items: items
            });
            alert('Order placed successfully!');
            setCart({});
            navigate('/my-bookings');
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to place order');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) {
        return <div className="flex justify-center items-center h-64 text-white">Loading menu...</div>;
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
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="max-w-4xl mx-auto py-8 mb-24 relative"
        >
            <AnimatePresence>
                {isTimeUp && (
                    <motion.div 
                        initial={{ opacity: 0, y: -50 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="fixed top-20 left-1/2 -translate-x-1/2 z-50 w-full max-w-lg bg-red-600/90 backdrop-blur-md text-white p-4 rounded-b-xl shadow-2xl border-x border-b border-red-500 flex flex-col items-center justify-center gap-4"
                    >
                        <div className="font-bold text-xl flex items-center gap-2">
                            <span>⏱️</span> Time is Up!
                        </div>
                        <p className="text-center text-red-100">Your table booking time has expired.</p>
                        <div className="flex gap-4 w-full">
                            <button 
                                onClick={handleCheckout} 
                                className="flex-1 bg-white text-red-600 font-bold py-2 rounded-lg hover:bg-red-50 transition-colors"
                            >
                                Checkout Now
                            </button>
                            <button 
                                onClick={() => setIsExtendModalOpen(true)}
                                className="flex-1 bg-red-800 text-white font-bold py-2 rounded-lg hover:bg-red-900 transition-colors border border-red-700"
                            >
                                Extend Time
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <AnimatePresence>
                {isExtendModalOpen && (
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
                            <form onSubmit={handleExtend} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">New End Time</label>
                                    <input 
                                        type="time" 
                                        required 
                                        value={newEndTime}
                                        onChange={(e) => setNewEndTime(e.target.value)}
                                        className="glass-input pl-4 text-white w-full"
                                    />
                                </div>
                                <div className="pt-4 flex justify-end gap-3">
                                    <button type="button" onClick={() => setIsExtendModalOpen(false)} className="px-4 py-2 text-gray-400 hover:text-white transition-colors">Cancel</button>
                                    <button type="submit" className="btn-gradient px-6 py-2">Confirm Extension</button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
            <motion.button 
                whileHover={{ x: -5 }}
                onClick={() => navigate('/my-bookings')}
                className="flex items-center text-gray-400 hover:text-white mb-6 font-medium transition-colors"
            >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to My Bookings
            </motion.button>
            
            <div className="glass-panel overflow-hidden mb-8">
                <div className="bg-gradient-to-r from-blue-600/40 to-teal-600/40 p-8 border-b border-white/10 flex flex-col md:flex-row justify-between items-center relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/20 blur-[60px] rounded-full pointer-events-none"></div>
                    <div className="relative z-10 text-white mb-4 md:mb-0">
                        <h1 className="text-3xl font-extrabold mb-2 flex items-center tracking-tight">
                            <UtensilsCrossed className="mr-3" /> Order to Table
                        </h1>
                        <p className="text-blue-200 font-medium">Booking ID: {bookingId}</p>
                    </div>
                    {timeLeft && (
                        <div className="relative z-10 bg-black/30 px-6 py-3 rounded-2xl border border-white/20 backdrop-blur-md text-center">
                            <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mb-1">Time Remaining</p>
                            <p className={`text-3xl font-mono font-bold ${isTimeUp ? 'text-red-500 animate-pulse' : 'text-teal-400'}`}>
                                {timeLeft}
                            </p>
                        </div>
                    )}
                </div>
                
                <div className="p-8">
                    <AnimatePresence>
                        {error && (
                            <motion.div 
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="bg-red-500/10 text-red-400 p-4 rounded-xl text-sm mb-6 border border-red-500/20"
                            >
                                {error}
                            </motion.div>
                        )}
                    </AnimatePresence>
                    
                    {menuItems.length === 0 ? (
                        <div className="text-center py-12 text-gray-400 bg-white/5 rounded-xl border border-white/10 border-dashed">
                            No menu items available at the moment.
                        </div>
                    ) : (
                        <motion.div 
                            variants={containerVariants}
                            initial="hidden"
                            animate="visible"
                            className="grid grid-cols-1 md:grid-cols-2 gap-5"
                        >
                            {menuItems.map((item) => (
                                <motion.div 
                                    variants={itemVariants}
                                    whileHover={{ y: -5 }}
                                    key={item.id} 
                                    className="border border-white/10 rounded-xl p-5 flex flex-col justify-between hover:bg-white/10 transition-all bg-white/[0.02]"
                                >
                                    <div className="mb-4">
                                        <div className="flex justify-between items-start mb-2">
                                            <div className="flex items-center gap-2">
                                                <h3 className="font-bold text-lg text-white">{item.name}</h3>
                                                {item.is_veg ? (
                                                    <div className="flex items-center justify-center w-4 h-4 border border-green-600 bg-white" title="Vegetarian">
                                                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center justify-center w-4 h-4 border border-red-600 bg-white" title="Non-Vegetarian">
                                                        <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                                                    </div>
                                                )}
                                            </div>
                                            <span className="font-extrabold text-teal-400 bg-teal-400/10 border border-teal-400/20 px-3 py-1 rounded-lg text-sm">₹{item.price}</span>
                                        </div>
                                        <p className="text-sm text-gray-400 line-clamp-2">{item.description}</p>
                                    </div>
                                    <div className="flex justify-end mt-auto pt-4 border-t border-white/10">
                                        {cart[item.id] ? (
                                            <div className="flex items-center gap-4 bg-white/10 rounded-lg px-3 py-1.5 border border-white/20">
                                                <button onClick={() => handleRemoveFromCart(item)} className="text-gray-300 hover:text-red-400 transition-colors p-1">
                                                    <Minus className="h-5 w-5" />
                                                </button>
                                                <span className="font-bold w-6 text-center text-lg text-white">{cart[item.id]}</span>
                                                <button onClick={() => handleAddToCart(item)} className="text-gray-300 hover:text-green-400 transition-colors p-1">
                                                    <Plus className="h-5 w-5" />
                                                </button>
                                            </div>
                                        ) : (
                                            <button 
                                                onClick={() => handleAddToCart(item)}
                                                className="btn-glass w-full sm:w-auto px-6 py-2"
                                            >
                                                Add to Order
                                            </button>
                                        )}
                                    </div>
                                </motion.div>
                            ))}
                        </motion.div>
                    )}
                </div>
            </div>

            {/* Floating Cart Summary if items exist */}
            <AnimatePresence>
                {Object.keys(cart).length > 0 && (
                    <motion.div 
                        initial={{ y: 100, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 100, opacity: 0 }}
                        className="fixed bottom-0 left-0 right-0 glass-panel border-x-0 border-b-0 rounded-b-none p-4 z-50 bg-black/60"
                    >
                        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
                            <div className="flex items-center text-white">
                                <div className="bg-blue-500/20 p-3 rounded-full mr-4 border border-blue-500/30">
                                    <ShoppingBag className="h-6 w-6 text-blue-400" />
                                </div>
                                <div>
                                    <span className="font-bold text-lg block">Order Total: <span className="text-gradient-teal ml-1">₹{calculateTotal()}</span></span>
                                    <span className="text-sm text-gray-400 font-medium">{Object.values(cart).reduce((a, b) => a + b, 0)} items selected</span>
                                </div>
                            </div>
                            <button
                                onClick={placeOrder}
                                disabled={isSubmitting}
                                className="w-full sm:w-auto btn-gradient py-3 px-10 text-lg disabled:opacity-50"
                            >
                                {isSubmitting ? 'Placing Order...' : 'Place Order Now'}
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default CheckInMenu;
