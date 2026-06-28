import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Bookings() {
    const { formatPrice } = useAuth();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchBookings = async () => {
        try {
            const res = await axios.get('/bookings');
            if (res.data.success) {
                setBookings(res.data.bookings);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
                <div className="spinner-border text-danger" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="container mt-4">
            <h2 className="fw-bold mb-4">
                <i className="fa-solid fa-receipt text-danger me-2"></i>My Bookings
            </h2>
            
            {bookings && bookings.length > 0 ? (
                <div className="row">
                    {bookings.map(booking => {
                        const { listing } = booking;
                        if (!listing) return null;
                        return (
                            <div className="col-md-6 mb-4" key={booking._id}>
                                <div className="card shadow-sm border rounded-4 overflow-hidden h-100">
                                    <div className="row g-0 h-100">
                                        <div className="col-md-5">
                                            <img 
                                                src={listing.image && listing.image.url ? listing.image.url : ''} 
                                                className="img-fluid rounded-start h-100" 
                                                alt="listing_image" 
                                                style={{ objectFit: 'cover', minHeight: '12rem' }}
                                            />
                                        </div>
                                        <div className="col-md-7">
                                            <div className="card-body p-3 d-flex flex-column justify-content-between h-100">
                                                <div>
                                                    <h5 className="card-title fw-bold text-truncate">{listing.title}</h5>
                                                    <p className="card-text text-muted mb-2">
                                                        <i className="fa-solid fa-location-dot"></i> {listing.location}, {listing.country}
                                                    </p>
                                                    <hr className="my-2" />
                                                    <p className="card-text small mb-1">
                                                        <b>Check-in:</b> {new Date(booking.startDate).toLocaleDateString("en-IN", { day: 'numeric', month: 'short', year: 'numeric' })}
                                                    </p>
                                                    <p className="card-text small mb-1">
                                                        <b>Check-out:</b> {new Date(booking.endDate).toLocaleDateString("en-IN", { day: 'numeric', month: 'short', year: 'numeric' })}
                                                    </p>
                                                    <p className="card-text small mb-1">
                                                        <b>Guests:</b> {booking.guests} guest(s)
                                                    </p>
                                                </div>
                                                <div className="mt-3 d-flex justify-content-between align-items-center">
                                                    <span className="fw-bold text-danger fs-5">
                                                        {formatPrice(booking.totalPrice)}
                                                    </span>
                                                    <Link to={`/listings/${listing._id}`} className="btn btn-sm btn-outline-dark rounded-3 px-3">
                                                        Details
                                                    </Link>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="text-center py-5 border rounded-4 bg-light">
                    <i className="fa-solid fa-plane-departure text-muted mb-3" style={{ fontSize: '4rem' }}></i>
                    <p className="text-muted fs-5">No bookings found. Time to plan a trip!</p>
                    <Link to="/" className="btn btn-danger px-4 rounded-3 fw-bold">Explore Listings</Link>
                </div>
            )}
        </div>
    );
}
