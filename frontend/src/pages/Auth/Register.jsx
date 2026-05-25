import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { Lock, User, Mail } from 'lucide-react';
import { motion } from 'framer-motion';

const Register = () => {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    
    const { register, login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        
        try {
            await register(username, email, password);
            await login(username, password);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.detail || err.response?.data?.username?.[0] || 'Registration failed');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="max-w-md mx-auto mt-16 glass-panel overflow-hidden"
        >
            <div className="p-10 relative">
                {/* Decorative glow behind the form */}
                <div className="absolute top-0 right-1/2 translate-x-1/2 w-3/4 h-24 bg-teal-500/20 blur-3xl rounded-full"></div>
                
                <div className="text-center mb-10 relative z-10">
                    <h2 className="text-4xl font-extrabold text-white mb-2 tracking-tight">Create Account</h2>
                    <p className="text-gray-400">Join Luxe Dine to start booking tables</p>
                </div>
                
                {error && (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-red-500/10 text-red-400 p-4 rounded-xl text-sm mb-6 border border-red-500/20 text-center"
                    >
                        {error}
                    </motion.div>
                )}
                
                <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
                    <div className="floating-label-group">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 z-10" />
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="glass-input pl-10"
                            placeholder=" "
                            required
                        />
                        <label className="floating-label pl-10">Username</label>
                    </div>
                    
                    <div className="floating-label-group">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 z-10" />
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="glass-input pl-10"
                            placeholder=" "
                            required
                        />
                        <label className="floating-label pl-10">Email Address</label>
                    </div>
                    
                    <div className="floating-label-group">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 z-10" />
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="glass-input pl-10"
                            placeholder=" "
                            required
                            minLength="6"
                        />
                        <label className="floating-label pl-10">Password</label>
                    </div>
                    
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full btn-gradient py-4 rounded-xl flex justify-center items-center mt-8 text-lg"
                    >
                        {isLoading ? 'Creating...' : 'Create Account'}
                    </button>
                </form>
                
                <div className="mt-8 text-center text-sm text-gray-400 relative z-10">
                    Already have an account?{' '}
                    <Link to="/login" className="text-gradient-teal font-bold hover:brightness-125 transition-all">
                        Sign in
                    </Link>
                </div>
            </div>
        </motion.div>
    );
};

export default Register;
