import React, { useState } from 'react';
import './Login.css';

function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const handleSubmit = (e) => {
        e.preventDefault();
        console.log("Username:", username);
        console.log("Password:", password);
    };

    return (
        <div className="login-container">
            <img src="/images/appLogo.png" alt="Genesis Watch Logo" className="logo" />
            <h2>Sign In</h2>
            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label>Email address or username</label>
                    <input 
                        type="text" 
                        value={username} 
                        onChange={(e) => setUsername(e.target.value)} 
                    />
                </div>
                <div className="form-group">
                    <label>Password</label>
                    <input 
                        type="password" 
                        value={password} 
                        onChange={(e) => setPassword(e.target.value)} 
                    />
                    <a href="/forgot-password" className="forgot-password">Forgot your password?</a>
                </div>
                <button type="submit" className="login-button">Sign In</button>
                <div className="divider">OR</div>
                <button className="google-button">Continue with Google</button>
                <p className="signup-prompt">New to GENESIS WATCHES? <a href="/signup">Sign up for free</a></p>
            </form>
        </div>
    );
}

export default Login;
