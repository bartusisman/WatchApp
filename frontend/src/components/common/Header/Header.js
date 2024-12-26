import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Header.css';

function Header() {
    const [searchQuery, setSearchQuery] = useState('');
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [username, setUsername] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        // Check if user is logged in by looking for token and username in localStorage
        const token = localStorage.getItem('token');
        const storedUsername = localStorage.getItem('username');
        if (token && storedUsername) {
            setIsLoggedIn(true);
            setUsername(storedUsername);
        }
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/watches?q=${encodeURIComponent(searchQuery.trim())}`);
            setSearchQuery(''); // Clear search input after search
        }
    };

    const handleLogout = () => {
        // Clear all user-related data from localStorage
        localStorage.clear();
        
        // Update state
        setIsLoggedIn(false);
        setUsername('');
        
        // Optional: Show a toast or notification
        alert('Signing out...');
        
        // Redirect to home page and force a page refresh
        window.location.href = '/';
    };

    return (
        <header className="main-header">
            <div className="left-section">
                <img 
                    src="/images/appLogo.png" 
                    alt="Logo" 
                    className="header-logo"
                    onClick={() => navigate('/')}
                />
                <button 
                    onClick={() => navigate('/watches')} 
                    className="nav-button list-watches"
                >
                    Browse Watches
                </button>
                <button 
                    onClick={() => navigate('/orders')} 
                    className="nav-button my-orders"
                >
                    My Orders
                </button>
            </div>

            <div className="center-section">
                <div className="search-container">
                    <input 
                        type="text" 
                        placeholder="Search for watches, brands..." 
                        className="search-input"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSearch(e)}
                    />
                    <img 
                        src="/images/mainPage/searchPic.png" 
                        alt="Search" 
                        className="search-icon"
                        onClick={handleSearch}
                    />
                </div>
            </div>

            <div className="right-section">
                <div className="nav-buttons">
                    {isLoggedIn ? (
                        <>
                            <button 
                                onClick={() => navigate('/wishlist')} 
                                className="nav-button wishlist"
                            >
                                Wishlist
                            </button>

                            {/* Admin Panel Button */}
                            {username === 'product_manager' && (
                                <button 
                                    onClick={() => navigate('/admin')} 
                                    className="nav-button admin-panel"
                                >
                                    Admin Panel
                                </button>
                            )}

                            <button onClick={handleLogout} className="nav-button logout">
                                Log out ({username})
                            </button>
                        </>
                    ) : (
                        <>
                            <button onClick={() => navigate('/login')} className="nav-button">Sign In</button>
                            <button onClick={() => navigate('/signup')} className="nav-button register">Sign Up</button>
                        </>
                    )}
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
