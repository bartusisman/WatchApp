import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Login.css';

function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        // Basic validation
        if (!username || !password) {
            setError('Please fill in all fields');
            return;
        }

        try {
            const response = await fetch('http://localhost:8000/users/login', {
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
                if (response.status === 401) {
                    setError(data.detail);
                } else if (response.status === 422) {
                    setError('Invalid input format');
                } else {
                    setError('An unexpected error occurred');
                }
                return;
            }

            // Store the token and user info
            localStorage.setItem('token', data.access_token);
            localStorage.setItem('user_id', data.user.user_id);
            localStorage.setItem('user', JSON.stringify(data.user)); 
            localStorage.setItem('username', username);

            setSuccess('Login successful! Redirecting...');

            // Redirect to the saved page or home
            const redirectAfterLogin = localStorage.getItem("redirectAfterLogin") || "/";
            navigate(redirectAfterLogin);
            localStorage.removeItem("redirectAfterLogin");

        } catch (err) {
            console.error('Login error:', err);
            setError('Failed to connect to the server. Please try again.');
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
                    <label>Email or Username</label>
                    <input 
                        type="text" 
                        value={username} 
                        onChange={(e) => setUsername(e.target.value)} 
                        required
                    />
                </div>
                <div className="form-group">
                    <label>Password</label>
                    <div className="password-input-container">
                        <input 
                            type={showPassword ? "text" : "password"}
                            value={password} 
                            onChange={(e) => setPassword(e.target.value)} 
                            required
                        />
                        <button 
                            type="button" 
                            className="show-password-button"
                            onClick={() => setShowPassword(!showPassword)}
                        >
                            {showPassword ? "Hide" : "Show"}
                        </button>
                    </div>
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
