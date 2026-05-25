import React, { useState, useEffect, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Trash2, X, Star } from 'lucide-react';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

const Menu = () => {
    const { user } = useContext(AuthContext);
    const [items, setItems] = useState([]);
    const [categories, setCategories] = useState([]);
    const [activeCategory, setActiveCategory] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [adminMode, setAdminMode] = useState(false);
    const [loading, setLoading] = useState(true);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [itemToDelete, setItemToDelete] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    useEffect(() => {
        fetchMenuData();
    }, []);

    const fetchMenuData = async () => {
        try {
            const [catsRes, itemsRes] = await Promise.all([
                api.get('menu/categories/'),
                api.get('menu/items/')
            ]);
            setCategories([{ id: 'All', name: 'All' }, ...catsRes.data]);
            setItems(itemsRes.data);
        } catch (err) {
            console.error("Failed to load menu", err);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteClick = (item) => {
        setItemToDelete(item);
        setShowDeleteModal(true);
    };

    const confirmDelete = async () => {
        if (!itemToDelete) return;
        setDeletingId(itemToDelete.id);
        setShowDeleteModal(false);
        
        try {
            await api.delete(`menu/items/${itemToDelete.id}/`);
            // Wait for exit animation
            setTimeout(() => {
                setItems(items.filter(i => i.id !== itemToDelete.id));
                setDeletingId(null);
                setItemToDelete(null);
                // Simple toast using native alert or custom
                alert(`Item deleted successfully ✓`);
            }, 500);
        } catch (err) {
            console.error("Failed to delete", err);
            setDeletingId(null);
            alert("Failed to delete item.");
        }
    };

    const filteredItems = items.filter(item => {
        const matchesCat = activeCategory === 'All' || item.category === activeCategory || item.category_name === activeCategory || categories.find(c => c.id === activeCategory)?.name === item.category_name;
        const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                              (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase()));
        return matchesCat && matchesSearch;
    });

    const getCategoryColor = (catName) => {
        const name = catName?.toLowerCase() || '';
        if (name.includes('starter') || name.includes('appetizer')) return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
        if (name.includes('main') || name.includes('course') || name.includes('curry')) return 'bg-green-500/20 text-green-400 border-green-500/30';
        if (name.includes('beverage') || name.includes('drink')) return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
        return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
    };

    const getCategoryCount = (catId) => {
        if (catId === 'All') return items.length;
        const catName = categories.find(c => c.id === catId)?.name;
        return items.filter(i => i.category === catId || i.category_name === catName).length;
    };

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center text-white">Loading Menu...</div>;
    }

    return (
        <div className="relative min-h-screen pb-20 font-['Poppins']">            <div className="container mx-auto px-4 pt-10">
                {/* Header & Admin Toggle */}
                <div className="flex justify-between items-end mb-8 relative">
                    <div className="text-center w-full">
                        <motion.h1 
                            initial={{ y: -20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            className="text-5xl md:text-6xl font-extrabold mb-4 font-['Playfair_Display'] text-gradient"
                        >
                            Our Menu
                        </motion.h1>
                        <motion.p 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.2 }}
                            className="text-gray-300 max-w-xl mx-auto text-lg"
                        >
                            Discover our exquisite selection of carefully crafted dishes.
                        </motion.p>
                    </div>

                    {user?.is_staff && (
                        <div className="absolute top-0 right-0">
                            <button
                                onClick={() => setAdminMode(!adminMode)}
                                className={`flex items-center px-4 py-2 rounded-full backdrop-blur-md border transition-all duration-300 ${
                                    adminMode 
                                        ? 'bg-red-500/20 border-red-500/50 text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.3)]' 
                                        : 'bg-white/10 border-white/20 text-gray-300 hover:bg-white/20'
                                }`}
                            >
                                <span className="font-semibold text-sm">Admin Mode: {adminMode ? 'ON' : 'OFF'}</span>
                            </button>
                        </div>
                    )}
                </div>

                {/* Search Bar */}
                <motion.div 
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="max-w-xl mx-auto mb-10 relative"
                >
                    <div className="relative group">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <Search className="h-5 w-5 text-gray-400 group-focus-within:text-purple-400 transition-colors" />
                        </div>
                        <input
                            type="text"
                            placeholder="Search dishes or ingredients..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-white/10 border border-white/20 text-white placeholder-gray-400 rounded-2xl py-4 pl-12 pr-12 focus:outline-none focus:border-purple-500 focus:bg-white/15 backdrop-blur-md transition-all shadow-[0_8px_32px_rgba(0,0,0,0.25)]"
                        />
                        {searchQuery && (
                            <button 
                                onClick={() => setSearchQuery('')}
                                className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-white"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        )}
                    </div>
                </motion.div>

                {/* Category Tabs */}
                <motion.div 
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="flex overflow-x-auto hide-scrollbar gap-3 mb-12 pb-2 justify-start md:justify-center"
                >
                    {categories.map((cat) => {
                        const isActive = activeCategory === cat.id;
                        return (
                            <button
                                key={cat.id}
                                onClick={() => setActiveCategory(cat.id)}
                                className={`relative px-6 py-3 rounded-2xl whitespace-nowrap font-medium transition-all duration-300 backdrop-blur-md border ${
                                    isActive 
                                        ? 'bg-white/15 border-white/30 text-white shadow-[0_0_20px_rgba(255,255,255,0.1)]' 
                                        : 'bg-black/30 border-white/10 text-gray-400 hover:bg-white/10 hover:text-white'
                                }`}
                            >
                                {cat.name.toUpperCase()} <span className="ml-2 text-xs opacity-70">({getCategoryCount(cat.id)})</span>
                                {isActive && (
                                    <motion.div 
                                        layoutId="activeTab"
                                        className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-2xl -z-10"
                                        initial={false}
                                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                    />
                                )}
                            </button>
                        );
                    })}
                </motion.div>

                {/* Menu Items Grid */}
                {filteredItems.length === 0 ? (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-center py-20"
                    >
                        <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-10 max-w-md mx-auto inline-block">
                            <Search className="h-12 w-12 text-gray-500 mx-auto mb-4" />
                            <h3 className="text-xl font-semibold text-white mb-2">No items found</h3>
                            <p className="text-gray-400">Try adjusting your search or category filter.</p>
                        </div>
                    </motion.div>
                ) : (
                    <motion.div 
                        layout
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                    >
                        <AnimatePresence>
                            {filteredItems.map((item, index) => {
                                const isDeleting = deletingId === item.id;
                                return (
                                    <motion.div
                                        layout
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.3 } }}
                                        transition={{ duration: 0.4, delay: index * 0.05 }}
                                        key={item.id}
                                        className={`group relative bg-white/5 backdrop-blur-xl border border-white/15 rounded-3xl overflow-hidden hover:bg-white/10 transition-all duration-300 shadow-[0_8px_32px_rgba(0,0,0,0.25)] hover:-translate-y-2 hover:shadow-[0_15px_40px_rgba(139,92,246,0.15)] hover:border-purple-500/30 ${isDeleting ? 'opacity-50 blur-sm pointer-events-none' : ''}`}
                                    >
                                        {/* Admin Delete Button */}
                                        {adminMode && (
                                            <button 
                                                onClick={() => handleDeleteClick(item)}
                                                className="absolute top-4 right-4 z-20 bg-red-500/80 hover:bg-red-500 text-white p-2 rounded-full shadow-lg transition-transform hover:scale-110"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        )}

                                        {/* Food Image */}
                                        <div className="h-48 w-full overflow-hidden relative">
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent z-10"></div>
                                            <img 
                                                src={item.image || `https://source.unsplash.com/400x300/?food,${encodeURIComponent(item.name)}`} 
                                                alt={item.name}
                                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                                onError={(e) => {
                                                    e.target.src = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=400";
                                                }}
                                            />
                                            {/* Category Badge */}
                                            <div className="absolute top-4 left-4 z-20 flex flex-col gap-2">
                                                <span className={`px-3 py-1 text-xs font-bold rounded-full border backdrop-blur-md ${getCategoryColor(item.category_name)}`}>
                                                    {item.category_name}
                                                </span>
                                            </div>
                                            {/* Veg/Non-Veg Indicator */}
                                            <div className="absolute top-4 right-4 z-20 bg-white p-1 rounded shadow-lg">
                                                {item.is_veg ? (
                                                    <div className="flex items-center justify-center w-4 h-4 border-2 border-green-600" title="Vegetarian">
                                                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center justify-center w-4 h-4 border-2 border-red-600" title="Non-Vegetarian">
                                                        <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <div className="p-6 bg-black/40 backdrop-blur-md rounded-b-3xl">
                                            <div className="flex justify-between items-start mb-2">
                                                <h3 className="text-xl font-bold font-['Playfair_Display'] text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-300 group-hover:from-purple-400 group-hover:to-pink-400 transition-colors">
                                                    {item.name}
                                                </h3>
                                            </div>
                                            
                                            <p className="text-gray-400 text-sm mb-4 line-clamp-2 h-10">
                                                {item.description || "A delicious culinary masterpiece."}
                                            </p>

                                            <div className="flex justify-between items-center mt-auto">
                                                <div className="flex flex-col">
                                                    <div className="flex items-center text-yellow-500 mb-1">
                                                        <Star className="h-3 w-3 fill-current" />
                                                        <Star className="h-3 w-3 fill-current" />
                                                        <Star className="h-3 w-3 fill-current" />
                                                        <Star className="h-3 w-3 fill-current" />
                                                        <Star className="h-3 w-3 fill-current opacity-50" />
                                                        <span className="text-xs text-gray-400 ml-1 ml-1">(4.8)</span>
                                                    </div>
                                                    <span className="text-2xl font-bold text-white">₹{parseFloat(item.price).toFixed(2)}</span>
                                                </div>
                                                <button className="btn-gradient px-4 py-2 rounded-xl text-sm shadow-lg hover:shadow-purple-500/25 transition-all hover:scale-105 active:scale-95">
                                                    Add to Cart
                                                </button>
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                    </motion.div>
                )}
            </div>

            {/* Delete Confirmation Modal */}
            <AnimatePresence>
                {showDeleteModal && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
                    >
                        <motion.div 
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            className="bg-white/10 backdrop-blur-xl border border-white/20 p-8 rounded-3xl max-w-md w-full shadow-2xl text-center"
                        >
                            <div className="w-16 h-16 bg-red-500/20 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6 border border-red-500/30">
                                <Trash2 className="h-8 w-8" />
                            </div>
                            <h2 className="text-2xl font-bold text-white mb-2">Delete Item?</h2>
                            <p className="text-gray-300 mb-8">
                                Are you sure you want to delete <span className="font-bold text-red-400">{itemToDelete?.name}</span>? This action cannot be undone.
                            </p>
                            <div className="flex gap-4">
                                <button 
                                    onClick={() => setShowDeleteModal(false)}
                                    className="flex-1 py-3 px-4 rounded-xl bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-colors font-medium"
                                >
                                    Cancel
                                </button>
                                <button 
                                    onClick={confirmDelete}
                                    className="flex-1 py-3 px-4 rounded-xl bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-500/30 transition-colors font-medium"
                                >
                                    Yes, Delete
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

        </div>
    );
};

export default Menu;
