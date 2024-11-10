import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Header.css';

function Header() {
    const navigate = useNavigate();

    return (
        <header className="main-header">
            <div className="left-section">
                <img 
                    src="/images/appLogo.png" 
                    alt="Logo" 
                    className="header-logo"
                    onClick={() => navigate('/')}
                />
            </div>

            <div className="center-section">
                <div className="search-container">
                    <input 
                        type="text" 
                        placeholder="Search for watches, brands..." 
                        className="search-input"
                    />
                    <img src="/images/mainPage/searchPic.png" alt="Search" className="search-icon" />
                </div>
            </div>

            <div className="right-section">
                <div className="nav-buttons">
                    <button onClick={() => navigate('/login')} className="nav-button">Sign In</button>
                    <button onClick={() => navigate('/signup')} className="nav-button register">Sign Up</button>
                    <div className="cart-container" onClick={() => navigate('/cart')}>
                        <img src="/images/mainPage/cartPic.png" alt="Shopping Cart" className="cart-icon" />
                        <span className="cart-text">Cart</span>
                    </div>
                </div>
            </div>
        </header>
    );
}

export default Header;