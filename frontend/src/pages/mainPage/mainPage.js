import React from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/common/Header/Header';
import FeaturedBrands from './components/FeaturedBrands/FeaturedBrands';
import './mainPage.css';

function Main() {
    const navigate = useNavigate();

    return (
        <div className="main-container">
            <Header />
            <div className="main-content">
                <button 
                    onClick={() => navigate('/productpage')} 
                    className="product-page-button"
                >
                    Go to Product Page
                </button>
                <FeaturedBrands />
                {/* Other components will go here */}
            </div>
        </div>
    );
}

export default Main;