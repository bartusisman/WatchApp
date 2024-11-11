import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import WatchCard from '../../../listWatches/components/WatchCard/WatchCard';
import './FeaturedCollections.css';

function FeaturedCollections() {
    const [collections, setCollections] = useState({
        mens: [],
        womens: [],
        used: []
    });
    const navigate = useNavigate();

    useEffect(() => {
        const fetchFeaturedWatches = async () => {
            try {
                const response = await fetch('http://localhost:8000/watches/featured');
                if (!response.ok) {
                    throw new Error('Failed to fetch featured watches');
                }
                const data = await response.json();
                setCollections({
                    mens: data.filter(watch => watch.category === 'mens').slice(0, 3),
                    womens: data.filter(watch => watch.category === 'womens').slice(0, 3),
                    used: data.filter(watch => watch.condition === 'used').slice(0, 3)
                });
            } catch (error) {
                console.error('Error fetching featured watches:', error);
            }
        };

        fetchFeaturedWatches();
    }, []);

    const handleWatchClick = (watchId) => {
        navigate(`/productpage/${watchId}`);
    };

    return (
        <section className="featured-collections">
            <h2>Featured Collections</h2>
            
            <div className="collection-section">
                <h3>Men's Watches</h3>
                <div className="watches-row">
                    {collections.mens.map(watch => (
                        <WatchCard
                            key={watch.watch_id}
                            watch={watch}
                            onClick={handleWatchClick}
                        />
                    ))}
                </div>
            </div>

            <div className="collection-section">
                <h3>Women's Watches</h3>
                <div className="watches-row">
                    {collections.womens.map(watch => (
                        <WatchCard
                            key={watch.watch_id}
                            watch={watch}
                            onClick={handleWatchClick}
                        />
                    ))}
                </div>
            </div>

            <div className="collection-section">
                <h3>Pre-Owned Watches</h3>
                <div className="watches-row">
                    {collections.used.map(watch => (
                        <WatchCard
                            key={watch.watch_id}
                            watch={watch}
                            onClick={handleWatchClick}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}

export default FeaturedCollections; 