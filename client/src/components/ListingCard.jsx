import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ListingCard({ listing, displayTaxes }) {
    const { _id, title, price, image } = listing;
    const { formatPrice } = useAuth();

    return (
        <Link to={`/listings/${_id}`} className="listing-link">
            <div className="card col listing-card">
                <img 
                    src={image && image.url ? image.url : 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e'} 
                    className="card-img-top" 
                    alt="listing_image" 
                    style={{ height: '20rem' }} 
                />
                <div className="card-body">
                    <p className="card-text">
                        <b>{title}</b><br />
                        {formatPrice(price)}/night
                        <span 
                            className="tax-info" 
                            style={{ display: displayTaxes ? 'inline' : 'none' }}
                        >
                            &nbsp; &nbsp;+18% GST
                        </span>
                    </p>
                </div>
            </div>
        </Link>
    );
}
