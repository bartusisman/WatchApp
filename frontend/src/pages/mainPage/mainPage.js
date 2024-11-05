import React from 'react';
import { useNavigate } from 'react-router-dom';
import './mainPage.css';

function Main() {
    const navigate = useNavigate();

    return (
        <div className="main-container">
            <header className="main-header">
                <div className="logo-container">
                    <img src="/images/appLogo.png" alt="Genesis Watch Logo" className="header-logo" />
                </div>
                <div className="nav-buttons">
                    <button onClick={() => navigate('/login')} className="nav-button">Sign In</button>
                    <button onClick={() => navigate('/signup')} className="nav-button register">Sign Up</button>
                </div>
            </header>
            <div className="main-content">
                {/* Main content will go here */}
            </div>
        </div>
    );
}

export default Main;
