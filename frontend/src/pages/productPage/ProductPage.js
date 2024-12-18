import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import './ProductPage.css';
import Header from '../../components/common/Header/Header';
import LoadingSpinner from '../../components/common/LoadingSpinner/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage/ErrorMessage';
import { base64ToImageUrl } from '../../utilities/imageUtils';
import { PLACEHOLDER_WATCH_IMAGE } from '../../constants/images';
import StockDisplay from './components/StockDisplay/StockDisplay';
import { useShoppingCart } from '../../context/ShoppingCartContext';
import Reviews from './components/Reviews/Reviews';
import { useWishlist } from '../../context/WishlistContext'; // WishlistContext import

function ProductPage() {
    const { watchId } = useParams();
    const navigate = useNavigate();
    const { addToCart, cart } = useShoppingCart();
    const { wishlist, addToWishlist, removeFromWishlist } = useWishlist();

    // Kullanıcı bilgisini state'e al
    const [user, setUser] = useState(null);

    // Wishlist kontrolü için state
    const isInWishlist = wishlist.some(item => item.watch_id === parseInt(watchId));

    // Initialize watch state with proper types
    const [watch, setWatch] = useState({
        model: '',
        reference_number: '',
        case_material: '',
        dial_color: '',
        year: '',
        description: '',
        price: 0,
        warranty_status: '',
        distributor: '',
        image_data: null,
        stock: 0,
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [brandInfo, setBrandInfo] = useState({ brand: '', model: '' });
    const [averageRating, setAverageRating] = useState(0);

    // Kullanıcı bilgisi LocalStorage'dan alınıyor
    useEffect(() => {
        const storedUser = JSON.parse(localStorage.getItem('user'));
        setUser(storedUser);
    }, []);

    useEffect(() => {
        const fetchWatch = async () => {
            try {
                if (watchId === '-1') {
                    setWatch({
                        model: "Test Watch",
                        reference_number: "TEST-123",
                        case_material: "Steel",
                        dial_color: "Black",
                        year: 2024,
                        description: "This is a test watch description",
                        price: 1000, // Changed from string to number
                        warranty_status: "Under Warranty",
                        distributor: "Official Dealer",
                        image_data: null,
                        stock: 10,
                    });
                } else {
                    const response = await fetch(`http://localhost:8000/watches/${watchId}`, {
                        headers: {
                            'Cache-Control': 'no-cache, no-store, must-revalidate',
                            'Pragma': 'no-cache',
                            'Expires': '0'
                        }
                    });
                    
                    if (!response.ok) {
                        throw new Error(`Failed to fetch watch (Status: ${response.status})`);
                    }
                    const data = await response.json();
                    const parsedData = {
                        ...data,
                        price: parseFloat(data.price),
                        stock: parseInt(data.stock, 10)
                    };
                    setWatch(parsedData);
                }
            } catch (err) {
                setError(err.message);
                console.error('Error fetching watch:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchWatch();
        
        // Refresh data periodically and on visibility change
        const refreshInterval = setInterval(fetchWatch, 30000);
        
        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible') {
                fetchWatch();
            }
        };
        
        document.addEventListener('visibilitychange', handleVisibilityChange);
        
        return () => {
            clearInterval(refreshInterval);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, [watchId]);

    useEffect(() => {
        const fetchBrandInfo = async () => {
            try {
                const response = await fetch(`http://localhost:8000/watches/getBrandAndModel/${watchId}`);
                if (!response.ok) throw new Error('Failed to fetch brand info');
                const data = await response.json();
                setBrandInfo(data);
            } catch (error) {
                console.error('Error fetching brand info:', error);
            }
        };

        fetchBrandInfo();
    }, [watchId]);

    useEffect(() => {
        const fetchReviews = async () => {
            try {
                const response = await fetch(`http://localhost:8000/reviews/watch/${watchId}`);
                if (!response.ok) throw new Error("Failed to fetch reviews");

                const reviews = await response.json();
                if (reviews.length > 0) {
                    const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
                    setAverageRating((totalRating / reviews.length).toFixed(1));
                }
            } catch (err) {
                console.error("Error fetching reviews:", err);
            }
        };

        fetchReviews();
    }, [watchId]);

    const handleBuyNow = () => {
        if (!watch.stock) {
            alert("This item is out of stock!");
            return;
        }

        // Create cart item object
        const cartItem = {
            watch_id: watchId,
            model: watch.model,
            reference_number: watch.reference_number,
            price: parseFloat(watch.price),
            image_data: watch.image_data,
            quantity: 1,
            stock: watch.stock
        };
        
        try {
            // Add to cart if not already in cart
            if (!isInCart()) {
                addToCart(cartItem);
            }
            // Navigate to cart page
            navigate('/cart');
        } catch (error) {
            console.error('Error adding item to cart:', error);
            alert('Failed to add item to cart. Please try again.');
        }
    };
    
    const handleAddToCart = () => {
        if (!watch.stock) {
            alert("Sorry, this item is out of stock!");
            return;
        }

        const cartItem = {
            watch_id: watchId,
            model: watch.model,
            reference_number: watch.reference_number,
            price: parseFloat(watch.price),
            image_data: watch.image_data,
            quantity: 1,
            stock: watch.stock
        };
        
        try {
            addToCart(cartItem);
            alert('Item added to cart successfully!');
        } catch (error) {
            console.error('Error adding item to cart:', error);
            alert('Failed to add item to cart. Please try again.');
        }
    };

    const handleWishlistToggle = async () => {
        try {
            if (isInWishlist) {
                await removeFromWishlist(watchId);
            } else {
                await addToWishlist(watchId);
            }
        } catch (error) {
            console.error('Wishlist toggle error:', error);
            alert('Failed to update wishlist. Please try again.');
        }
    };
    
    const isInCart = () => {
        return cart.some(item => item.watch_id.toString() === watchId.toString());
    };

    if (loading) return <LoadingSpinner />;
    if (error) return <ErrorMessage message={error} />;

    return (
        <div className="product-page">
            <Header />
            <div className="product-content">
                <div className="product-container">
                    <div className="product-left">
                        <div className="image-container">
                            <img 
                                src={watch.image_data ? base64ToImageUrl(watch.image_data) : PLACEHOLDER_WATCH_IMAGE} 
                                alt={watch.model || "Watch"} 
                                className="product-image"
                            />
                        </div>
                        <StockDisplay stock={watch.stock} />
                        <div className="product-description">
                            <h3>Description</h3>
                            <p>{watch.description || "No description available"}</p>
                        </div>
                    </div>
                    <div className="product-right">
                        <div className="product-header">
                            <span className="brand-name">{brandInfo.brand}</span>
                            <h1>{watch.model || "Unknown Model"}</h1>
                            <p className="reference">Ref. {watch.reference_number || "N/A"}</p>
                        </div>

                        <div className="product-price">
                            <h2>{watch.price?.toLocaleString() || 0} TL</h2>
                        </div>

                        <div className="average-rating">
                            <span className="rating-label">Average Rating:</span>
                            <span className="rating-value">{averageRating} / 5</span>
                        </div>

                        <div className="product-details">
                            <div className="detail-row">
                                <span className="detail-label">Distributor</span>
                                <span className="detail-value">{watch.distributor || "N/A"}</span>
                            </div>
                            <div className="detail-row">
                                <span className="detail-label">Case Material</span>
                                <span className="detail-value">{watch.case_material || "N/A"}</span>
                            </div>
                            <div className="detail-row">
                                <span className="detail-label">Dial Color</span>
                                <span className="detail-value">{watch.dial_color || "N/A"}</span>
                            </div>
                            <div className="detail-row">
                                <span className="detail-label">Year</span>
                                <span className="detail-value">{watch.year || "N/A"}</span>
                            </div>
                            <div className="detail-row">
                                <span className="detail-label">Warranty Status</span>
                                <span className="detail-value">{watch.warranty_status || "N/A"}</span>
                            </div>
                        </div>

                        <div className="product-actions">
                            <button 
                                className="buy-button" 
                                onClick={handleBuyNow}
                                disabled={!watch.stock}
                            >
                                <img src="/images/mainPage/cashIcon.png" alt="Cash" className="button-icon" />
                                <span>Buy Now</span>
                            </button>
                            <button 
                                className={`make-offer-button ${isInCart() ? 'in-cart' : ''}`}
                                onClick={() => isInCart() ? navigate('/cart') : handleAddToCart()}
                                disabled={!watch.stock}
                            >
                                <img src="/images/mainPage/cartPic.png" alt="Cart" className="button-icon" />
                                <span>{isInCart() ? 'View in Cart' : 'Add to Cart'}</span>
                            </button>
                            <button
                                onClick={handleWishlistToggle}
                                disabled={!user} // Kullanıcı giriş yapmamışsa buton devre dışı
                                className={`wishlist-button ${isInWishlist ? 'in-wishlist' : ''}`}
                            >
                                {isInWishlist ? 'Remove from Wishlist' : 'Add to Wishlist'}
                            </button>
                        </div>
                    </div>
                </div>
                <div className="reviews-section">
                    <div className="reviews-container">
                        <Reviews watchId={watchId} />
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ProductPage;

