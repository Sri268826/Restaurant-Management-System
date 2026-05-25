import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Users, Clock } from 'lucide-react';
import { motion } from 'framer-motion';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.2 }
  }
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 100 } }
};

const Home = () => {
    return (
        <motion.div 
            className="flex flex-col items-center justify-center py-16 text-center"
            initial="hidden"
            animate="visible"
            variants={containerVariants}
        >
            <motion.h1 
                variants={itemVariants}
                className="text-6xl md:text-7xl font-extrabold mb-6 tracking-tight text-gradient py-2"
            >
                Experience Fine Dining
            </motion.h1>
            
            <motion.p 
                variants={itemVariants}
                className="text-xl text-gray-300 max-w-2xl mb-12 leading-relaxed"
            >
                Book your table at Luxe Dine today. We offer an exquisite culinary experience with perfect ambiance. Reserve your spot to ensure an unforgettable evening.
            </motion.p>
            
            <motion.div variants={itemVariants} className="flex gap-6 mb-20">
                <Link to="/book-table" className="btn-gradient px-8 py-4 text-lg">
                    Book a Table Now
                </Link>
                <Link to="/login" className="btn-glass px-8 py-4 text-lg">
                    Sign In
                </Link>
            </motion.div>
            
            <motion.div 
                variants={containerVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.3 }}
                className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-5xl"
            >
                <motion.div variants={itemVariants} className="glass-panel p-6 sm:p-8 flex flex-row items-center sm:items-start text-left gap-5 sm:gap-6">
                    <div className="bg-purple-500/20 p-4 sm:p-5 rounded-full text-purple-400 border border-purple-500/30 shrink-0">
                        <Calendar className="h-8 w-8 sm:h-10 sm:w-10" />
                    </div>
                    <div className="ml-4">
                        <h3 className="text-xl sm:text-2xl font-bold mb-2 text-white">Easy Scheduling</h3>
                        <p className="text-sm sm:text-base text-gray-400">Pick the exact date that works for you up to 30 days in advance.</p>
                    </div>
                </motion.div>
                
                <motion.div variants={itemVariants} className="glass-panel p-6 sm:p-8 flex flex-row items-center sm:items-start text-left gap-5 sm:gap-6">
                    <div className="bg-blue-500/20 p-4 sm:p-5 rounded-full text-blue-400 border border-blue-500/30 shrink-0">
                        <Clock className="h-8 w-8 sm:h-10 sm:w-10" />
                    </div>
                    <div className="ml-4">
                        <h3 className="text-xl sm:text-2xl font-bold mb-2 text-white">Flexible Slots</h3>
                        <p className="text-sm sm:text-base text-gray-400">Choose from 6 convenient 2-hour time slots throughout the day.</p>
                    </div>
                </motion.div>
                
                <motion.div variants={itemVariants} className="glass-panel p-6 sm:p-8 flex flex-row items-center sm:items-start text-left gap-5 sm:gap-6">
                    <div className="bg-pink-500/20 p-4 sm:p-5 rounded-full text-pink-400 border border-pink-500/30 shrink-0">
                        <Users className="h-8 w-8 sm:h-10 sm:w-10" />
                    </div>
                    <div className="ml-4">
                        <h3 className="text-xl sm:text-2xl font-bold mb-2 text-white">Group Dining</h3>
                        <p className="text-sm sm:text-base text-gray-400">Tables comfortably seat up to 4 guests for an intimate experience.</p>
                    </div>
                </motion.div>
            </motion.div>
        </motion.div>
    );
};

export default Home;
