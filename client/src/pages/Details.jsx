import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import mapboxgl from 'mapbox-gl';
import { io } from 'socket.io-client';

// Configure axios if needed, but we already configure it globally in AuthContext.jsx
const axiosCall = axios;

// Add Mapbox CSS link dynamically on component mount
const loadMapboxCSS = () => {
    if (!document.getElementById('mapbox-css')) {
        const link = document.createElement('link');
        link.id = 'mapbox-css';
        link.rel = 'stylesheet';
        link.href = 'https://api.mapbox.com/mapbox-gl-js/v3.15.0/mapbox-gl.css';
        document.head.appendChild(link);
    }
};

export default function Details() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user, toggleWishlist } = useAuth();
    
    const [listing, setListing] = useState(null);
    const [loading, setLoading] = useState(true);
    const [bookingData, setBookingData] = useState({ startDate: '', endDate: '', guests: 1 });
    const [reviewData, setReviewData] = useState({ rating: 5, comment: '' });
    const [errorMsg, setErrorMsg] = useState('');
    const [successMsg, setSuccessMsg] = useState('');
    const [mapToken, setMapToken] = useState('');

    // Chat state variables
    const [showChat, setShowChat] = useState(false);
    const [chatMessages, setChatMessages] = useState([]);
    const [newMessageText, setNewMessageText] = useState('');
    const socketRef = useRef(null);
    const messagesEndRef = useRef(null);

    const mapContainer = useRef(null);
    const map = useRef(null);

    const fetchListing = async () => {
        try {
            const res = await axiosCall.get(`/listings/${id}`);
            if (res.data.success) {
                setListing(res.data.listing);
            }
        } catch (err) {
            console.error(err);
            setErrorMsg('Failed to load property details');
        } finally {
            setLoading(false);
        }
    };

    const fetchMapToken = async () => {
        try {
            const res = await axiosCall.get('/listings/map-token');
            if (res.data.success) {
                setMapToken(res.data.token);
            }
        } catch (err) {
            console.error("Failed to fetch map token:", err);
        }
    };

    useEffect(() => {
        loadMapboxCSS();
        fetchListing();
        fetchMapToken();
    }, [id]);

    const isOwner = user && listing?.owner && user._id === listing.owner._id;

    // Fetch chat history and establish WebSocket connection when chat modal opens
    useEffect(() => {
        if (!showChat || !user || !listing || isOwner) return;

        const fetchChatHistory = async () => {
            try {
                const res = await axiosCall.get(`/messages/${listing._id}/${listing.owner._id}`);
                if (res.data.success) {
                    setChatMessages(res.data.messages);
                }
            } catch (err) {
                console.error("Failed to fetch chat history:", err);
            }
        };

        fetchChatHistory();

        // Connect client socket
        socketRef.current = io(import.meta.env.VITE_API_URL || '');

        const room = `${listing._id}_${user._id}`;
        socketRef.current.emit("join_room", { room });

        socketRef.current.on("receive_message", (message) => {
            setChatMessages(prev => [...prev, message]);
        });

        return () => {
            if (socketRef.current) {
                socketRef.current.disconnect();
                socketRef.current = null;
            }
        };
    }, [showChat, listing, user, isOwner]);

    // Auto-scroll chat messages to bottom
    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [chatMessages]);

    const handleSendChatMessage = (e) => {
        e.preventDefault();
        if (!newMessageText.trim() || !socketRef.current) return;

        const room = `${listing._id}_${user._id}`;
        socketRef.current.emit("send_message", {
            room,
            senderId: user._id,
            receiverId: listing.owner._id,
            listingId: listing._id,
            text: newMessageText
        });

        setNewMessageText('');
    };

    useEffect(() => {
        if (!listing || !mapContainer.current || !mapToken) return;

        const coordinates = listing.geometry?.coordinates || [77.209, 28.613];
        
        mapboxgl.accessToken = mapToken;

        try {
            map.current = new mapboxgl.Map({
                container: mapContainer.current,
                style: 'mapbox://styles/mapbox/streets-v12',
                center: coordinates,
                zoom: 9
            });

            new mapboxgl.Marker({ color: 'red' })
                .setLngLat(coordinates)
                .setPopup(new mapboxgl.Popup({ offset: 25 }).setHTML(
                    `<h6>${listing.title}</h6><p>${listing.location}</p>`
                ))
                .addTo(map.current);
        } catch (err) {
            console.error('Failed to initialize map', err);
        }

        return () => {
            if (map.current) {
                map.current.remove();
                map.current = null;
            }
        };
    }, [listing, mapToken]);

    const handleWishlistToggle = async (e) => {
        e.preventDefault();
        if (!user) {
            navigate('/login');
            return;
        }
        const res = await toggleWishlist(listing._id);
        if (res.success) {
            setSuccessMsg(res.wishlisted ? 'Added to wishlist!' : 'Removed from wishlist!');
            // update local listing or trigger checkUser
            fetchListing();
            setTimeout(() => setSuccessMsg(''), 3000);
        }
    };

    const handleBookingSubmit = async (e) => {
        e.preventDefault();
        if (!user) {
            navigate('/login');
            return;
        }
        try {
            const res = await axiosCall.post(`/listings/${listing._id}/bookings`, { booking: bookingData });
            if (res.data.success) {
                navigate('/bookings');
            }
        } catch (err) {
            setErrorMsg(err.response?.data?.error || 'Booking failed');
            setTimeout(() => setErrorMsg(''), 4000);
        }
    };

    const handleReviewSubmit = async (e) => {
        e.preventDefault();
        if (!user) {
            navigate('/login');
            return;
        }
        try {
            const res = await axiosCall.post(`/listings/${listing._id}/reviews`, { review: reviewData });
            if (res.data.success) {
                setReviewData({ rating: 5, comment: '' });
                fetchListing();
            }
        } catch (err) {
            setErrorMsg(err.response?.data?.error || 'Failed to submit review');
            setTimeout(() => setErrorMsg(''), 4000);
        }
    };

    const handleReviewDelete = async (reviewId) => {
        try {
            const res = await axiosCall.delete(`/listings/${listing._id}/reviews/${reviewId}`);
            if (res.data.success) {
                fetchListing();
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleListingDelete = async () => {
        if (window.confirm('Are you sure you want to delete this listing?')) {
            try {
                const res = await axiosCall.delete(`/listings/${listing._id}`);
                if (res.data.success) {
                    navigate('/');
                }
            } catch (err) {
                console.error(err);
            }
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

    if (!listing) {
        return (
            <div className="alert alert-danger my-5" role="alert">
                Property listing not found.
            </div>
        );
    }

    const isWishlisted = user && user.wishlist && user.wishlist.some(idVal => idVal.toString() === listing._id.toString());

    return (
        <div className="row mt-3">
            {errorMsg && <div className="col-8 offset-2 alert alert-danger mb-3">{errorMsg}</div>}
            {successMsg && <div className="col-8 offset-2 alert alert-success mb-3">{successMsg}</div>}

            {/* Title and Wishlist */}
            <div className="col-8 offset-2 d-flex justify-content-between align-items-center my-3">
                <h3>{listing.title}</h3>
                <div className="d-flex gap-2">
                    {user && !isOwner && (
                        <button 
                            className="btn btn-outline-dark btn-sm rounded-pill px-3"
                            onClick={() => setShowChat(true)}
                        >
                            <i className="fa-solid fa-comments me-1"></i> Chat with Host
                        </button>
                    )}
                    {user && (
                        <button 
                            className="btn btn-outline-danger btn-sm rounded-pill px-3" 
                            onClick={handleWishlistToggle}
                        >
                            {isWishlisted ? (
                                <>
                                    <i className="fa-solid fa-heart"></i> Saved
                                </>
                            ) : (
                                <>
                                    <i className="fa-regular fa-heart"></i> Save to Wishlist
                                </>
                            )}
                        </button>
                    )}
                </div>
            </div>

            {/* Chat Modal */}
            {showChat && (
                <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)', zIndex: 1050 }}>
                    <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable">
                        <div className="modal-content rounded-4 border-0 shadow">
                            <div className="modal-header bg-danger text-white rounded-top-4">
                                <h5 className="modal-title fw-bold">
                                    <i className="fa-solid fa-comments me-2"></i>
                                    Chat with {listing.owner?.username}
                                </h5>
                                <button type="button" className="btn-close btn-close-white" onClick={() => setShowChat(false)} aria-label="Close"></button>
                            </div>
                            <div className="modal-body p-3" style={{ height: '350px', backgroundColor: '#f8f9fa' }}>
                                <p className="text-center text-muted small mb-3">Regarding: <b>{listing.title}</b></p>
                                
                                {chatMessages.length > 0 ? (
                                    <div className="d-flex flex-column gap-2">
                                        {chatMessages.map((msg) => {
                                            const isMe = msg.sender._id?.toString() === user._id?.toString();
                                            return (
                                                <div 
                                                    key={msg._id || Math.random()} 
                                                    className={`d-flex flex-column ${isMe ? 'align-items-end' : 'align-items-start'}`}
                                                >
                                                    <div 
                                                        className={`p-2 px-3 rounded-4 text-white small ${isMe ? 'bg-danger' : 'bg-secondary'}`}
                                                        style={{ maxWidth: '75%' }}
                                                    >
                                                        {msg.text}
                                                    </div>
                                                    <span className="text-muted" style={{ fontSize: '0.65rem', marginTop: '2px' }}>
                                                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                </div>
                                            );
                                        })}
                                        <div ref={messagesEndRef} />
                                    </div>
                                ) : (
                                    <div className="d-flex flex-column justify-content-center align-items-center h-100 text-muted">
                                        <i className="fa-regular fa-comments fs-1 mb-2 text-secondary"></i>
                                        <p className="small mb-0">No messages yet. Send a message to start chatting!</p>
                                    </div>
                                )}
                            </div>
                            <div className="modal-footer p-2 bg-white rounded-bottom-4">
                                <form onSubmit={handleSendChatMessage} className="w-100 d-flex gap-2">
                                    <input 
                                        type="text" 
                                        className="form-control rounded-pill px-3" 
                                        placeholder="Type a message..." 
                                        value={newMessageText}
                                        onChange={(e) => setNewMessageText(e.target.value)}
                                        required 
                                    />
                                    <button type="submit" className="btn btn-danger rounded-circle d-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px', border: 'none' }}>
                                        <i className="fa-solid fa-paper-plane text-white"></i>
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Listing Image */}
            <div className="card col-8 offset-2 show-card listing-card border-0">
                <img 
                    src={listing.image && listing.image.url ? listing.image.url : ''} 
                    className="card-img-top show-img rounded-4 shadow-sm" 
                    alt="listing_image" 
                    style={{ height: '30rem', objectFit: 'cover' }}
                />
            </div> 

            {/* Split Layout: Details & Booking Form */}
            <div className="col-5 offset-2 mt-3">
                <div className="listing-details">
                    <p className="fs-5 text-muted mb-1">
                        Hosted by <b>{listing.owner ? listing.owner.username : "Unknown"}</b>
                    </p>
                    <p className="text-secondary">
                        <i className="fa-solid fa-tag"></i> Category: <b>{listing.category || 'Trending'}</b>
                    </p>
                    <hr />
                    <p className="fs-5" style={{ whiteSpace: 'pre-line' }}>{listing.description}</p>
                    <p className="fs-4 fw-semibold text-danger">
                        &#8377; {listing.price ? listing.price.toLocaleString("en-IN") : '0'} 
                        <span className="fs-6 text-muted"> / night</span>
                    </p>
                    <p className="text-secondary">
                        <i className="fa-solid fa-location-dot"></i> {listing.location}, {listing.country}
                    </p>
                </div>
                
                {isOwner && (
                    <div className="btns my-3">
                        <Link to={`/listings/${listing._id}/edit`} className="btn btn-danger edit-btn px-4 rounded-3 me-2">Edit</Link>
                        <button onClick={handleListingDelete} className="btn btn-dark px-4 rounded-3">Delete</button>
                    </div>
                )}
            </div>

            {/* Booking Card Column */}
            <div className="col-3 mt-3">
                <div className="card p-3 shadow border rounded-4">
                    <div className="card-body">
                        <h5 className="card-title fw-bold">Book this Place</h5>
                        <p className="card-text text-muted small">Select dates and number of guests</p>
                        
                        {user ? (
                            isOwner ? (
                                <div className="alert alert-secondary small py-2 mt-3" role="alert">
                                    This is your listing. You cannot book it.
                                </div>
                            ) : (
                                <form onSubmit={handleBookingSubmit} className="needs-validation">
                                    <div className="mb-3">
                                        <label htmlFor="startDate" className="form-label small fw-semibold">Check-in</label>
                                        <input 
                                            type="date" 
                                            className="form-control" 
                                            id="startDate" 
                                            value={bookingData.startDate}
                                            onChange={(e) => setBookingData(prev => ({ ...prev, startDate: e.target.value }))}
                                            required 
                                        />
                                    </div>
                                    <div className="mb-3">
                                        <label htmlFor="endDate" className="form-label small fw-semibold">Check-out</label>
                                        <input 
                                            type="date" 
                                            className="form-control" 
                                            id="endDate" 
                                            value={bookingData.endDate}
                                            onChange={(e) => setBookingData(prev => ({ ...prev, endDate: e.target.value }))}
                                            required 
                                        />
                                    </div>
                                    <div className="mb-3">
                                        <label htmlFor="guests" className="form-label small fw-semibold">Guests</label>
                                        <input 
                                            type="number" 
                                            className="form-control" 
                                            id="guests" 
                                            min="1" 
                                            max="10" 
                                            value={bookingData.guests}
                                            onChange={(e) => setBookingData(prev => ({ ...prev, guests: parseInt(e.target.value) || 1 }))}
                                            required 
                                        />
                                    </div>
                                    <button type="submit" className="btn btn-danger w-100 py-2 rounded-3 fw-bold mt-2">Reserve</button>
                                </form>
                            )
                        ) : (
                            <div className="mt-3">
                                <p className="text-danger small">You must be logged in to book.</p>
                                <Link to="/login" className="btn btn-outline-danger w-100 py-2 rounded-3 small">Login to Book</Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Reviews & Map Sections */}
            <div className="col-8 offset-2">
                <hr/>
                <h4>Leave a Review</h4>
                <form onSubmit={handleReviewSubmit} className="needs-validation">
                    <div className="mb-3 mt-3">
                        <label className="form-label">Rating</label>
                        <fieldset className="starability-slot">
                            <input 
                                type="radio" 
                                id="no-rate" 
                                className="input-no-rate" 
                                name="rating" 
                                value="1" 
                                checked={reviewData.rating === 1}
                                onChange={() => setReviewData(prev => ({ ...prev, rating: 1 }))} 
                                aria-label="No rating." 
                            />
                            <input 
                                type="radio" 
                                id="first-rate1" 
                                name="rating" 
                                value="1" 
                                checked={reviewData.rating === 1}
                                onChange={() => setReviewData(prev => ({ ...prev, rating: 1 }))}
                            />
                            <label htmlFor="first-rate1" title="Terrible">1 star</label>
                            <input 
                                type="radio" 
                                id="first-rate2" 
                                name="rating" 
                                value="2" 
                                checked={reviewData.rating === 2}
                                onChange={() => setReviewData(prev => ({ ...prev, rating: 2 }))}
                            />
                            <label htmlFor="first-rate2" title="Not good">2 stars</label>
                            <input 
                                type="radio" 
                                id="first-rate3" 
                                name="rating" 
                                value="3" 
                                checked={reviewData.rating === 3}
                                onChange={() => setReviewData(prev => ({ ...prev, rating: 3 }))}
                            />
                            <label htmlFor="first-rate3" title="Average">3 stars</label>
                            <input 
                                type="radio" 
                                id="first-rate4" 
                                name="rating" 
                                value="4" 
                                checked={reviewData.rating === 4}
                                onChange={() => setReviewData(prev => ({ ...prev, rating: 4 }))}
                            />
                            <label htmlFor="first-rate4" title="Very good">4 stars</label>
                            <input 
                                type="radio" 
                                id="first-rate5" 
                                name="rating" 
                                value="5" 
                                checked={reviewData.rating === 5}
                                onChange={() => setReviewData(prev => ({ ...prev, rating: 5 }))}
                            />
                            <label htmlFor="first-rate5" title="Amazing">5 stars</label>
                        </fieldset>
                    </div>

                    <div className="mb-3 mt-3">
                        <label htmlFor="comment" className="form-label">Comments</label>
                        <textarea 
                            name="comment" 
                            id="comment" 
                            cols="30" 
                            rows="5" 
                            className="form-control" 
                            value={reviewData.comment}
                            onChange={(e) => setReviewData(prev => ({ ...prev, comment: e.target.value }))}
                            required
                        ></textarea>
                    </div>

                    <button type="submit" className="btn btn-outline-dark">Submit</button>
                </form>

                <hr/>
                <p><b>All Reviews</b></p>
                <div className="row">
                    {listing.review && listing.review.length > 0 ? (
                        listing.review.map(review => (
                            <div className="card col-5 ms-3 mb-3 shadow-sm border" key={review._id}>
                                <div className="card-body p-3">
                                    <h5 className="card-title fw-semibold">User Review</h5>
                                    <p className="starability-result card-text" data-rating={review.rating}></p>
                                    <p className="card-text">{review.comment}</p>
                                </div>
                                {user && (
                                    <button 
                                        onClick={() => handleReviewDelete(review._id)} 
                                        className="btn btn-sm btn-dark mb-3 ms-3"
                                        style={{ width: 'fit-content' }}
                                    >
                                        Delete
                                    </button>
                                )}
                            </div>
                        ))
                    ) : (
                        <p className="text-muted ms-3">No reviews yet.</p>
                    )}
                </div>
            </div>

            <div className="col-8 offset-2 mb-5">
                <hr />
                <h3>Where you will be</h3>
                <div id="map" className="rounded-4 border" ref={mapContainer} style={{ height: '400px', width: '100%' }}></div>
            </div>
        </div>
    );
}
