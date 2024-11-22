import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '../../components/common/Header/Header';
import WatchCard from '../../components/common/WatchCard/WatchCard';
import './CategoryWatchesPage.css';

function CategoryWatchesPage() {
    const { categoryId } = useParams();
    const navigate = useNavigate();
    const [watches, setWatches] = useState([]);
    const [categoryName, setCategoryName] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchCategoryName = async () => {
            try {
                const response = await fetch('http://localhost:8000/watches/categories');
                if (!response.ok) throw new Error('Failed to fetch categories');
                const data = await response.json();
                const category = data.find((cat) => cat.category_id.toString() === categoryId);
                setCategoryName(category?.name || 'Category Watches');
            } catch (err) {
                console.error('Error fetching categories:', err);
            }
        };

        const fetchWatches = async () => {
            try {
                const response = await fetch(`http://localhost:8000/watches/categories/${categoryId}/watches`);
                if (!response.ok) throw new Error('Failed to fetch watches');
                const data = await response.json();
                setWatches(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchCategoryName();
        fetchWatches();
    }, [categoryId]);

    const handleWatchClick = (watchId) => {
        navigate(`/productpage/${watchId}`);
    };

    if (loading) return <p>Loading...</p>;
    if (error) return <p>{error}</p>;

    return (
        <div className="category-watches-page">
            <Header />
            <div className="category-content">
                <h1 className="category-title">{categoryName}</h1>
                <div className="watches-grid">
                    {watches.map((watch) => (
                        <WatchCard key={watch.watch_id} watch={watch} onClick={handleWatchClick} />
                    ))}
                </div>
            </div>
        </div>
    );
}

export default CategoryWatchesPage;
