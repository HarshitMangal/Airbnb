import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const categories = [
    "Trending", "Rooms", "Iconic cities", "Mountains", "Castles", "Amazing pools", "Camping", "Farms", "Arctic", "Domes", "Boats"
];

export default function CreateListing() {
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
    const [errorMsg, setErrorMsg] = useState('');
    const [submitting, setSubmitting] = useState(false);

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

            const res = await axios.post('/listings', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            if (res.data.success) {
                navigate('/');
            }
        } catch (err) {
            setErrorMsg(err.response?.data?.error || 'Failed to create listing');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="row">
            <div className="col-8 offset-2">
                <br /><br />
                <h3>Create A New Listing</h3>
                {errorMsg && <div className="alert alert-danger">{errorMsg}</div>}

                <form onSubmit={handleSubmit} className="needs-validation">
                    <div className="mb-3">
                        <label htmlFor="title" className="form-label">Title</label>
                        <input 
                            id="title"
                            name="title" 
                            type="text" 
                            className="form-control" 
                            placeholder="Enter title"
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
                            placeholder="Enter description"
                            value={listing.description}
                            onChange={handleChange}
                            required
                        ></textarea>
                    </div>

                    <div className="mb-3">
                        <label htmlFor="image" className="form-label">Upload Listing Image</label>
                        <input 
                            id="image"
                            type="file" 
                            accept="image/png,image/jpeg,image/jpg" 
                            className="form-control" 
                            onChange={handleFileChange}
                            required
                        />
                    </div>

                    <div className="row">
                        <div className="mb-3 col-md-6">
                            <label htmlFor="price" className="form-label">Price per night (&#8377;)</label>
                            <input 
                                id="price"
                                name="price" 
                                type="number" 
                                min="0"
                                className="form-control" 
                                placeholder="Enter price"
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
                                placeholder="Enter location (e.g. Goa)"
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
                                placeholder="Enter country"
                                value={listing.country}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <button 
                        type="submit" 
                        className="btn btn-dark add-btn px-4 py-2 mt-2"
                        disabled={submitting}
                    >
                        {submitting ? 'Creating...' : 'Create'}
                    </button>
                    <br /><br />
                </form>
            </div>
        </div>
    );
}
