import React from 'react';
import Header from '../../components/common/Header/Header';
import MainBanner from './components/MainBanner/MainBanner';
import BrandGrid from './components/BrandGrid/BrandGrid';
import FeaturedCollections from './components/FeaturedCollections/FeaturedCollections';
import CustomerReviews from './components/CustomerReviews/CustomerReviews';
import Footer from './components/Footer/Footer';
import './mainPage.css';

function MainPage() {
    return (
        <div className="main-container">
            <Header />
            <div className="scrollable-container">
                <div className="content-wrapper">
                    <MainBanner />
                    <BrandGrid />
                    <FeaturedCollections />
                    <CustomerReviews />
                    <Footer />
                </div>
            </div>
        </div>
    );
}

export default MainPage;