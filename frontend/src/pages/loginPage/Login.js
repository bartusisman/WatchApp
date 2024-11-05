import React, { useState } from 'react';
import './Login.css';
import logo from './2.png';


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
            <img src={logo} alt="Genesis Watch Logo" className="logo" />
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
                    <a href="#" className="forgot-password">Forgot your password?</a>
                </div>
                <div className="form-group remember-me">
                    <input type="checkbox" id="rememberMe" />
                    <label htmlFor="rememberMe">Remember me</label>
                </div>
                <button type="submit" className="login-button">Sign In</button>
                <div className="divider">OR</div>
                <button className="google-button">Continue with Google</button>
                <p className="signup-prompt">New to GENESIS WATCHES? <a href="#">Sign up for free</a></p>
            </form>
        </div>
    );
}

export default Login;
