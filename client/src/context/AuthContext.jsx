import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

// Configure axios globally to send cookies with requests
axios.defaults.withCredentials = true;
axios.defaults.baseURL = import.meta.env.VITE_API_URL || '';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [localeInfo, setLocaleInfo] = useState({
        country: 'IN',
        currency: 'INR',
        symbol: '₹',
        conversionRate: 1.0
    });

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
        
        const urlParams = new URLSearchParams(window.location.search);
        const testCountry = urlParams.get('country');

        if (testCountry) {
            if (testCountry.toUpperCase() === 'IN') {
                setLocaleInfo({
                    country: 'IN',
                    currency: 'INR',
                    symbol: '₹',
                    conversionRate: 1.0
                });
            } else {
                setLocaleInfo({
                    country: testCountry.toUpperCase(),
                    currency: 'USD',
                    symbol: '$',
                    conversionRate: 1 / 85
                });
            }
            return;
        }

        const detectLocation = async () => {
            try {
                const response = await fetch('https://ipapi.co/json/');
                const data = await response.json();
                if (data && data.country_code) {
                    const country = data.country_code.toUpperCase();
                    if (country === 'IN') {
                        setLocaleInfo({
                            country: 'IN',
                            currency: 'INR',
                            symbol: '₹',
                            conversionRate: 1.0
                        });
                    } else {
                        setLocaleInfo({
                            country: country,
                            currency: 'USD',
                            symbol: '$',
                            conversionRate: 1 / 85
                        });
                    }
                }
            } catch (error) {
                console.error("Error detecting geolocation in Airbnb:", error);
            }
        };
        detectLocation();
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

    const formatPrice = (price) => {
        if (!price && price !== 0) return '';
        const converted = price * localeInfo.conversionRate;
        return new Intl.NumberFormat(localeInfo.country === 'IN' ? 'en-IN' : 'en-US', {
            style: 'currency',
            currency: localeInfo.currency,
            maximumFractionDigits: localeInfo.country === 'IN' ? 0 : 2
        }).format(converted);
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, signup, logout, toggleWishlist, checkUser, localeInfo, setLocaleInfo, formatPrice }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
