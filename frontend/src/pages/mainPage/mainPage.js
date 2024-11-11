import React from 'react';
import Header from '../../components/common/Header/Header';
import MainBanner from './components/MainBanner/MainBanner';
import BrandGrid from './components/BrandGrid/BrandGrid';
import FeaturedCollections from './components/FeaturedCollections/FeaturedCollections';
import CustomerReviews from './components/CustomerReviews/CustomerReviews';
import Footer from './components/Footer/Footer';
import './mainPage.css';

function Main() {

    return (
        <div className="main-container">
            <Header />
            <main className="main-content">
                <MainBanner />
                <BrandGrid />
                <FeaturedCollections />
                <CustomerReviews />
            </main>
            <Footer />
        </div>
    );
}

export default Main;