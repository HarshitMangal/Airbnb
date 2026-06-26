import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Explore from './pages/Explore';
import Details from './pages/Details';
import CreateListing from './pages/CreateListing';
import EditListing from './pages/EditListing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Wishlist from './pages/Wishlist';
import Bookings from './pages/Bookings';
import Profile from './pages/Profile';
import Inbox from './pages/Inbox';
import Footer from './components/Footer';

export default function App() {
    return (
        <div className="d-flex flex-column min-vh-100">
            <Navbar />
            <main className="container flex-grow-1 py-4">
                <Routes>
                    <Route path="/" element={<Explore />} />
                    <Route path="/listings/new" element={<CreateListing />} />
                    <Route path="/listings/:id" element={<Details />} />
                    <Route path="/listings/:id/edit" element={<EditListing />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/signup" element={<Signup />} />
                    <Route path="/wishlist" element={<Wishlist />} />
                    <Route path="/bookings" element={<Bookings />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/inbox" element={<Inbox />} />
                </Routes>
            </main>
            <Footer />
        </div>
    );
}
