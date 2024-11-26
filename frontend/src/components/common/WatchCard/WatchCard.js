import React, { useState, useEffect } from 'react';
import './WatchCard.css';
import { base64ToImageUrl } from '../../../utilities/imageUtils';
import { PLACEHOLDER_WATCH_IMAGE } from '../../../constants/images';

function WatchCard({ watch, onClick }) {
    const [brandInfo, setBrandInfo] = useState({ brand: '', model: '' });

    useEffect(() => {
        const fetchBrandInfo = async () => {
            try {
                const response = await fetch(`http://localhost:8000/watches/getBrandAndModel/${watch.watch_id}`);
                if (!response.ok) throw new Error('Failed to fetch brand info');
                const data = await response.json();
                setBrandInfo(data);
            } catch (error) {
                console.error('Error fetching brand info:', error);
            }
        };

        fetchBrandInfo();
    }, [watch.watch_id]);

    const handleClick = () => {
        const watchId = watch.watch_id;
        if (watchId) {
            onClick(watchId);
        } else {
            console.error('No ID found for watch:', watch);
        }
    };

    return (
        <div 
            className="watch-card" 
            onClick={handleClick}
            role="button"
            tabIndex={0}
        >
            <div className="watch-image-container">
                <img 
                    src={watch.image_data ? base64ToImageUrl(watch.image_data) : PLACEHOLDER_WATCH_IMAGE}
                    alt={watch.model}
                    className="watch-image"
                />
                <button className="favorite-button" onClick={(e) => e.stopPropagation()}>
                    <img src="/images/mainPage/heartIcon.png" alt="Favorite" />
                </button>
            </div>
            <div className="watch-info">
                <div className="watch-header">
                    <h3 className="watch-model">{watch.model}</h3>
                    <span className="watch-brand">{brandInfo.brand}</span>
                    <p className="watch-reference">Ref. {watch.reference_number}</p>
                </div>
                <div className="watch-price-container">
                    <span className="watch-price">{watch.price} TL</span>
                    <span className="shipping-info">
                        {watch.shipping_cost ? `+${watch.shipping_cost} TL shipping` : 'Free Shipping'}
                    </span>
                </div>
            </div>
        </div>
    );
}

export default WatchCard; 