import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import WatchCard from '../../../listWatches/components/WatchCard/WatchCard';
import './FeaturedCollections.css';

function FeaturedCollections() {
    const [collections, setCollections] = useState({
        chronograph: [],
        dress: [],
        aviation: [],
        luxury: [],
        vintage: [],
        sports: []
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
                    chronograph: data.filter(watch => watch.category === 'chronograph').slice(0, 3),
                    dress: data.filter(watch => watch.category === 'dress').slice(0, 3),
                    aviation: data.filter(watch => watch.category === 'aviation').slice(0, 3),
                    luxury: data.filter(watch => watch.category === 'luxury').slice(0, 3),
                    vintage: data.filter(watch => watch.category === 'vintage').slice(0, 3),
                    sports: data.filter(watch => watch.category === 'sports').slice(0, 3)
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

    const collectionDescriptions = {
        chronograph: "Watches with stopwatch functionality, often used for timing events.",
        dress: "Elegant watches typically worn with formal attire.",
        aviation: "Watches inspired by aviation, often with additional dials and visibility features.",
        luxury: "High-end watches known for their craftsmanship and brand prestige.",
        vintage: "Classic watches with timeless designs, often from earlier decades.",
        sports: "Watches designed for sports and active use, durable and functional."
    };

    return (
        <section className="featured-collections">
            <h2>Featured Collections</h2>
            
            {Object.entries(collections).map(([category, watches]) => (
                <div className="collection-section" key={category}>
                    <div className="collection-header">
                        <h3 className="collection-title">
                            {category.charAt(0).toUpperCase() + category.slice(1)}
                        </h3>
                        <p className="collection-description">
                            {collectionDescriptions[category]}
                        </p>
                    </div>
                    <div className="watches-row">
                        {watches.map(watch => (
                            <WatchCard
                                key={watch.watch_id}
                                watch={watch}
                                onClick={handleWatchClick}
                            />
                        ))}
                    </div>
                </div>
            ))}
        </section>
    );
}

export default FeaturedCollections; 