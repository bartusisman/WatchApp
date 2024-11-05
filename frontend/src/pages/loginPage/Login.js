import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Login.css';

function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        try {
            const response = await fetch('http://localhost:8000/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username,
                    password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || 'Login failed');
            }

            // Store the token
            localStorage.setItem('token', data.access_token);
            
            // Show success message
            setSuccess('Login successful! Redirecting...');

            // Redirect after a short delay
            setTimeout(() => {
                navigate('/dashboard');  // or wherever you want to redirect
            }, 1500);

        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="login-container">
            <div className="back-link">
                <Link to="/">Back to Home</Link>
            </div>
            <img src="/images/appLogo.png" alt="Genesis Watch Logo" className="logo" />
            <h2>Sign In</h2>
            {error && <div className="error-message">{error}</div>}
            {success && <div className="success-message">{success}</div>}
            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label>Email address or username</label>
                    <input 
                        type="text" 
                        value={username} 
                        onChange={(e) => setUsername(e.target.value)} 
                        required
                    />
                </div>
                <div className="form-group">
                    <label>Password</label>
                    <input 
                        type="password" 
                        value={password} 
                        onChange={(e) => setPassword(e.target.value)} 
                        required
                    />
                    <Link to="/forgot-password" className="forgot-password">Forgot your password?</Link>
                </div>
                <button type="submit" className="login-button">Sign In</button>
                <div className="divider">OR</div>
                <button type="button" className="google-button">Continue with Google</button>
                <p className="signup-prompt">New to GENESIS WATCHES? <Link to="/signup">Sign up for free</Link></p>
            </form>
        </div>
    );
}

export default Login;
