import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import './Register.css';

function Register() {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // Password matching validation
        if (password !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        // Password strength validation
        if (password.length < 6) {
            setError('Password must be at least 6 characters long');
            return;
        }

        try {
            const response = await fetch('http://localhost:8000/users/signup', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username,
                    email,
                    password
                })
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.detail || 'Registration failed');
            }

            // Navigate to login page
            navigate('/login');
            
        } catch (err) {
            console.error('Registration error:', err);
            setError(err.message || 'Failed to connect to the server. Please try again.');
        }
    };

    return (
        <div className="register-container">
            <img src="/images/appLogo.png" alt="Genesis Watch Logo" className="logo" />
            <h2>Create Account</h2>
            {error && <div className="error-message">{error}</div>}
            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label>Username</label>
                    <input 
                        type="text" 
                        value={username} 
                        onChange={(e) => setUsername(e.target.value)} 
                        required
                    />
                </div>
                <div className="form-group">
                    <label>Email address</label>
                    <input 
                        type="email" 
                        value={email} 
                        onChange={(e) => setEmail(e.target.value)} 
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
                </div>
                <div className="form-group">
                    <label>Confirm Password</label>
                    <div className="password-input-container">
                        <input 
                            type={showConfirmPassword ? "text" : "password"}
                            value={confirmPassword} 
                            onChange={(e) => setConfirmPassword(e.target.value)} 
                            required
                        />
                        <button 
                            type="button" 
                            className="show-password-button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        >
                            {showConfirmPassword ? "Hide" : "Show"}
                        </button>
                    </div>
                </div>
                <button type="submit" className="register-button">Create Account</button>
                <div className="divider">OR</div>
                <button type="button" className="google-button">Continue with Google</button>
                <p className="login-prompt">Already have an account? <Link to="/login">Sign in</Link></p>
            </form>
            <div className="back-link">
                <Link to="/">Back to Home</Link>
            </div>
        </div>
    );
}

export default Register; 