import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Signup() {
    const { signup } = useAuth();
    const navigate = useNavigate();
    
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errorMsg, setErrorMsg] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg('');
        const res = await signup(username, email, password);
        if (res.success) {
            navigate('/');
        } else {
            setErrorMsg(res.error);
        }
    };

    return (
        <div className="row mt-3">
            <h1 className="col-6 offset-3">Signup on Wanderlust</h1>
            <div className="col-6 offset-3">
                {errorMsg && <div className="alert alert-danger">{errorMsg}</div>}
                
                <form onSubmit={handleSubmit} className="needs-validation">
                    <div className="mb-3">
                        <label htmlFor="username" className="form-label">Username</label>
                        <input 
                            name="username" 
                            id="username"
                            type="text"
                            className="form-control" 
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                        />
                    </div>
                    
                    <div className="mb-3">
                        <label htmlFor="email" className="form-label">Email</label>
                        <input 
                            name="email" 
                            id="email"
                            type="email"
                            className="form-control" 
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    
                    <div className="mb-3">
                        <label htmlFor="password" className="form-label">Password</label>
                        <input 
                            name="password" 
                            id="password"
                            type="password"
                            className="form-control" 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    
                    <button className="btn btn-dark add-btn w-100 py-2">Signup</button>
                </form>

                <div className="text-center mt-3">
                    <p className="text-muted">
                        Already have an account?{' '}
                        <Link to="/login" style={{ color: '#fe424d', textDecoration: 'none', fontWeight: 'bold' }}>
                            Login
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
