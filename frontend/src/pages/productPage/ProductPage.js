import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import './ProductPage.css';
import WatchDetails from './components/WatchDetails/WatchDetails';
import Header from '../../components/common/Header/Header';
import LoadingSpinner from '../../components/common/LoadingSpinner/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage/ErrorMessage';
function ProductPage() {
    const { watchId } = useParams();
    const [watch, setWatch] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchWatch = async () => {
            try {
                if (watchId === '-1') {
                    // Test data for watchId -1
                    setWatch({
                        name: "Test Watch",
                        reference: "TEST-123",
                        price: "1000",
                        condition: "New",
                        caseMaterial: "Stainless Steel",
                        dialColor: "Black",
                        year: "2024",
                        warrantyStatus: "Active",
                        description: "This is a test watch description",
                        imageUrl: "temp"
                    });
                } else {
                    const response = await fetch(`http://localhost:8000/watches/${watchId}`);
                    if (!response.ok) {
                        throw new Error('Watch not found');
                    }
                    const data = await response.json();
                    setWatch(data);
                }
            } catch (err) {
                setError(err.message);
                // Set default data when API fails
                setWatch({
                    name: null,
                    reference: null,
                    price: null,
                    condition: null,
                    caseMaterial: null,
                    dialColor: null,
                    year: null,
                    warrantyStatus: null,
                    description: null,
                    imageUrl: "temp"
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
                            src={watch?.imageUrl || "temp"} 
                            alt={watch?.name || "temp"} 
                            className="product-image"
                        />
                    </div>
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