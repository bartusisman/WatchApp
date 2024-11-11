import React from 'react';
import './WatchCard.css';
import { base64ToImageUrl } from '../../../../utilities/imageUtils';
import { PLACEHOLDER_WATCH_IMAGE } from '../../../../constants/images';

function WatchCard({ watch, onClick }) {
    const handleClick = () => {
        console.log('Watch data in click:', watch);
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
                <h3 className="watch-model">{watch.model}</h3>
                <p className="watch-reference">Ref. {watch.reference_number}</p>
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