import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const categories = [
    "Trending", "Rooms", "Iconic cities", "Mountains", "Castles", "Amazing pools", "Camping", "Farms", "Arctic", "Domes", "Boats"
];

export default function EditListing() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [listing, setListing] = useState({
        title: '',
        description: '',
        price: '',
        location: '',
        country: '',
        category: 'Trending'
    });
    const [imageFile, setImageFile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        const fetchListing = async () => {
            try {
                const res = await axios.get(`/listings/${id}`);
                if (res.data.success) {
                    const { title, description, price, location, country, category } = res.data.listing;
                    setListing({ title, description, price, location, country, category });
                }
            } catch (err) {
                setErrorMsg('Failed to load listing details');
            } finally {
                setLoading(false);
            }
        };
        fetchListing();
    }, [id]);

    const handleChange = (e) => {
        setListing({ ...listing, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e) => {
        setImageFile(e.target.files[0]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg('');
        setSubmitting(true);

        try {
            const formData = new FormData();
            formData.append('title', listing.title);
            formData.append('description', listing.description);
            formData.append('price', listing.price);
            formData.append('location', listing.location);
            formData.append('country', listing.country);
            formData.append('category', listing.category);
            if (imageFile) {
                formData.append('image', imageFile);
            }

            const res = await axios.put(`/listings/${id}`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            if (res.data.success) {
                navigate(`/listings/${id}`);
            }
        } catch (err) {
            setErrorMsg(err.response?.data?.error || 'Failed to update listing');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '50vh' }}>
                <div className="spinner-border text-danger" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="row">
            <div className="col-8 offset-2">
                <br /><br />
                <h3>Edit Listing Details</h3>
                {errorMsg && <div className="alert alert-danger">{errorMsg}</div>}

                <form onSubmit={handleSubmit} className="needs-validation">
                    <div className="mb-3">
                        <label htmlFor="title" className="form-label">Title</label>
                        <input 
                            id="title"
                            name="title" 
                            type="text" 
                            className="form-control" 
                            value={listing.title}
                            onChange={handleChange}
                            required 
                        />
                    </div>

                    <div className="mb-3">
                        <label htmlFor="description" className="form-label">Description</label>
                        <textarea 
                            id="description"
                            name="description" 
                            className="form-control" 
                            rows="4"
                            value={listing.description}
                            onChange={handleChange}
                            required
                        ></textarea>
                    </div>

                    <div className="mb-3">
                        <label htmlFor="image" className="form-label">Upload New Image (Optional)</label>
                        <input 
                            id="image"
                            type="file" 
                            accept="image/png,image/jpeg,image/jpg" 
                            className="form-control" 
                            onChange={handleFileChange}
                        />
                    </div>

                    <div className="row">
                        <div className="mb-3 col-md-6">
                            <label htmlFor="price" className="form-label">Price per night (&#8377;)</label>
                            <input 
                                id="price"
                                name="price" 
                                type="number" 
                                className="form-control" 
                                value={listing.price}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="mb-3 col-md-6">
                            <label htmlFor="category" className="form-label">Category</label>
                            <select 
                                id="category"
                                name="category" 
                                className="form-select"
                                value={listing.category}
                                onChange={handleChange}
                                required
                            >
                                {categories.map((option) => (
                                    <option key={option} value={option}>
                                        {option}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="row">
                        <div className="mb-3 col-md-6">
                            <label htmlFor="location" className="form-label">Location</label>
                            <input 
                                id="location"
                                name="location" 
                                type="text" 
                                className="form-control" 
                                value={listing.location}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="mb-3 col-md-6">
                            <label htmlFor="country" className="form-label">Country</label>
                            <input 
                                id="country"
                                name="country" 
                                type="text" 
                                className="form-control" 
                                value={listing.country}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <button 
                        type="submit" 
                        className="btn btn-dark edit-btn px-4 py-2 mt-2"
                        disabled={submitting}
                    >
                        {submitting ? 'Updating...' : 'Update'}
                    </button>
                    <br /><br />
                </form>
            </div>
        </div>
    );
}
