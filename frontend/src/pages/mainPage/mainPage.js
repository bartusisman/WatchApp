import React from 'react';
import Header from './components/Header/Header';
import FeaturedBrands from './components/FeaturedBrands/FeaturedBrands';
import './mainPage.css';

function Main() {
    return (
        <div className="main-container">
            <Header />
            <div className="main-content">
                <FeaturedBrands />
                {/* Other components will go here */}
            </div>
        </div>
    );
}

export default Main;