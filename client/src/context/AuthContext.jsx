import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

// Configure axios globally to send cookies with requests
axios.defaults.withCredentials = true;
// axios.defaults.baseURL = 'http://localhost:7560'; // using Vite dev proxy instead

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const checkUser = async () => {
        try {
            const res = await axios.get('/current-user');
            if (res.data.success && res.data.user) {
                setUser(res.data.user);
            } else {
                setUser(null);
            }
        } catch (err) {
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        checkUser();
    }, []);

    const login = async (username, password) => {
        try {
            const res = await axios.post('/login', { username, password });
            if (res.data.success) {
                setUser(res.data.user);
                return { success: true };
            }
        } catch (err) {
            return {
                success: false,
                error: err.response?.data?.error || 'Login failed'
            };
        }
    };

    const signup = async (username, email, password) => {
        try {
            const res = await axios.post('/signup', { username, email, password });
            if (res.data.success) {
                setUser(res.data.user);
                return { success: true };
            }
        } catch (err) {
            return {
                success: false,
                error: err.response?.data?.error || 'Signup failed'
            };
        }
    };

    const logout = async () => {
        try {
            await axios.post('/logout');
            setUser(null);
            return { success: true };
        } catch (err) {
            return { success: false, error: 'Logout failed' };
        }
    };

    const toggleWishlist = async (listingId) => {
        try {
            const res = await axios.post(`/listings/${listingId}/wishlist`);
            if (res.data.success) {
                setUser(prev => prev ? { ...prev, wishlist: res.data.wishlist } : null);
                return { success: true, wishlisted: res.data.wishlisted };
            }
        } catch (err) {
            return { success: false, error: 'Wishlist toggle failed' };
        }
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, signup, logout, toggleWishlist, checkUser }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
