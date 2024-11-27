import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './MainBanner.css';

const bannerImages = [
    { 
        url: '/images/banner1.png', 
        title: 'Luxury Collection',
        searchQuery: 'luxury' // Search term for luxury watches
    },
    { 
        url: '/images/banner2.png', 
        title: 'Sport Watches',
        searchQuery: 'sport' // Search term for sport watches
    },
    { 
        url: '/images/banner3.png', 
        title: 'Classic Timepieces',
        searchQuery: 'classic' // Search term for classic watches
    }
];

function MainBanner() {
    const [currentSlide, setCurrentSlide] = useState(0);
    const navigate = useNavigate();

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % bannerImages.length);
        }, 5000);
        return () => clearInterval(timer);
    }, []); 

    const handleExploreClick = () => {
        const currentBanner = bannerImages[currentSlide];
        navigate(`/watches?q=${encodeURIComponent(currentBanner.searchQuery)}`);
    };

    return (
        <div className="main-banner">
            {bannerImages.map((banner, index) => (
                <div 
                    key={index}
                    className={`banner-slide ${index === currentSlide ? 'active' : ''}`}
                    style={{ backgroundImage: `url(${banner.url})` }}
                >
                    <div className="banner-content">
                        <h1>{banner.title}</h1>
                        <button 
                            className="explore-button"
                            onClick={handleExploreClick}
                        >
                            Explore Now
                        </button>
                    </div>
                </div>
            ))}
            <div className="banner-dots">
                {bannerImages.map((_, index) => (
                    <button 
                        key={index}
                        className={`dot ${index === currentSlide ? 'active' : ''}`}
                        onClick={() => setCurrentSlide(index)}
                    />
                ))}
            </div>
        </div>
    );
}

export default MainBanner; 