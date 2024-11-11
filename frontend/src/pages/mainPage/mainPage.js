import React from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/common/Header/Header';
import MainBanner from './components/MainBanner/MainBanner';
import BrandGrid from './components/BrandGrid/BrandGrid';
import FeaturedCollections from './components/FeaturedCollections/FeaturedCollections';
import CustomerReviews from './components/CustomerReviews/CustomerReviews';
import Footer from './components/Footer/Footer';
import './mainPage.css';

function Main() {
    const navigate = useNavigate();

    return (
        <div className="main-container">
            <Header />
            <div className="main-content">
                <MainBanner />
                <BrandGrid />
                <FeaturedCollections />
                <CustomerReviews />
            </div>
            <Footer />
        </div>
    );
}

export default Main;