import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Calendar as CalendarIcon, Clock, Users, CheckCircle, MessageSquare, UtensilsCrossed, Plus, Minus, LayoutGrid } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Removed predefined TIME_SLOTS

const BookTable = () => {
    const [step, setStep] = useState(1); 
    const [date, setDate] = useState('');
    const [startTime, setStartTime] = useState('');
    const [endTime, setEndTime] = useState('');
    const [guests, setGuests] = useState(2);
    const [specialRequest, setSpecialRequest] = useState('');
    
    const [availableTables, setAvailableTables] = useState([]);
    const [selectedTable, setSelectedTable] = useState('');

    const [menuItems, setMenuItems] = useState([]);
    const [cart, setCart] = useState({});
    
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [successData, setSuccessData] = useState(null);

    const navigate = useNavigate();
    const today = new Date().toISOString().split('T')[0];

    useEffect(() => {
        if (step === 3 && menuItems.length === 0) {
            fetchMenu();
        }
    }, [step]);

    const fetchMenu = async () => {
        try {
            const res = await api.get('menu/items/?available=true');
            setMenuItems(res.data);
        } catch (err) {
            console.error("Failed to load menu", err);
        }
    };

    const handleCheckAvailability = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        if (startTime >= endTime) {
            setError("End time must be after start time.");
            setIsLoading(false);
            return;
        }

        try {
            const availRes = await api.get(`tables/available/?date=${date}&start_time=${startTime}&end_time=${endTime}`);
            if (availRes.data.length === 0) {
                setError("No tables available for the selected date and time slot.");
                setIsLoading(false);
                return;
            }
            setAvailableTables(availRes.data);
            setStep(2);
        } catch (err) {
            setError(err.response?.data?.error || "Failed to check availability");
        } finally {
            setIsLoading(false);
        }
    };

    const handleTableSelection = (e) => {
        e.preventDefault();
        if (!selectedTable) {
            setError("Please select a table to continue.");
            return;
        }
        setError('');
        setStep(3);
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

    const submitBooking = async () => {
        setError('');
        setIsLoading(true);

        const preorderItems = Object.entries(cart).map(([menu_item_id, quantity]) => ({
            menu_item_id: parseInt(menu_item_id),
            quantity
        }));

        try {
            const bookRes = await api.post('bookings/create/', {
                booking_date: date,
                start_time: startTime,
                end_time: endTime,
                guests: guests,
                table_id: selectedTable,
                special_request: specialRequest,
                preorder_items: preorderItems
            });

            setSuccessData(bookRes.data);
            setStep(4);
        } catch (err) {
            setError(err.response?.data?.error || "Failed to book table");
            setStep(1); 
        } finally {
            setIsLoading(false);
        }
    };

    const slideVariants = {
        hidden: { opacity: 0, x: 50 },
        visible: { opacity: 1, x: 0, transition: { duration: 0.4 } },
        exit: { opacity: 0, x: -50, transition: { duration: 0.3 } }
    };

    if (step === 4 && successData) {
        return (
            <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-2xl mx-auto py-12"
            >
                <div className="glass-panel p-10 text-center relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-green-500/20 blur-[80px] rounded-full pointer-events-none"></div>
                    
                    <motion.div 
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", bounce: 0.5, delay: 0.2 }}
                        className="flex justify-center mb-6"
                    >
                        <CheckCircle className="h-24 w-24 text-green-400 drop-shadow-[0_0_15px_rgba(74,222,128,0.5)]" />
                    </motion.div>
                    
                    <h2 className="text-4xl font-extrabold text-white mb-4 tracking-tight">Booking Confirmed!</h2>
                    <p className="text-xl text-gray-300 mb-8">
                        Your table has been successfully reserved.
                    </p>
                    
                    <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-8 text-left inline-block w-full max-w-md backdrop-blur-sm relative z-10">
                        <div className="flex justify-between border-b border-white/10 pb-4 mb-4">
                            <span className="text-gray-400">Booking ID:</span>
                            <span className="font-bold text-lg text-gradient">{successData.booking_id}</span>
                        </div>
                        <div className="flex justify-between mb-3">
                            <span className="text-gray-400">Assigned Table:</span>
                            <span className="font-bold text-lg text-white">Table {successData.table.table_number}</span>
                        </div>
                        <div className="flex justify-between mb-3">
                            <span className="text-gray-400">Date:</span>
                            <span className="font-semibold text-white">{successData.booking_date}</span>
                        </div>
                        <div className="flex justify-between mb-3">
                            <span className="text-gray-400">Time:</span>
                            <span className="font-semibold text-white">{successData.start_time} - {successData.end_time}</span>
                        </div>
                        <div className="flex justify-between mb-3">
                            <span className="text-gray-400">Guests:</span>
                            <span className="font-semibold text-white">{successData.guests} people</span>
                        </div>
                        {successData.special_request && (
                            <div className="flex justify-between mb-3">
                                <span className="text-gray-400">Special Request:</span>
                                <span className="font-semibold text-right max-w-[60%] truncate text-white" title={successData.special_request}>
                                    {successData.special_request}
                                </span>
                            </div>
                        )}
                        {Object.keys(cart).length > 0 && (
                            <div className="mt-4 pt-4 border-t border-white/10">
                                <span className="text-gray-300 block mb-3 font-semibold">Pre-ordered Items:</span>
                                {Object.entries(cart).map(([itemId, qty]) => {
                                    const item = menuItems.find(i => i.id === parseInt(itemId));
                                    return item ? (
                                        <div key={itemId} className="flex justify-between text-sm mb-2 text-gray-200">
                                            <span><span className="text-purple-400 font-bold">{qty}x</span> {item.name}</span>
                                            <span>₹{(item.price * qty).toFixed(2)}</span>
                                        </div>
                                    ) : null;
                                })}
                                <div className="flex justify-between font-bold mt-4 pt-3 border-t border-white/10 text-white text-lg">
                                    <span>Total Amount:</span>
                                    <span className="text-gradient-teal">₹{calculateTotal()}</span>
                                </div>
                            </div>
                        )}
                    </div>
                    
                    <div className="flex justify-center gap-4 relative z-10">
                        <button 
                            onClick={() => navigate('/my-bookings')}
                            className="btn-gradient px-8 py-3 w-full max-w-xs text-lg"
                        >
                            View My Bookings
                        </button>
                    </div>
                </div>
            </motion.div>
        );
    }

    return (
        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto py-8"
        >
            <div className="glass-panel overflow-hidden">
                <div className="bg-gradient-to-r from-purple-600/40 to-blue-600/40 p-8 border-b border-white/10 flex justify-between items-center relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-pink-500/20 blur-[60px] rounded-full pointer-events-none"></div>
                    <div className="relative z-10">
                        <h1 className="text-3xl font-bold mb-2 text-white tracking-tight">Reserve a Table</h1>
                        <p className="text-gray-300">Find the perfect time and pre-order your meals.</p>
                    </div>
                    <div className="text-right relative z-10">
                        <span className="glass-panel px-4 py-2 rounded-full text-sm font-bold text-white shadow-none">
                            Step {step} of 3
                        </span>
                    </div>
                </div>
                
                <div className="p-8 relative">
                    {error && (
                        <motion.div 
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="bg-red-500/10 text-red-400 p-4 rounded-xl text-sm mb-6 border border-red-500/20 flex items-center"
                        >
                            <CheckCircle className="w-5 h-5 mr-2" />
                            {error}
                        </motion.div>
                    )}
                    
                    <AnimatePresence mode="wait">
                        {step === 1 && (
                            <motion.form 
                                key="step1"
                                variants={slideVariants}
                                initial="hidden"
                                animate="visible"
                                exit="exit"
                                onSubmit={handleCheckAvailability} 
                                className="space-y-6"
                            >
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-2">Select Date</label>
                                        <div className="relative">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
                                                <CalendarIcon className="h-5 w-5 text-gray-400" />
                                            </div>
                                            <input
                                                type="date"
                                                min={today}
                                                value={date}
                                                onChange={(e) => setDate(e.target.value)}
                                                className="glass-input pl-10 text-white"
                                                required
                                            />
                                        </div>
                                    </div>
                                    
                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-2">Number of Guests</label>
                                        <div className="relative">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
                                                <Users className="h-5 w-5 text-gray-400" />
                                            </div>
                                            <select
                                                value={guests}
                                                onChange={(e) => setGuests(parseInt(e.target.value))}
                                                className="glass-input pl-10 appearance-none bg-transparent text-white"
                                                required
                                            >
                                                <option className="bg-gray-900 text-white" value={1}>1 Person</option>
                                                <option className="bg-gray-900 text-white" value={2}>2 People</option>
                                                <option className="bg-gray-900 text-white" value={3}>3 People</option>
                                                <option className="bg-gray-900 text-white" value={4}>4 People</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-2">Start Time</label>
                                        <div className="relative">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
                                                <Clock className="h-5 w-5 text-gray-400" />
                                            </div>
                                            <input
                                                type="time"
                                                value={startTime}
                                                onChange={(e) => setStartTime(e.target.value)}
                                                className="glass-input pl-10 text-white"
                                                required
                                            />
                                        </div>
                                    </div>
                                    
                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-2">End Time</label>
                                        <div className="relative">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
                                                <Clock className="h-5 w-5 text-gray-400" />
                                            </div>
                                            <input
                                                type="time"
                                                value={endTime}
                                                onChange={(e) => setEndTime(e.target.value)}
                                                className="glass-input pl-10 text-white"
                                                required
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="floating-label-group mt-8">
                                    <MessageSquare className="absolute left-3 top-4 h-5 w-5 text-gray-400 z-10" />
                                    <textarea
                                        value={specialRequest}
                                        onChange={(e) => setSpecialRequest(e.target.value)}
                                        className="glass-input pl-10 pt-4 pb-4 resize-none"
                                        placeholder=" "
                                        rows="3"
                                    ></textarea>
                                    <label className="floating-label pl-10 top-4 -translate-y-0 text-gray-400 bg-transparent">Special Request (Optional)</label>
                                </div>
                                
                                <div className="pt-6">
                                    <button
                                        type="submit"
                                        disabled={isLoading || !date || !startTime || !endTime}
                                        className="w-full btn-gradient py-4 flex justify-center items-center text-lg disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {isLoading ? 'Checking Availability...' : 'Select Table'}
                                    </button>
                                </div>
                            </motion.form>
                        )}

                        {step === 2 && (
                            <motion.div 
                                key="step2"
                                variants={slideVariants}
                                initial="hidden"
                                animate="visible"
                                exit="exit"
                                className="space-y-8"
                            >
                                <div className="flex justify-between items-center bg-white/5 p-5 rounded-xl border border-white/10">
                                    <div>
                                        <p className="text-gray-400 text-sm">Searching tables for</p>
                                        <p className="font-bold text-white text-lg">{date} <span className="text-gray-400 mx-1">from</span> {startTime} <span className="text-gray-400 mx-1">to</span> {endTime}</p>
                                    </div>
                                    <button 
                                        onClick={() => setStep(1)}
                                        className="text-pink-400 hover:text-pink-300 text-sm font-bold border border-pink-500/30 px-3 py-1.5 rounded-lg hover:bg-pink-500/10 transition-colors"
                                    >
                                        Change Details
                                    </button>
                                </div>

                                <div>
                                    <h2 className="text-3xl font-extrabold text-white mb-2 flex items-center tracking-tight">
                                        <LayoutGrid className="mr-3 text-purple-400" /> Choose Your Table
                                    </h2>
                                    <p className="text-gray-400 mb-8">Select from the available tables below.</p>
                                    
                                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                                        {availableTables.map((table) => (
                                            <label 
                                                key={table.id}
                                                className={`cursor-pointer border rounded-xl p-6 flex flex-col items-center justify-center transition-all duration-300 ${
                                                    selectedTable === table.id 
                                                        ? 'border-purple-500 bg-purple-500/20 shadow-[0_0_15px_rgba(139,92,246,0.3)] scale-105' 
                                                        : 'border-white/10 hover:border-white/30 hover:bg-white/5'
                                                }`}
                                            >
                                                <input
                                                    type="radio"
                                                    name="selectedTable"
                                                    value={table.id}
                                                    checked={selectedTable === table.id}
                                                    onChange={() => setSelectedTable(table.id)}
                                                    className="sr-only"
                                                />
                                                <span className={`font-bold text-2xl mb-1 ${selectedTable === table.id ? 'text-purple-300' : 'text-white'}`}>
                                                    T{table.table_number}
                                                </span>
                                                <span className="text-xs text-gray-400 font-medium">Capacity: {table.capacity}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                <div className="pt-6 border-t border-white/10">
                                    <button
                                        onClick={handleTableSelection}
                                        disabled={!selectedTable}
                                        className="w-full btn-gradient py-4 flex justify-center items-center text-xl tracking-wide disabled:opacity-50"
                                    >
                                        Continue to Pre-order
                                    </button>
                                </div>
                            </motion.div>
                        )}

                        {step === 3 && (
                            <motion.div 
                                key="step3"
                                variants={slideVariants}
                                initial="hidden"
                                animate="visible"
                                exit="exit"
                                className="space-y-8"
                            >
                                <div className="flex justify-between items-center bg-white/5 p-5 rounded-xl border border-white/10">
                                    <div>
                                        <p className="text-gray-400 text-sm">Table available for</p>
                                        <p className="font-bold text-white text-lg">
                                            Table {availableTables.find(t => t.id === selectedTable)?.table_number} on {date} <span className="text-gray-400 mx-1">from</span> {startTime} to {endTime}
                                        </p>
                                    </div>
                                    <button 
                                        onClick={() => setStep(2)}
                                        className="text-pink-400 hover:text-pink-300 text-sm font-bold border border-pink-500/30 px-3 py-1.5 rounded-lg hover:bg-pink-500/10 transition-colors"
                                    >
                                        Change Table
                                    </button>
                                </div>

                                <div>
                                    <h2 className="text-3xl font-extrabold text-white mb-2 flex items-center tracking-tight">
                                        <UtensilsCrossed className="mr-3 text-purple-400" /> Pre-order Food
                                    </h2>
                                    <p className="text-gray-400 mb-8">Want your food ready when you arrive? Add items to your booking now.</p>
                                    
                                    {menuItems.length === 0 ? (
                                        <div className="text-center py-10 text-gray-400 border border-white/10 rounded-xl bg-white/5 backdrop-blur-md">
                                            No menu items available at the moment.
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                            {menuItems.map((item, idx) => (
                                                <motion.div 
                                                    initial={{ opacity: 0, y: 20 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    transition={{ delay: idx * 0.05 }}
                                                    key={item.id} 
                                                    className="border border-white/10 rounded-xl p-5 flex justify-between items-center hover:bg-white/5 hover:border-white/20 transition-all bg-white/[0.02]"
                                                >
                                                    <div className="flex-grow pr-4">
                                                        <h3 className="font-bold text-lg text-white">{item.name}</h3>
                                                        <p className="text-sm text-gray-400 line-clamp-2 my-1">{item.description}</p>
                                                        <p className="font-bold text-teal-400 text-lg">₹{item.price}</p>
                                                    </div>
                                                    <div className="flex flex-col items-center min-w-[90px]">
                                                        {cart[item.id] ? (
                                                            <div className="flex items-center gap-3 bg-white/10 rounded-full px-3 py-1.5 border border-white/20">
                                                                <button onClick={() => handleRemoveFromCart(item)} className="text-gray-300 hover:text-red-400 transition-colors">
                                                                    <Minus className="h-4 w-4" />
                                                                </button>
                                                                <span className="font-bold w-4 text-center text-white">{cart[item.id]}</span>
                                                                <button onClick={() => handleAddToCart(item)} className="text-gray-300 hover:text-green-400 transition-colors">
                                                                    <Plus className="h-4 w-4" />
                                                                </button>
                                                            </div>
                                                        ) : (
                                                            <button 
                                                                onClick={() => handleAddToCart(item)}
                                                                className="btn-glass px-5 py-2 w-full text-sm hover:text-purple-300 hover:border-purple-500/50"
                                                            >
                                                                Add
                                                            </button>
                                                        )}
                                                    </div>
                                                </motion.div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <div className="border-t border-white/10 pt-8 mt-8">
                                    <div className="flex justify-between items-center mb-6 bg-gradient-to-r from-purple-500/10 to-blue-500/10 p-5 rounded-xl border border-white/10">
                                        <span className="font-bold text-gray-200 text-lg">Pre-order Total:</span>
                                        <span className="text-3xl font-extrabold text-gradient-teal">₹{calculateTotal()}</span>
                                    </div>
                                    <button
                                        onClick={submitBooking}
                                        disabled={isLoading}
                                        className="w-full btn-gradient py-4 flex justify-center items-center text-xl tracking-wide disabled:opacity-50"
                                    >
                                        {isLoading ? 'Processing...' : 'Confirm Booking'}
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </motion.div>
    );
};

export default BookTable;
