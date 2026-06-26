import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import axios from 'axios';
import CategoryFilters from '../components/CategoryFilters';
import ListingCard from '../components/ListingCard';

export default function Explore() {
    const location = useLocation();
    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeCategory, setActiveCategory] = useState(null);
    const [displayTaxes, setDisplayTaxes] = useState(false);

    // Extract search query from URL query string
    const queryParams = new URLSearchParams(location.search);
    const searchQuery = queryParams.get('search') || '';

    const fetchListings = async () => {
        setLoading(true);
        try {
            let url = '/listings';
            const params = [];
            if (activeCategory) {
                params.push(`category=${activeCategory}`);
            }
            if (searchQuery) {
                params.push(`search=${searchQuery}`);
            }
            if (params.length > 0) {
                url += `?${params.join('&')}`;
            }

            const res = await axios.get(url);
            if (res.data.success) {
                setListings(res.data.listings);
            }
        } catch (err) {
            console.error('Failed to fetch listings', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchListings();
    }, [activeCategory, searchQuery]);

    return (
        <div>
            {/* Category Filters and Tax Toggle */}
            <CategoryFilters
                activeCategory={activeCategory}
                onSelectCategory={setActiveCategory}
                displayTaxes={displayTaxes}
                setDisplayTaxes={setDisplayTaxes}
            />

            {/* Listings Grid */}
            {loading ? (
                <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '40vh' }}>
                    <div className="spinner-border text-danger" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                </div>
            ) : listings.length > 0 ? (
                <div className="row row-cols-lg-3 row-cols-md-2 row-cols-sm-1 mt-3">
                    {listings.map((listing) => (
                        <div className="col" key={listing._id}>
                            <ListingCard listing={listing} displayTaxes={displayTaxes} />
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-5">
                    <h3 className="text-muted">No listings found</h3>
                    <p className="text-muted">Try searching for a different destination or clearing the active filter.</p>
                </div>
            )}
        </div>
    );
}
