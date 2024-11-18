import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Footer.css';

function Footer() {
    const [email, setEmail] = useState('');
    const navigate = useNavigate();

    const handleSubscribe = (e) => {
        e.preventDefault();
        // TODO: Implement newsletter subscription
        console.log('Newsletter subscription:', email);
        setEmail('');
    };

    return (
        <footer className="main-footer">
            <div className="footer-content">
                <div className="footer-section">
                    <h4>About Us</h4>
                    <ul>
                        <li onClick={() => navigate('/about')}>Our Story</li>
                        <li onClick={() => navigate('/contact')}>Contact Us</li>
                        <li onClick={() => navigate('/careers')}>Careers</li>
                    </ul>
                </div>

                <div className="footer-section">
                    <h4>Customer Service</h4>
                    <ul>
                        <li onClick={() => navigate('/shipping')}>Shipping Info</li>
                        <li onClick={() => navigate('/returns')}>Returns</li>
                        <li onClick={() => navigate('/faq')}>FAQ</li>
                    </ul>
                </div>

                <div className="footer-section">
                    <h4>Legal</h4>
                    <ul>
                        <li onClick={() => navigate('/privacy')}>Privacy Policy</li>
                        <li onClick={() => navigate('/terms')}>Terms of Service</li>
                        <li onClick={() => navigate('/warranty')}>Warranty</li>
                    </ul>
                </div>

                <div className="footer-section newsletter">
                    <h4>Stay Updated</h4>
                    <p>Subscribe to our newsletter for exclusive offers</p>
                    <form onSubmit={handleSubscribe}>
                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                        <button type="submit">Subscribe</button>
                    </form>
                </div>
            </div>

            <div className="footer-bottom">
                <p>&copy; 2024 Luxury Watch Store. All rights reserved.</p>
                <div className="social-links">
                    <a href="https://facebook.com" target="_blank" rel="noopener noreferrer">
                        <img src="/images/social/facebookLogo.jpg" alt="Facebook" />
                    </a>
                    <a href="https://instagram.com" target="_blank" rel="noopener noreferrer">
                        <img src="/images/social/InstagramLogo 1.jpg" alt="Instagram" />
                    </a>
                    <a href="https://twitter.com" target="_blank" rel="noopener noreferrer">
                        <img src="/images/social/twitterLogo.png" alt="Twitter" />
                    </a>
                </div>
            </div>
        </footer>
    );
}

export default Footer; 