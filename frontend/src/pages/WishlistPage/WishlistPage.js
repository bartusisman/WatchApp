import React, { useEffect, useState } from 'react';
import { useWishlist } from '../../context/WishlistContext';
import './WishlistPage.css';
import Header from '../../components/common/Header/Header';
import { useNavigate } from 'react-router-dom';
import { base64ToImageUrl } from '../../utilities/imageUtils';
import { PLACEHOLDER_WATCH_IMAGE } from '../../constants/images';

const WishlistPage = () => {
    const { wishlist, removeFromWishlist, fetchWishlist} = useWishlist();
    const [watchDetails, setWatchDetails] = useState({});
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    // Sayfa yüklendiğinde fetchWishlist'i çağır
    useEffect(() => {
        const refreshWishlist = async () => {
            setLoading(true); // Veriler yüklenirken loading durumunu göster
            await fetchWishlist();
            setLoading(false); // Veriler yüklendiğinde loading durumunu kaldır
        };

        refreshWishlist();
    }, []); // Bu efekt yalnızca sayfa ilk kez yüklendiğinde çalışır

    // Watch detaylarını fetch eden fonksiyon
    useEffect(() => {
        const fetchWatchDetails = async () => {
            if (!wishlist?.length) {
                setWatchDetails({});
                setLoading(false);
                return;
            }

            const details = {};
            const fetchPromises = wishlist.map(async (item) => {
                try {
                    const response = await fetch(`http://localhost:8000/watches/${item.watch_id}`);
                    if (!response.ok) throw new Error('Failed to fetch watch details');
                    const data = await response.json();
                    details[item.watch_id] = data;
                } catch (error) {
                    console.error('Error fetching watch details:', error);
                }
            });

            await Promise.all(fetchPromises);
            setWatchDetails(details);
            setLoading(false);
        };

        fetchWatchDetails();
    }, [wishlist]);

    const handleRemove = async (watch_id) => {
        const updatedWishlist = await removeFromWishlist(watch_id);

        // Güncel wishlist'e göre detayları yeniden yükle
        const updatedDetails = {};
        const fetchPromises = updatedWishlist.map(async (item) => {
            try {
                const response = await fetch(`http://localhost:8000/watches/${item.watch_id}`);
                if (!response.ok) throw new Error('Failed to fetch watch details');
                const data = await response.json();
                updatedDetails[item.watch_id] = data;
            } catch (error) {
                console.error('Error fetching watch details:', error);
            }
        });

        await Promise.all(fetchPromises);
        setWatchDetails(updatedDetails); // Detayları güncelle
    };
    
    const goToProductPage = (watch_id) => {
        navigate(`/productpage/${watch_id}`);
    };

    return (
        <div className="wishlist-page">
            <Header />
            <div className="wishlist-container">
                <h1>Your Wishlist</h1>
                {loading ? (
                    <p className="loading">Loading your wishlist...</p>
                ) : wishlist.length === 0 ? (
                    <p className="empty-wishlist">Your wishlist is empty. Start adding your favorite watches!</p>
                ) : (
                    <div className="wishlist-items-grid">
                        {wishlist.map((item) => {
                            const details = watchDetails[item.watch_id] || {};
                            return (
                                <div key={item.watch_id} className="wishlist-item-card">
                                    <div
                                        className="wishlist-item-image-container"
                                        onClick={() => goToProductPage(item.watch_id)}
                                    >
                                        <img
                                            src={details.image_data ? base64ToImageUrl(details.image_data) : PLACEHOLDER_WATCH_IMAGE}
                                            alt={details.model || 'Watch'}
                                            className="wishlist-item-image"
                                        />
                                    </div>
                                    <div className="wishlist-item-info">
                                        <h3 className="wishlist-item-title">{details.model || 'Unknown Model'}</h3>
                                        <p className="wishlist-item-reference">Ref: {details.reference_number || 'N/A'}</p>
                                    </div>
                                    <button
                                        onClick={() => handleRemove(item.watch_id)}
                                        className="wishlist-remove-button"
                                    >
                                        Remove
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default WishlistPage;
