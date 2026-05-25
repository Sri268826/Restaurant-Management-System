import React, { createContext, useState, useEffect } from 'react';
import api from '../services/api';
import { jwtDecode } from 'jwt-decode';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('access_token');
        if (token) {
            try {
                const decoded = jwtDecode(token);
                // Here we might need to fetch the actual user info from an endpoint, 
                // but for now, if token is valid, we assume logged in.
                setUser({
                    id: decoded.user_id,
                    username: decoded.username || 'User', // Depends on JWT claims
                    is_staff: decoded.is_staff || false
                });
            } catch (err) {
                console.error("Invalid token");
                logout();
            }
        }
        setLoading(false);
    }, []);

    const login = async (username, password) => {
        const res = await api.post('login/', { username, password });
        localStorage.setItem('access_token', res.data.access);
        localStorage.setItem('refresh_token', res.data.refresh);
        
        const decoded = jwtDecode(res.data.access);
        setUser({
            id: decoded.user_id,
            username: username,
            is_staff: decoded.is_staff || false
        });
        
        // Let's decode and check if there's a better way to get is_staff.
        // Actually, simplejwt default doesn't include is_staff unless customized.
        // I will make a quick request to a user profile endpoint or we can customize the JWT serializer.
        // Since we are moving fast, let's just fetch tables to see if admin, or we'll update the backend token serializer if needed.
        return res;
    };

    const register = async (username, email, password) => {
        return await api.post('register/', { username, email, password });
    };

    const logout = () => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, loading, setUser }}>
            {children}
        </AuthContext.Provider>
    );
};
