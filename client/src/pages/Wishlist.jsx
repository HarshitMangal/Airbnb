import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Wishlist() {
    const { toggleWishlist } = useAuth();
    const [wishlist, setWishlist] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchWishlist = async () => {
        try {
            const res = await axios.get('/wishlist');
            if (res.data.success) {
                setWishlist(res.data.wishlist);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchWishlist();
    }, []);

    const handleRemoveWishlist = async (e, listingId) => {
        e.preventDefault();
        e.stopPropagation();
        const res = await toggleWishlist(listingId);
        if (res.success) {
            setWishlist(prev => prev.filter(item => item._id !== listingId));
        }
    };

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
                <i className="fa-solid fa-heart text-danger me-2"></i>My Wishlist
            </h2>
            
            {wishlist && wishlist.length > 0 ? (
                <div className="row row-cols-lg-3 row-cols-md-2 row-cols-sm-1">
                    {wishlist.map(listing => (
                        <div className="col mb-4" key={listing._id}>
                            <Link to={`/listings/${listing._id}`} className="listing-link text-decoration-none text-dark">
                                <div className="card h-100 listing-card shadow-sm border rounded-4 overflow-hidden">
                                    <img 
                                        src={listing.image && listing.image.url ? listing.image.url : ''} 
                                        className="card-img-top" 
                                        alt="listing_image" 
                                        style={{ height: '15rem', objectFit: 'cover' }}
                                    />
                                    <div className="card-body p-3">
                                        <h5 className="card-title fw-bold text-truncate">{listing.title}</h5>
                                        <p className="card-text text-muted mb-2">
                                            <i className="fa-solid fa-location-dot"></i> {listing.location}, {listing.country}
                                        </p>
                                        <div className="d-flex justify-content-between align-items-center mt-3">
                                            <span className="fw-bold text-danger">
                                                &#8377; {listing.price?.toLocaleString("en-IN")} / night
                                            </span>
                                            <button 
                                                className="btn btn-link text-danger p-0 fs-5"
                                                onClick={(e) => handleRemoveWishlist(e, listing._id)}
                                                style={{ border: 'none', background: 'none' }}
                                            >
                                                <i className="fa-solid fa-heart"></i>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-5 border rounded-4 bg-light">
                    <i className="fa-regular fa-heart text-muted mb-3" style={{ fontSize: '4rem' }}></i>
                    <p className="text-muted fs-5">Your wishlist is empty. Add places you like!</p>
                    <Link to="/" className="btn btn-danger px-4 rounded-3 fw-bold">Explore Listings</Link>
                </div>
            )}
        </div>
    );
}
