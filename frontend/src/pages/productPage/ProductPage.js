import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import './ProductPage.css';
import WatchDetails from './components/WatchDetails/WatchDetails';
import Header from '../../components/common/Header/Header';
import LoadingSpinner from '../../components/common/LoadingSpinner/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage/ErrorMessage';
import { base64ToImageUrl } from '../../utilities/imageUtils';
import { PLACEHOLDER_WATCH_IMAGE } from '../../constants/images';
import StockDisplay from './components/StockDisplay/StockDisplay';
import { useShoppingCart } from '../../context/ShoppingCartContext';
import Reviews from './components/Reviews/Reviews';


function ProductPage() {
    const { watchId } = useParams();
    const navigate = useNavigate();
    const { addToCart } = useShoppingCart();

    const [watch, setWatch] = useState({
        model: null,
        reference_number: null,
        case_material: null,
        dial_color: null,
        year: null,
        description: null,
        price: null,
        warranty_status: null,
        distributor: null,
        image_data: null,
        stock: 0,
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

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
                        price: "1000",
                        warranty_status: "Under Warranty",
                        distributor: "Official Dealer",
                        image_data: null,
                        stock: 10,
                    });
                } else {
                    const response = await fetch(`http://localhost:8000/watches/${watchId}`);
                    if (!response.ok) {
                        throw new Error(`Failed to fetch watch (Status: ${response.status})`);
                    }
                    const data = await response.json();
                    console.log('Fetched watch data:', data);
                    setWatch(data);
                }
            } catch (err) {
                setError(err.message);
                setWatch({
                    model: null,
                    reference_number: null,
                    price: null,
                    case_material: null,
                    dial_color: null,
                    year: null,
                    warranty_status: null,
                    description: null,
                    image_data: "temp",
                    stock: 0,
                });
            } finally {
                setLoading(false);
            }
        };

        fetchWatch();
    }, [watchId]);

    const handleBuyNow = () => {
        const token = localStorage.getItem("token"); 
        if (token) {
            navigate("/mockPayment"); 
        } else {
            alert("Please log in before proceeding to payment."); 
            localStorage.setItem("redirectAfterLogin", `/productpage/${watchId}`); 
            navigate("/login"); 
        }
    };
    

    if (loading) return <LoadingSpinner />;
    if (error) return <ErrorMessage message={error} />;

    return (
        <div className="product-page">
            <Header />
            <div className="product-container">
                <div className="product-left">
                    <div className="image-container">
                        <img 
                            src={watch?.image_data ? base64ToImageUrl(watch.image_data) : PLACEHOLDER_WATCH_IMAGE} 
                            alt={watch?.model || "Watch"} 
                            className="product-image"
                        />
                    </div>
                    <StockDisplay stock={watch?.stock || 0} />
                    <div className="product-description">
                        <h3>Description</h3>
                        <p>{watch?.description || "temp"}</p>
                    </div>
                </div>
                <div className="product-right">
                    <div className="product-header">
                        <h1>{watch?.model || "temp"}</h1>
                        <p className="reference">Ref. {watch?.reference_number || "temp"}</p>
                    </div>

                    <div className="product-price">
                        <h2>{watch?.price || "temp"} TL</h2>
                    </div>

                    <div className="product-details">
                        <div className="detail-row">
                            <span className="detail-label">Distributor</span>
                            <span className="detail-value">{watch?.distributor || "temp"}</span>
                        </div>
                        <div className="detail-row">
                            <span className="detail-label">Case Material</span>
                            <span className="detail-value">{watch?.case_material || "temp"}</span>
                        </div>
                        <div className="detail-row">
                            <span className="detail-label">Dial Color</span>
                            <span className="detail-value">{watch?.dial_color || "temp"}</span>
                        </div>
                        <div className="detail-row">
                            <span className="detail-label">Year</span>
                            <span className="detail-value">{watch?.year || "temp"}</span>
                        </div>
                        <div className="detail-row">
                            <span className="detail-label">Warranty Status</span>
                            <span className="detail-value">{watch?.warranty_status || "temp"}</span>
                        </div>
                    </div>

                    <div className="product-actions">
                        <button className="buy-button" onClick={handleBuyNow}>
                            <img src="/images/mainPage/cashIcon.png" alt="Cash" className="button-icon" />
                            <span>Buy Now</span>
                        </button>
                        <button className="make-offer-button">
                            <img src="/images/mainPage/cartPic.png" alt="Cart" className="button-icon" />
                            <span>Add to Cart</span>
                        </button>
                    </div>
                </div>
            </div>
            {/* Reviews Bölümü */}
        <div className="reviews-section">
            <Reviews watchId={watchId} />
        </div>

        </div>
    );
}

export default ProductPage;

