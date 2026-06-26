import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

export default function Profile() {
    const { user: authUser } = useAuth();
    const [profileData, setProfileData] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchProfile = async () => {
        try {
            const res = await axios.get('/profile');
            if (res.data.success) {
                setProfileData(res.data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();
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

    const { user, myListings } = profileData || { user: authUser, myListings: [] };

    return (
        <div className="container mt-4">
            <div className="row">
                {/* User Info Column */}
                <div className="col-md-4 mb-4">
                    <div className="card p-4 shadow-sm rounded-4 border-0 text-center bg-light">
                        <div className="mb-3">
                            <i className="fa-solid fa-circle-user text-muted" style={{ fontSize: '6rem' }}></i>
                        </div>
                        <h3 className="fw-bold">@{user?.username}</h3>
                        <p className="text-muted"><i className="fa-regular fa-envelope"></i> {user?.email}</p>
                        <div className="mt-2">
                            <span className="badge bg-danger rounded-pill px-3 py-2 fs-6">Member</span>
                        </div>
                        <hr className="my-4" />
                        <div className="d-grid gap-2">
                            <Link to="/wishlist" className="btn btn-outline-dark rounded-3">
                                <i className="fa-solid fa-heart me-2 text-danger"></i>My Wishlist
                            </Link>
                            <Link to="/bookings" className="btn btn-outline-dark rounded-3">
                                <i className="fa-solid fa-receipt me-2 text-primary"></i>My Bookings
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Details Column */}
                <div className="col-md-8">
                    <h2 className="fw-bold mb-4">My Listings</h2>
                    
                    {myListings && myListings.length > 0 ? (
                        <div className="row">
                            {myListings.map(listing => (
                                <div className="col-md-6 mb-4" key={listing._id}>
                                    <div className="card listing-card h-100 shadow-sm border rounded-4 overflow-hidden">
                                        <img 
                                            src={listing.image && listing.image.url ? listing.image.url : ''} 
                                            className="card-img-top" 
                                            alt="listing_image" 
                                            style={{ height: '12rem', objectFit: 'cover' }}
                                        />
                                        <div className="card-body p-3 d-flex flex-column justify-content-between">
                                            <div>
                                                <h5 className="card-title fw-bold text-truncate">{listing.title}</h5>
                                                <p className="card-text text-muted mb-2">
                                                    <i className="fa-solid fa-location-dot"></i> {listing.location}, {listing.country}
                                                </p>
                                                <p className="card-text fw-bold text-danger">
                                                    &#8377; {listing.price?.toLocaleString("en-IN")} / night
                                                </p>
                                            </div>
                                            <div className="mt-3">
                                                <Link to={`/listings/${listing._id}`} className="btn btn-sm btn-outline-danger w-100 rounded-3">
                                                    View Details
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-5 border rounded-4 bg-light">
                            <p className="text-muted fs-5">You haven't listed any properties yet.</p>
                            <Link to="/listings/new" className="btn btn-danger px-4 rounded-3">List a Property</Link>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
