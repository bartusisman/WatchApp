import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import './ProductPage.css';
import WatchDetails from './components/WatchDetails/WatchDetails';
import Header from '../../components/common/Header/Header';
import LoadingSpinner from '../../components/common/LoadingSpinner/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage/ErrorMessage';
import { base64ToImageUrl } from '../../utilities/imageUtils';
import { PLACEHOLDER_WATCH_IMAGE } from '../../constants/images';
import StockDisplay from './components/StockDisplay/StockDisplay';

function ProductPage() {
    const { watchId } = useParams();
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
        image_data: null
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
                        image_data: null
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
                // Set default data when API fails
                setWatch({
                    model: null,
                    reference_number: null,
                    price: null,
                    case_material: null,
                    dial_color: null,
                    year: null,
                    warranty_status: null,
                    description: null,
                    image_data: "temp"
                });
            } finally {
                setLoading(false);
            }
        };

        fetchWatch();
    }, [watchId]);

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
                <WatchDetails watch={watch} />
            </div>
        </div>
    );
}

export default ProductPage;