import React, { useState, useEffect, useRef, useCallback } from 'react';
import api from '../../services/api';
import { Search, Filter, User, Calendar, Clock, LayoutGrid, Utensils, UtensilsCrossed, Receipt, CheckCircle, Plus, X, BarChart3, Edit2, Trash2, UploadCloud, Image as ImageIcon } from 'lucide-react';
import { ResponsiveContainer, ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';

// ─── Drag-and-Drop Image Upload Zone ────────────────────────────────────────
const ImageDropZone = ({ file, preview, onFileChange, onClear }) => {
    const inputRef = useRef(null);
    const [isDragging, setIsDragging] = useState(false);

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        setIsDragging(false);
        const dropped = e.dataTransfer.files[0];
        if (dropped && dropped.type.startsWith('image/')) {
            onFileChange(dropped);
        }
    }, [onFileChange]);

    const handleDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
    const handleDragLeave = () => setIsDragging(false);

    const handleInputChange = (e) => {
        const selected = e.target.files[0];
        if (selected) onFileChange(selected);
    };

    if (preview) {
        return (
            <div className="relative rounded-xl overflow-hidden border border-white/20 bg-white/5">
                <img src={preview} alt="Preview" className="w-full h-40 object-cover" />
                <button
                    type="button"
                    onClick={onClear}
                    className="absolute top-2 right-2 bg-black/60 hover:bg-red-600 text-white rounded-full p-1 transition-colors"
                    title="Remove image"
                >
                    <X className="w-4 h-4" />
                </button>
                <div className="absolute bottom-0 left-0 right-0 bg-black/50 px-3 py-1.5 text-xs text-gray-300 truncate">
                    {file ? file.name : 'Current image'}
                </div>
            </div>
        );
    }

    return (
        <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => inputRef.current?.click()}
            className={`flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed h-36 cursor-pointer transition-colors
                ${isDragging
                    ? 'border-purple-400 bg-purple-500/10'
                    : 'border-white/20 bg-white/5 hover:border-purple-400/60 hover:bg-white/10'
                }`}
        >
            <UploadCloud className={`w-8 h-8 ${isDragging ? 'text-purple-400' : 'text-gray-400'}`} />
            <p className="text-sm text-gray-400">
                <span className="text-purple-400 font-semibold">Click to browse</span> or drag &amp; drop
            </p>
            <p className="text-xs text-gray-500">PNG, JPG, WEBP (optional)</p>
            <input
                ref={inputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleInputChange}
            />
        </div>
    );
};

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('bookings'); 
    const [bookings, setBookings] = useState([]);
    const [orders, setOrders] = useState([]);
    const [menuCategories, setMenuCategories] = useState([]);
    const [menuItems, setMenuItems] = useState([]);
    const [tables, setTables] = useState([]);
    const [todayBookings, setTodayBookings] = useState([]);
    const [analyticsData, setAnalyticsData] = useState([]);
    const [activeWaiterCalls, setActiveWaiterCalls] = useState([]);
    const [loading, setLoading] = useState(true);
    
    const [isAddItemModalOpen, setIsAddItemModalOpen] = useState(false);
    const [tableHistoryModal, setTableHistoryModal] = useState({ isOpen: false, data: null });
    const [newItemForm, setNewItemForm] = useState({
        name: '', price: '', category: '', description: '', is_available: true, is_veg: true
    });
    const [newItemImageFile, setNewItemImageFile] = useState(null);
    const [newItemImagePreview, setNewItemImagePreview] = useState('');

    const [isEditItemModalOpen, setIsEditItemModalOpen] = useState(false);
    const [editItemForm, setEditItemForm] = useState({
        id: null, name: '', price: '', category: '', description: '', is_available: true, is_veg: true
    });
    const [editItemImageFile, setEditItemImageFile] = useState(null);
    const [editItemImagePreview, setEditItemImagePreview] = useState('');
    
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [tableFilter, setTableFilter] = useState('');

    const fetchData = async () => {
        try {
            const params = new URLSearchParams();
            if (search) params.append('search', search);
            if (statusFilter) params.append('status', statusFilter);
            if (tableFilter) params.append('table', tableFilter);

            let currentTables = tables;
            if (tables.length === 0) {
                const tablesRes = await api.get('admin/tables/');
                currentTables = tablesRes.data;
                setTables(currentTables);
            }

            const todayStr = new Date().toISOString().split('T')[0];
            const todayBookingsRes = await api.get(`admin/bookings/?search=${todayStr}`);
            const activeToday = todayBookingsRes.data.filter(b => b.status === 'Booked' || b.status === 'Checked-In');
            setTodayBookings(activeToday);

            if (activeTab === 'bookings') {
                const bookingsRes = await api.get(`admin/bookings/?${params.toString()}`);
                setBookings(bookingsRes.data);
            } else if (activeTab === 'orders') {
                const ordersRes = await api.get(`admin/orders/?${params.toString()}`);
                setOrders(ordersRes.data);
            } else if (activeTab === 'menu') {
                const [catsRes, itemsRes] = await Promise.all([
                    api.get('menu/categories/'),
                    api.get('menu/items/')
                ]);
                setMenuCategories(catsRes.data);
                setMenuItems(itemsRes.data);
            } else if (activeTab === 'analytics') {
                const analyticsRes = await api.get('admin/monthly-stats/');
                setAnalyticsData(analyticsRes.data);
            }
        } catch (err) {
            console.error("Error fetching admin data", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [search, statusFilter, tableFilter, activeTab]);

    useEffect(() => {
        const fetchWaiterCalls = async () => {
            try {
                const res = await api.get('admin/waiter-calls/active/');
                setActiveWaiterCalls(res.data);
            } catch (err) {
                console.error("Error fetching active waiter calls", err);
            }
        };
        fetchWaiterCalls();
        const interval = setInterval(fetchWaiterCalls, 10000); // poll every 10 seconds
        return () => clearInterval(interval);
    }, []);

    const handleToggleItemAvailability = async (itemId) => {
        try {
            await api.patch(`menu/items/${itemId}/toggle/`);
            fetchData();
        } catch (err) {
            alert(err.response?.data?.error || "Failed to toggle availability.");
        }
    };

    const handleTableClick = async (tableId) => {
        try {
            const res = await api.get(`admin/tables/${tableId}/history/`);
            setTableHistoryModal({ isOpen: true, data: res.data });
        } catch (err) {
            alert(err.response?.data?.error || "Failed to fetch table history.");
        }
    };

    const handleResolveCall = async (callId, tableId) => {
        try {
            await api.post(`admin/waiter-calls/${callId}/resolve/`);
            // Refresh local state without a full fetch
            setActiveWaiterCalls(prev => prev.filter(call => call.id !== callId));
            if (tableHistoryModal.isOpen) {
                handleTableClick(tableId); // refresh modal if open
            }
        } catch (err) {
            alert(err.response?.data?.error || "Failed to resolve call.");
        }
    };

    const handleAddItemSubmit = async (e) => {
        e.preventDefault();
        try {
            const formData = new FormData();
            formData.append('name', newItemForm.name);
            formData.append('price', newItemForm.price);
            formData.append('category', newItemForm.category);
            formData.append('description', newItemForm.description);
            formData.append('is_available', newItemForm.is_available);
            formData.append('is_veg', newItemForm.is_veg);
            if (newItemImageFile) {
                formData.append('image', newItemImageFile);
            }
            await api.post('menu/items/', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            alert("Item added successfully!");
            setIsAddItemModalOpen(false);
            setNewItemForm({ name: '', price: '', category: '', description: '', is_available: true, is_veg: true });
            setNewItemImageFile(null);
            setNewItemImagePreview('');
            fetchData();
        } catch (err) {
            alert(err.response?.data?.error || "Failed to add item. Make sure all fields are filled.");
        }
    };

    const openEditModal = (item) => {
        setEditItemForm({
            id: item.id,
            name: item.name,
            price: item.price,
            category: item.category,
            description: item.description,
            is_available: item.is_available,
            is_veg: item.is_veg,
        });
        setEditItemImageFile(null);
        // Show existing image as preview (it's a relative path like /media/menu_images/...)
        setEditItemImagePreview(item.image ? `http://127.0.0.1:8001${item.image}` : '');
        setIsEditItemModalOpen(true);
    };

    const handleEditItemSubmit = async (e) => {
        e.preventDefault();
        try {
            const formData = new FormData();
            formData.append('name', editItemForm.name);
            formData.append('price', editItemForm.price);
            formData.append('category', editItemForm.category);
            formData.append('description', editItemForm.description);
            formData.append('is_available', editItemForm.is_available);
            formData.append('is_veg', editItemForm.is_veg);
            if (editItemImageFile) {
                // New file selected — upload it
                formData.append('image', editItemImageFile);
            } else if (!editItemImagePreview) {
                // Preview was cleared — explicitly clear the image on the server
                formData.append('image', '');
            }
            // If preview exists but no new file, don't append 'image' — keep existing
            await api.patch(`menu/items/${editItemForm.id}/`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            alert("Item updated successfully!");
            setIsEditItemModalOpen(false);
            setEditItemImageFile(null);
            setEditItemImagePreview('');
            fetchData();
        } catch (err) {
            alert(err.response?.data?.error || "Failed to update item.");
        }
    };

    const handleDeleteItem = async (itemId) => {
        if (!window.confirm("Are you sure you want to delete this menu item?")) return;
        try {
            await api.delete(`menu/items/${itemId}/`);
            alert("Item deleted successfully!");
            fetchData();
        } catch (err) {
            alert(err.response?.data?.error || "Failed to delete item.");
        }
    };

    if (loading && bookings.length === 0 && orders.length === 0 && menuItems.length === 0) {
        return <div className="flex justify-center items-center h-64 text-white">Loading Admin Dashboard...</div>;
    }

    const fadeVariants = {
        hidden: { opacity: 0, y: 10 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.3 } }
    };

    return (
        <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="max-w-7xl mx-auto py-8"
        >
            <h1 className="text-4xl font-extrabold text-white mb-8 tracking-tight">Admin <span className="text-gradient">Dashboard</span></h1>

            {/* Waiter Calls Alert Banner */}
            <AnimatePresence>
                {activeWaiterCalls.length > 0 && (
                    <motion.div 
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="mb-8 p-4 rounded-xl border border-red-500/50 bg-red-500/20 shadow-[0_0_20px_rgba(239,68,68,0.3)] flex flex-col gap-3"
                    >
                        <div className="flex items-center text-red-400 font-bold text-lg animate-pulse">
                            <span className="text-2xl mr-2">🚨</span> Waiter Assistance Requested
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {activeWaiterCalls.map(call => (
                                <div key={call.id} className="bg-black/40 p-3 rounded-lg flex justify-between items-center border border-red-500/30">
                                    <div>
                                        <div className="text-white font-bold">Table {call.table_number}</div>
                                        <div className="text-xs text-gray-400">Booking: {call.booking_id}</div>
                                    </div>
                                    <button 
                                        onClick={() => handleResolveCall(call.id, call.table_id)}
                                        className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm font-bold transition-colors"
                                    >
                                        Resolve
                                    </button>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Tabs */}
            <div className="flex border-b border-white/10 mb-8 overflow-x-auto pb-1 hide-scrollbar">
                <button 
                    onClick={() => { setActiveTab('bookings'); setSearch(''); setStatusFilter(''); setTableFilter(''); }}
                    className={`flex items-center py-4 px-6 font-bold text-sm transition-colors whitespace-nowrap ${
                        activeTab === 'bookings' 
                            ? 'border-b-2 border-purple-500 text-purple-400' 
                            : 'text-gray-400 hover:text-white'
                    }`}
                >
                    <Calendar className="w-5 h-5 mr-2" /> Bookings
                </button>
                <button 
                    onClick={() => { setActiveTab('orders'); setSearch(''); setStatusFilter(''); setTableFilter(''); }}
                    className={`flex items-center py-4 px-6 font-bold text-sm transition-colors whitespace-nowrap ${
                        activeTab === 'orders' 
                            ? 'border-b-2 border-purple-500 text-purple-400' 
                            : 'text-gray-400 hover:text-white'
                    }`}
                >
                    <Receipt className="w-5 h-5 mr-2" /> Orders
                </button>
                <button 
                    onClick={() => { setActiveTab('menu'); setSearch(''); setStatusFilter(''); setTableFilter(''); }}
                    className={`flex items-center py-4 px-6 font-bold text-sm transition-colors whitespace-nowrap ${
                        activeTab === 'menu' 
                            ? 'border-b-2 border-purple-500 text-purple-400' 
                            : 'text-gray-400 hover:text-white'
                    }`}
                >
                    <Utensils className="w-5 h-5 mr-2" /> Menu Management
                </button>
                <button 
                    onClick={() => { setActiveTab('analytics'); setSearch(''); setStatusFilter(''); setTableFilter(''); }}
                    className={`flex items-center py-4 px-6 font-bold text-sm transition-colors whitespace-nowrap ${
                        activeTab === 'analytics' 
                            ? 'border-b-2 border-purple-500 text-purple-400' 
                            : 'text-gray-400 hover:text-white'
                    }`}
                >
                    <BarChart3 className="w-5 h-5 mr-2" /> Analytics
                </button>
            </div>

            {/* Content Area */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                <div className="lg:col-span-3 space-y-6">
                    
                    {/* Common Filters for Bookings & Orders */}
                    {(activeTab === 'bookings' || activeTab === 'orders') && (
                        <motion.div variants={fadeVariants} initial="hidden" animate="visible" className="glass-panel p-4 flex flex-col md:flex-row gap-4">
                            {activeTab === 'bookings' && (
                                <div className="relative flex-grow">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Search className="h-5 w-5 text-gray-400" />
                                    </div>
                                    <input
                                        type="text"
                                        placeholder="Search by name, ID, or date..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        className="glass-input pl-10"
                                    />
                                </div>
                            )}
                            
                            <div className="relative w-full md:w-48">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <LayoutGrid className="h-5 w-5 text-gray-400" />
                                </div>
                                <select
                                    value={tableFilter}
                                    onChange={(e) => setTableFilter(e.target.value)}
                                    className="glass-input pl-10 appearance-none bg-transparent"
                                >
                                    <option className="bg-gray-900 text-white" value="">All Tables</option>
                                    {tables.map(t => (
                                        <option className="bg-gray-900 text-white" key={t.id} value={t.table_number}>Table {t.table_number}</option>
                                    ))}
                                </select>
                            </div>
                            
                            <div className="relative w-full md:w-48">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Filter className="h-5 w-5 text-gray-400" />
                                </div>
                                <select
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                    className="glass-input pl-10 appearance-none bg-transparent"
                                >
                                    {activeTab === 'bookings' ? (
                                        <>
                                            <option className="bg-gray-900 text-white" value="">All Statuses</option>
                                            <option className="bg-gray-900 text-white" value="Booked">Booked</option>
                                            <option className="bg-gray-900 text-white" value="Checked-In">Checked-In</option>
                                            <option className="bg-gray-900 text-white" value="Completed">Completed</option>
                                            <option className="bg-gray-900 text-white" value="Cancelled">Cancelled</option>
                                        </>
                                    ) : (
                                        <>
                                            <option className="bg-gray-900 text-white" value="">All Statuses</option>
                                            <option className="bg-gray-900 text-white" value="Pending">Pending</option>
                                            <option className="bg-gray-900 text-white" value="Preparing">Preparing</option>
                                            <option className="bg-gray-900 text-white" value="Served">Served</option>
                                        </>
                                    )}
                                </select>
                            </div>
                        </motion.div>
                    )}

                    {/* Bookings View */}
                    {activeTab === 'bookings' && (
                        <motion.div variants={fadeVariants} initial="hidden" animate="visible" className="glass-panel overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse whitespace-nowrap">
                                    <thead>
                                        <tr className="bg-white/5 border-b border-white/10">
                                            <th className="p-4 font-bold text-gray-300">Booking ID</th>
                                            <th className="p-4 font-bold text-gray-300">Customer</th>
                                            <th className="p-4 font-bold text-gray-300">Date & Time</th>
                                            <th className="p-4 font-bold text-gray-300">Table & Details</th>
                                            <th className="p-4 font-bold text-gray-300">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {bookings.map((booking) => (
                                            <tr key={booking.id} className="hover:bg-white/5 transition-colors">
                                                <td className="p-4 font-bold text-purple-400">{booking.booking_id}</td>
                                                <td className="p-4 text-gray-200">
                                                    <div className="flex items-center">
                                                        <User className="h-4 w-4 mr-2 text-gray-400" />
                                                        {booking.user.username}
                                                    </div>
                                                </td>
                                                <td className="p-4 text-gray-200">
                                                    <div className="text-sm">
                                                        <div className="flex items-center mb-1">
                                                            <Calendar className="h-4 w-4 mr-2 text-gray-400" />
                                                            {booking.booking_date}
                                                        </div>
                                                        <div className="flex items-center text-gray-400">
                                                            <Clock className="h-4 w-4 mr-2 text-gray-500" />
                                                            {booking.time_slot}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="p-4 text-gray-200">
                                                    <div className="font-bold">Table {booking.table.table_number} ({booking.guests} Pax)</div>
                                                    {booking.special_request && (
                                                        <div className="text-xs text-orange-400 mt-1 max-w-[200px] truncate" title={booking.special_request}>
                                                            Req: {booking.special_request}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="p-4">
                                                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                                                        booking.status === 'Booked' ? 'bg-blue-500/20 text-blue-400 border-blue-500/30' : 
                                                        booking.status === 'Checked-In' ? 'bg-green-500/20 text-green-400 border-green-500/30' :
                                                        booking.status === 'Completed' ? 'bg-gray-500/20 text-gray-300 border-gray-500/30' :
                                                        'bg-red-500/20 text-red-400 border-red-500/30'
                                                    }`}>
                                                        {booking.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                        {bookings.length === 0 && (
                                            <tr>
                                                <td colSpan="5" className="p-8 text-center text-gray-400">
                                                    No bookings found matching your criteria.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </motion.div>
                    )}

                    {/* Orders View */}
                    {activeTab === 'orders' && (
                        <motion.div variants={fadeVariants} initial="hidden" animate="visible" className="space-y-4">
                            {orders.length === 0 ? (
                                <div className="glass-panel p-8 text-center text-gray-400">
                                    No orders found matching your criteria.
                                </div>
                            ) : (
                                orders.map(order => (
                                    <div key={order.id} className="glass-panel overflow-hidden">
                                        <div className="bg-white/5 p-4 border-b border-white/10 flex justify-between items-center flex-wrap gap-4">
                                            <div className="flex items-center gap-4">
                                                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase border ${
                                                    order.order_type === 'preorder' ? 'bg-purple-500/20 text-purple-400 border-purple-500/30' : 'bg-orange-500/20 text-orange-400 border-orange-500/30'
                                                }`}>
                                                    {order.order_type}
                                                </span>
                                                <span className="font-bold text-white">Order #{order.id}</span>
                                                <span className="text-gray-400 text-sm">Table: <span className="text-gray-300 font-bold">{order.table_number}</span> | Booking: <span className="text-gray-300">{order.booking_id_str}</span></span>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <span className="font-extrabold text-lg text-teal-400">₹{order.total_amount}</span>
                                                <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                                                    order.status === 'Pending' ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' :
                                                    order.status === 'Preparing' ? 'bg-blue-500/20 text-blue-400 border-blue-500/30' :
                                                    'bg-green-500/20 text-green-400 border-green-500/30'
                                                }`}>
                                                    {order.status}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="p-4">
                                            <table className="w-full text-sm">
                                                <thead>
                                                    <tr className="text-gray-400 border-b border-white/5">
                                                        <th className="text-left pb-2 font-bold">Item</th>
                                                        <th className="text-center pb-2 font-bold">Qty</th>
                                                        <th className="text-right pb-2 font-bold">Subtotal</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-white/5">
                                                    {order.items.map(item => (
                                                        <tr key={item.id} className="text-gray-200">
                                                            <td className="py-2">{item.menu_item.name}</td>
                                                            <td className="py-2 text-center text-purple-400 font-bold">{item.quantity}</td>
                                                            <td className="py-2 text-right">₹{item.subtotal}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                ))
                            )}
                        </motion.div>
                    )}

                    {/* Menu Management View */}
                    {activeTab === 'menu' && (
                        <motion.div variants={fadeVariants} initial="hidden" animate="visible" className="space-y-6">
                            <div className="flex justify-between items-center glass-panel p-4">
                                <h2 className="text-xl font-bold text-white flex items-center">
                                    <Utensils className="mr-2 h-6 w-6 text-purple-400" /> Menu Items
                                </h2>
                                <button 
                                    onClick={() => setIsAddItemModalOpen(true)}
                                    className="btn-gradient px-4 py-2 flex items-center text-sm"
                                >
                                    <Plus className="h-4 w-4 mr-2" /> Add Item
                                </button>
                            </div>
                            
                            <div className="glass-panel overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse whitespace-nowrap">
                                        <thead>
                                            <tr className="bg-white/5 border-b border-white/10">
                                                <th className="p-4 font-bold text-gray-300">Item</th>
                                                <th className="p-4 font-bold text-gray-300">Category</th>
                                                <th className="p-4 font-bold text-gray-300">Price</th>
                                                <th className="p-4 font-bold text-gray-300">Status</th>
                                                <th className="p-4 font-bold text-gray-300">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-white/5">
                                            {menuItems.map(item => (
                                                <tr key={item.id} className="hover:bg-white/5 transition-colors">
                                                    <td className="p-4">
                                                        <div className="font-bold text-white">{item.name}</div>
                                                        <div className="text-xs text-gray-400 truncate max-w-xs">{item.description}</div>
                                                    </td>
                                                    <td className="p-4 text-gray-300">
                                                        <span className="bg-white/10 px-2 py-1 rounded text-xs border border-white/5">{item.category_name}</span>
                                                    </td>
                                                    <td className="p-4 font-bold text-teal-400">₹{item.price}</td>
                                                    <td className="p-4">
                                                        <button 
                                                            onClick={() => handleToggleItemAvailability(item.id)}
                                                            title="Click to toggle availability"
                                                            className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors ${
                                                                item.is_available 
                                                                    ? 'bg-green-500/20 text-green-400 border-green-500/30 hover:bg-red-500/20 hover:text-red-400 hover:border-red-500/30' 
                                                                    : 'bg-red-500/20 text-red-400 border-red-500/30 hover:bg-green-500/20 hover:text-green-400 hover:border-green-500/30'
                                                            }`}
                                                        >
                                                            {item.is_available ? 'Available' : 'Out of Stock'}
                                                        </button>
                                                    </td>
                                                    <td className="p-4">
                                                        <div className="flex gap-2">
                                                            <button 
                                                                onClick={() => openEditModal(item)}
                                                                className="p-2 bg-blue-500/20 text-blue-400 rounded hover:bg-blue-500 hover:text-white transition-colors"
                                                                title="Edit Item"
                                                            >
                                                                <Edit2 className="w-4 h-4" />
                                                            </button>
                                                            <button 
                                                                onClick={() => handleDeleteItem(item.id)}
                                                                className="p-2 bg-red-500/20 text-red-400 rounded hover:bg-red-500 hover:text-white transition-colors"
                                                                title="Delete Item"
                                                            >
                                                                <Trash2 className="w-4 h-4" />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {/* Analytics View */}
                    {activeTab === 'analytics' && (
                        <motion.div variants={fadeVariants} initial="hidden" animate="visible" className="space-y-6">
                            <div className="glass-panel p-6">
                                <h2 className="text-xl font-bold text-white flex items-center mb-6">
                                    <BarChart3 className="mr-2 h-6 w-6 text-purple-400" /> Monthly Analytics
                                </h2>
                                <div className="h-[400px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <ComposedChart data={analyticsData} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="var(--glass-border)" vertical={false} />
                                            <XAxis 
                                                dataKey="date" 
                                                stroke="var(--text-muted)" 
                                                tick={{ fill: 'var(--text-muted)' }}
                                                tickMargin={10}
                                            />
                                            <YAxis 
                                                yAxisId="left" 
                                                stroke="var(--text-muted)" 
                                                tick={{ fill: 'var(--text-muted)' }}
                                                tickFormatter={(value) => `₹${value}`}
                                            />
                                            <YAxis 
                                                yAxisId="right" 
                                                orientation="right" 
                                                stroke="var(--grad-4)" 
                                                tick={{ fill: 'var(--grad-4)' }}
                                            />
                                            <Tooltip 
                                                contentStyle={{ backgroundColor: 'var(--bg-dark)', border: '1px solid var(--glass-border)', borderRadius: '8px' }}
                                                itemStyle={{ color: 'var(--text-light)' }}
                                            />
                                            <Legend wrapperStyle={{ paddingTop: '20px' }}/>
                                            <Bar yAxisId="left" dataKey="revenue" name="Revenue (₹)" fill="url(#colorRevenue)" radius={[4, 4, 0, 0]} barSize={20} />
                                            <Line yAxisId="right" type="monotone" dataKey="bookings" name="Bookings" stroke="var(--grad-4)" strokeWidth={3} dot={{ r: 4, fill: 'var(--bg-dark)', strokeWidth: 2 }} activeDot={{ r: 6 }} />
                                            <defs>
                                                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="var(--grad-1)" stopOpacity={0.8}/>
                                                    <stop offset="95%" stopColor="var(--grad-2)" stopOpacity={0.8}/>
                                                </linearGradient>
                                            </defs>
                                        </ComposedChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </div>

                {/* Sidebar - Tables Summary */}
                <div className="lg:col-span-1">
                    <motion.div variants={fadeVariants} initial="hidden" animate="visible" className="glass-panel p-6 sticky top-24">
                        <div className="flex items-center mb-6 border-b border-white/10 pb-4">
                            <LayoutGrid className="h-6 w-6 text-purple-400 mr-3" />
                            <h2 className="text-xl font-bold text-white">Tables Overview</h2>
                        </div>
                        
                        <div className="space-y-4">
                            <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg border border-white/5">
                                <span className="text-gray-400">Total Tables</span>
                                <span className="font-bold text-white">{tables.length}</span>
                            </div>
                            <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg border border-white/5">
                                <span className="text-gray-400">Active Tables</span>
                                <span className="font-bold text-teal-400">
                                    {tables.filter(t => t.is_active).length}
                                </span>
                            </div>
                        </div>
                        
                        <div className="mt-6 pt-6 border-t border-white/10">
                            <p className="text-sm text-gray-400 mb-4 font-bold">Live Status (Today)</p>
                            <div className="grid grid-cols-4 gap-2">
                                {tables.map(table => {
                                    const activeBooking = todayBookings.find(b => b.table.id === table.id);
                                    
                                    let statusColor = 'bg-white/5 text-gray-500 border border-white/10'; 
                                    let title = `Table ${table.table_number} - Inactive`;
                                    
                                    if (table.is_active) {
                                        if (activeBooking) {
                                            statusColor = activeBooking.status === 'Checked-In' 
                                                ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30 shadow-[0_0_10px_rgba(249,115,22,0.2)]' 
                                                : 'bg-red-500/20 text-red-400 border border-red-500/30 shadow-[0_0_10px_rgba(239,68,68,0.2)]';
                                            title = `Table ${table.table_number} - ${activeBooking.status} by ${activeBooking.user?.username || 'Guest'}`;
                                        } else {
                                            statusColor = 'bg-green-500/20 text-green-400 border border-green-500/30';
                                            title = `Table ${table.table_number} - Free`;
                                        }
                                    }

                                    return (
                                        <div 
                                            key={table.id}
                                            title={title}
                                            onClick={() => handleTableClick(table.id)}
                                            className={`h-10 rounded-md flex items-center justify-center text-xs font-bold cursor-pointer transition-all hover:scale-105 ${statusColor}`}
                                        >
                                            T{table.table_number}
                                        </div>
                                    );
                                })}
                            </div>
                            <div className="mt-6 text-xs text-gray-400 flex flex-col gap-2 bg-white/5 p-3 rounded-lg border border-white/5">
                                <div className="flex items-center"><span className="w-3 h-3 bg-green-500/40 border border-green-500/50 rounded-full mr-2"></span> Free</div>
                                <div className="flex items-center"><span className="w-3 h-3 bg-red-500/40 border border-red-500/50 rounded-full mr-2"></span> Booked</div>
                                <div className="flex items-center"><span className="w-3 h-3 bg-orange-500/40 border border-orange-500/50 rounded-full mr-2"></span> Checked-In</div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Add Item Modal */}
            <AnimatePresence>
                {isAddItemModalOpen && (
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
                            <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-5 flex justify-between items-center text-white">
                                <h2 className="text-xl font-bold flex items-center"><Plus className="mr-2" /> Add Menu Item</h2>
                                <button onClick={() => setIsAddItemModalOpen(false)} className="text-white/70 hover:text-white transition-colors p-1 rounded-full hover:bg-white/10">
                                    <X className="h-5 w-5" />
                                </button>
                            </div>
                            <form onSubmit={handleAddItemSubmit} className="p-6 space-y-5">
                                <div className="floating-label-group">
                                    <input 
                                        type="text" 
                                        required
                                        className="glass-input pl-4"
                                        placeholder=" "
                                        value={newItemForm.name}
                                        onChange={e => setNewItemForm({...newItemForm, name: e.target.value})}
                                    />
                                    <label className="floating-label pl-4">Food Name *</label>
                                </div>
                                <div className="floating-label-group">
                                    <input 
                                        type="number" 
                                        step="0.01"
                                        required
                                        className="glass-input pl-4"
                                        placeholder=" "
                                        value={newItemForm.price}
                                        onChange={e => setNewItemForm({...newItemForm, price: e.target.value})}
                                    />
                                    <label className="floating-label pl-4">Price (₹) *</label>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-1 ml-1">Category *</label>
                                    <select 
                                        required
                                        className="glass-input appearance-none bg-transparent"
                                        value={newItemForm.category}
                                        onChange={e => setNewItemForm({...newItemForm, category: e.target.value})}
                                    >
                                        <option className="bg-gray-900 text-white" value="">Select a category</option>
                                        {menuCategories.map(c => (
                                            <option className="bg-gray-900 text-white" key={c.id} value={c.id}>{c.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="floating-label-group">
                                    <textarea 
                                        className="glass-input pl-4 pt-3 resize-none"
                                        rows="3"
                                        placeholder=" "
                                        value={newItemForm.description}
                                        onChange={e => setNewItemForm({...newItemForm, description: e.target.value})}
                                    ></textarea>
                                    <label className="floating-label pl-4 top-4 -translate-y-0 text-gray-400 bg-transparent">Description (Optional)</label>
                                </div>
                                <div className="flex items-center">
                                    <input 
                                        type="checkbox" 
                                        id="newItemVeg" 
                                        className="w-4 h-4 mr-2 rounded border-gray-400 bg-black/20 focus:ring-purple-500" 
                                        checked={newItemForm.is_veg} 
                                        onChange={e => setNewItemForm({...newItemForm, is_veg: e.target.checked})} 
                                    />
                                    <label htmlFor="newItemVeg" className="text-gray-300 font-bold flex items-center">
                                        <span className="w-3 h-3 bg-green-500 mr-2 border border-green-700"></span> Vegetarian
                                    </label>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-2 ml-1">Image (Optional)</label>
                                    <ImageDropZone
                                        file={newItemImageFile}
                                        preview={newItemImagePreview}
                                        onFileChange={(f) => {
                                            setNewItemImageFile(f);
                                            setNewItemImagePreview(URL.createObjectURL(f));
                                        }}
                                        onClear={() => {
                                            setNewItemImageFile(null);
                                            setNewItemImagePreview('');
                                        }}
                                    />
                                </div>
                                <div className="pt-4 flex justify-end gap-3">
                                    <button type="button" onClick={() => setIsAddItemModalOpen(false)} className="px-5 py-2 text-gray-300 hover:text-white rounded-lg hover:bg-white/10 transition-colors">Cancel</button>
                                    <button type="submit" className="btn-gradient px-6 py-2">Save Item</button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}

                {/* Edit Item Modal */}
                {isEditItemModalOpen && (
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
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-2xl font-bold text-white flex items-center"><Edit2 className="mr-2" /> Edit Menu Item</h2>
                                <button onClick={() => setIsEditItemModalOpen(false)} className="text-gray-400 hover:text-white transition-colors">
                                    <X className="h-6 w-6" />
                                </button>
                            </div>
                            
                            <form onSubmit={handleEditItemSubmit} className="space-y-4">
                                <div className="floating-label-group">
                                    <input 
                                        type="text" 
                                        required 
                                        className="glass-input pl-4"
                                        placeholder=" "
                                        value={editItemForm.name}
                                        onChange={e => setEditItemForm({...editItemForm, name: e.target.value})}
                                    />
                                    <label className="floating-label pl-4 text-gray-400 bg-transparent">Item Name</label>
                                </div>
                                <div className="floating-label-group">
                                    <input 
                                        type="number" 
                                        step="0.01"
                                        required 
                                        className="glass-input pl-4"
                                        placeholder=" "
                                        value={editItemForm.price}
                                        onChange={e => setEditItemForm({...editItemForm, price: e.target.value})}
                                    />
                                    <label className="floating-label pl-4 text-gray-400 bg-transparent">Price (₹)</label>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-2 ml-1">Image (Optional)</label>
                                    <ImageDropZone
                                        file={editItemImageFile}
                                        preview={editItemImagePreview}
                                        onFileChange={(f) => {
                                            setEditItemImageFile(f);
                                            setEditItemImagePreview(URL.createObjectURL(f));
                                        }}
                                        onClear={() => {
                                            setEditItemImageFile(null);
                                            setEditItemImagePreview('');
                                        }}
                                    />
                                </div>
                                <div className="relative">
                                    <select 
                                        required
                                        className="glass-input appearance-none bg-transparent"
                                        value={editItemForm.category}
                                        onChange={e => setEditItemForm({...editItemForm, category: e.target.value})}
                                    >
                                        <option className="bg-gray-900 text-white" value="">Select a category</option>
                                        {menuCategories.map(c => (
                                            <option className="bg-gray-900 text-white" key={c.id} value={c.id}>{c.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="floating-label-group">
                                    <textarea 
                                        className="glass-input pl-4 pt-3 resize-none"
                                        rows="3"
                                        placeholder=" "
                                        value={editItemForm.description}
                                        onChange={e => setEditItemForm({...editItemForm, description: e.target.value})}
                                    ></textarea>
                                    <label className="floating-label pl-4 top-4 -translate-y-0 text-gray-400 bg-transparent">Description (Optional)</label>
                                </div>
                                <div className="flex items-center">
                                    <input 
                                        type="checkbox" 
                                        id="editItemVeg" 
                                        className="w-4 h-4 mr-2 rounded border-gray-400 bg-black/20 focus:ring-purple-500" 
                                        checked={editItemForm.is_veg} 
                                        onChange={e => setEditItemForm({...editItemForm, is_veg: e.target.checked})} 
                                    />
                                    <label htmlFor="editItemVeg" className="text-gray-300 font-bold flex items-center">
                                        <span className="w-3 h-3 bg-green-500 mr-2 border border-green-700"></span> Vegetarian
                                    </label>
                                </div>
                                <div className="pt-4 flex justify-end gap-3">
                                    <button type="button" onClick={() => setIsEditItemModalOpen(false)} className="px-5 py-2 text-gray-300 hover:text-white rounded-lg hover:bg-white/10 transition-colors">Cancel</button>
                                    <button type="submit" className="btn-gradient px-6 py-2">Update Item</button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}                {tableHistoryModal.isOpen && tableHistoryModal.data && (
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
                            className="glass-panel max-w-lg w-full overflow-hidden border border-white/20 max-h-[90vh] flex flex-col"
                        >
                            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-5 flex justify-between items-center text-white">
                                <div>
                                    <h2 className="text-xl font-bold flex items-center"><LayoutGrid className="mr-2" /> Table {tableHistoryModal.data.table_number}</h2>
                                    <p className="text-sm text-blue-200">Capacity: {tableHistoryModal.data.capacity} Guests</p>
                                </div>
                                <button onClick={() => setTableHistoryModal({isOpen: false, data: null})} className="text-white/70 hover:text-white transition-colors p-1 rounded-full hover:bg-white/10">
                                    <X className="h-5 w-5" />
                                </button>
                            </div>
                            
                            <div className="p-6 overflow-y-auto space-y-6">
                                {tableHistoryModal.data.active_booking ? (
                                    <>
                                        <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                                            <h3 className="font-bold text-lg text-white mb-3">Current Booking</h3>
                                            <div className="grid grid-cols-2 gap-3 text-sm">
                                                <div><span className="text-gray-400">ID:</span> <span className="font-bold text-purple-400">{tableHistoryModal.data.active_booking.booking_id}</span></div>
                                                <div><span className="text-gray-400">Status:</span> <span className="text-white">{tableHistoryModal.data.active_booking.status}</span></div>
                                                <div><span className="text-gray-400">Guest:</span> <span className="text-white">{tableHistoryModal.data.active_booking.user.username}</span></div>
                                                <div><span className="text-gray-400">Time:</span> <span className="text-white">{tableHistoryModal.data.active_booking.time_slot}</span></div>
                                                <div className="col-span-2"><span className="text-gray-400">Requests:</span> <span className="text-white">{tableHistoryModal.data.active_booking.special_request || 'None'}</span></div>
                                            </div>
                                        </div>

                                        {tableHistoryModal.data.waiter_calls.length > 0 && (
                                            <div className="bg-orange-500/10 border border-orange-500/30 rounded-xl p-4">
                                                <h3 className="font-bold text-orange-400 flex items-center mb-3">
                                                    <span className="w-2 h-2 rounded-full bg-orange-500 animate-ping mr-2"></span> Active Waiter Calls
                                                </h3>
                                                {tableHistoryModal.data.waiter_calls.map(call => (
                                                    <div key={call.id} className="flex justify-between items-center bg-black/20 p-3 rounded-lg mb-2">
                                                        <span className="text-gray-300 text-sm">Time: {new Date(call.created_at).toLocaleTimeString()}</span>
                                                        <button 
                                                            onClick={() => handleResolveCall(call.id, tableHistoryModal.data.active_booking.table.id)}
                                                            className="bg-green-500/20 text-green-400 hover:bg-green-500/30 border border-green-500/30 px-3 py-1 rounded text-xs font-bold transition-colors"
                                                        >
                                                            Resolve
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        <div>
                                            <h3 className="font-bold text-lg text-white mb-3">Recent Orders</h3>
                                            {tableHistoryModal.data.orders.length > 0 ? (
                                                <div className="space-y-3">
                                                    {tableHistoryModal.data.orders.map(order => (
                                                        <div key={order.id} className="bg-white/5 border border-white/10 p-3 rounded-lg flex justify-between items-center">
                                                            <div>
                                                                <span className="font-bold text-sm text-gray-200 uppercase">{order.order_type}</span>
                                                                <span className="ml-2 text-xs text-gray-400">{order.status}</span>
                                                            </div>
                                                            <span className="font-bold text-teal-400">₹{order.total_amount}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <p className="text-gray-400 text-sm">No orders yet.</p>
                                            )}
                                        </div>
                                    </>
                                ) : (
                                    <div className="text-center py-8">
                                        <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
                                            <CheckCircle className="h-8 w-8 text-green-400" />
                                        </div>
                                        <p className="text-xl font-bold text-white mb-2">Table is Free</p>
                                        <p className="text-gray-400">There are no active bookings for this table right now.</p>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default AdminDashboard;
