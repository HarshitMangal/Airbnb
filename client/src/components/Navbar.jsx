import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [searchVal, setSearchVal] = useState('');

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        // Navigate to homepage with the search query param
        navigate(`/?search=${searchVal}`);
    };

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <nav className="navbar navbar-expand-md bg-body-light border-bottom sticky-top">
            <div className="container-fluid">
                <Link className="navbar-brand" to="/">
                    <i className="fa-solid fa-compass"></i>
                </Link>
                
                <button 
                    className="navbar-toggler" 
                    type="button" 
                    data-bs-toggle="collapse" 
                    data-bs-target="#navbarNavAltMarkup" 
                    aria-controls="navbarNavAltMarkup" 
                    aria-expanded="false" 
                    aria-label="Toggle navigation"
                >
                    <span className="navbar-toggler-icon"></span>
                </button>
                
                <div className="collapse navbar-collapse" id="navbarNavAltMarkup">
                    <div className="navbar-nav">
                        <Link className="nav-link" to="/">Explore</Link>
                    </div>

                    <div className="navbar-nav mx-auto">
                        <form className="d-flex" role="search" onSubmit={handleSearchSubmit}>
                            <input 
                                className="form-control me-2 search-input" 
                                type="search" 
                                placeholder="Search destination" 
                                value={searchVal}
                                onChange={(e) => setSearchVal(e.target.value)}
                            />
                            <button className="btn btn-search" type="submit"> 
                                <i className="fa-solid fa-magnifying-glass"></i>Search
                            </button>
                        </form>
                    </div>  

                    <div className="navbar-nav ms-auto align-items-center">
                        <Link className="nav-link me-3" to="/listings/new">Add New Listings</Link>
                        {!user ? (
                            <>
                                <Link className="nav-link me-3" to="/signup"><b>Signup</b></Link>
                                <Link className="nav-link" to="/login"><b>Login</b></Link>
                            </>
                        ) : (
                            <>
                                <Link className="nav-link me-3" to="/inbox"><b>Inbox</b></Link>
                                <Link className="nav-link me-3" to="/wishlist"><b>Wishlist</b></Link>
                                <Link className="nav-link me-3" to="/bookings"><b>Bookings</b></Link>
                                <Link className="nav-link" to="/profile"><b>Profile</b></Link>
                                <button 
                                    className="nav-link btn btn-link text-start ms-2 font-weight-bold" 
                                    onClick={handleLogout} 
                                    style={{ border: 'none', background: 'none', fontWeight: 'bold', padding: 0 }}
                                >
                                    logout
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
}
