import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '../../components/common/Header/Header';
import WatchCard from '../../components/common/WatchCard/WatchCard';
import LoadingSpinner from '../../components/common/LoadingSpinner/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage/ErrorMessage';
import './CategoryWatchesPage.css';

function CategoryWatchesPage() {
    const { categoryId } = useParams();
    const navigate = useNavigate();
    const [watches, setWatches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [priceSort, setPriceSort] = useState(null);
    const [popularitySort, setPopularitySort] = useState(false);
    const [categoryName, setCategoryName] = useState('');

    // Fetch category watches and name
    const fetchWatches = useCallback(async (sortParams = {}) => {
        try {
            setLoading(true);
            let url = `http://localhost:8000/watches/categories/${categoryId}/watches`;
            const params = new URLSearchParams();

            if (sortParams.sort_by_price) {
                params.append('sort_by_price', sortParams.sort_by_price);
            }
            if (sortParams.sort_by_popularity) {
                params.append('sort_by_popularity', 'desc');
            }
            if (params.toString()) {
                url += `?${params.toString()}`;
            }

            const response = await fetch(url);
            if (!response.ok) throw new Error('Failed to fetch watches');

            const data = await response.json();
            setWatches(data.map((watch) => ({ ...watch, id: watch.watch_id })));
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [categoryId]);

    const fetchCategoryName = useCallback(async () => {
        try {
            const response = await fetch('http://localhost:8000/watches/categories');
            if (!response.ok) throw new Error('Failed to fetch categories');

            const data = await response.json();
            const category = data.find((cat) => cat.category_id.toString() === categoryId);
            setCategoryName(category?.name || 'Category Watches');
        } catch (err) {
            console.error('Error fetching category name:', err);
            setCategoryName('Category Watches');
        }
    }, [categoryId]);

    useEffect(() => {
        fetchCategoryName();
        fetchWatches();
    }, [fetchCategoryName, fetchWatches]);

    const sortedWatches = useMemo(() => {
        let result = [...watches];
        if (priceSort === 'asc') {
            result.sort((a, b) => parseFloat(a.price) - parseFloat(b.price));
        } else if (priceSort === 'desc') {
            result.sort((a, b) => parseFloat(b.price) - parseFloat(a.price));
        } else if (popularitySort) {
            result.sort((a, b) => (b.reviews || 0) - (a.reviews || 0));
        }
        return result;
    }, [watches, priceSort, popularitySort]);

    const handlePriceSortClick = useCallback((sortDirection) => {
        setPriceSort((current) => (current === sortDirection ? null : sortDirection));
        setPopularitySort(false);
    }, []);

    const handlePopularitySortChange = useCallback(() => {
        setPopularitySort((current) => !current);
        setPriceSort(null);
    }, []);

    const handleWatchClick = (watchId) => {
        navigate(`/productpage/${watchId}`);
    };

    if (loading) return <LoadingSpinner />;
    if (error) return <ErrorMessage message={error} />;

    return (
        <div className="category-watches-page">
            <Header />
            <div className="watches-content">
                <h1 className="category-title">
                Explore the <span className="category-name">{categoryName}</span> Collection
                </h1>
                <div className="filter-buttons">
                    <button className="filter-button price-button">
                        <span className="price-text">Price</span>
                        <div className="price-arrows-container">
                            <div
                                className={`arrow-box ${priceSort === 'desc' ? 'active' : ''}`}
                                onClick={() => handlePriceSortClick('desc')}
                            >
                                ↑
                            </div>
                            <div
                                className={`arrow-box ${priceSort === 'asc' ? 'active' : ''}`}
                                onClick={() => handlePriceSortClick('asc')}
                            >
                                ↓
                            </div>
                        </div>
                    </button>
                    <button
                        className={`filter-button ${popularitySort ? 'active' : ''}`}
                        onClick={handlePopularitySortChange}
                    >
                        Popular
                    </button>
                </div>
                <div className="watches-grid">
                    {sortedWatches.length > 0 ? (
                        sortedWatches.map((watch) => (
                            <WatchCard key={watch.id} watch={watch} onClick={handleWatchClick} />
                        ))
                    ) : (
                        <p className="no-results">No watches available</p>
                    )}
                </div>
            </div>
        </div>
    );
}

export default CategoryWatchesPage;
