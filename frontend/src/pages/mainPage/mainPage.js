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
                <div className="main-buttons">
                    <button 
                        onClick={() => navigate('/watches')} 
                        className="main-nav-button"
                    >
                        Browse All Watches
                    </button>
                    <button 
                        onClick={() => navigate('/productpage/1')} 
                        className="main-nav-button"
                    >
                        Go to Watch 1
                    </button>
                </div>
                <FeaturedBrands />
            </div>
        </div>
    );
}

export default Main;