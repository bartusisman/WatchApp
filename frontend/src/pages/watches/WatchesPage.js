import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import './WatchesPage.css';
import Header from '../../components/common/Header/Header';
import WatchCard from '../../components/common/WatchCard/WatchCard';
import LoadingSpinner from '../../components/common/LoadingSpinner/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage/ErrorMessage';

function WatchesPage() {
    const [watches, setWatches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [priceSort, setPriceSort] = useState(null);
    const [popularitySort, setPopularitySort] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();

    const queryParams = new URLSearchParams(location.search);
    const searchQuery = queryParams.get('q') || '';

    // Memoize the sorted watches to prevent unnecessary re-calculations
    const sortedWatches = useMemo(() => {
        if (!watches.length) return [];
        
        let result = [...watches];
        
        if (searchQuery.trim()) {
            if (priceSort === 'asc') {
                return result.sort((a, b) => parseFloat(a.price) - parseFloat(b.price));
            } else if (priceSort === 'desc') {
                return result.sort((a, b) => parseFloat(b.price) - parseFloat(a.price));
            } else if (popularitySort) {
                return result.sort((a, b) => (b.reviews?.length || 0) - (a.reviews?.length || 0));
            }
        }
        return result;
    }, [watches, priceSort, popularitySort, searchQuery]);

    // Optimize fetch function
    const fetchWatches = useCallback(async (sortParams = {}) => {
        try {
            setLoading(true);
            let url = 'http://localhost:8000/watches';
            const params = new URLSearchParams();

            if (searchQuery.trim()) {
                params.append('query', searchQuery.trim());
                url += `/search?${params.toString()}`;
            } else {
                if (sortParams.sort_by_popularity) {
                    url += '/popular';
                    params.append('sort_by', 'desc');
                } else {
                    url += '/filter';
                    if (sortParams.sort_by_price) {
                        params.append('sort_by_price', sortParams.sort_by_price);
                    }
                }
                if (params.toString()) {
                    url += `?${params.toString()}`;
                }
            }

            const response = await fetch(url, {
                headers: {
                    'Cache-Control': 'no-cache, no-store, must-revalidate',
                    'Pragma': 'no-cache',
                    'Expires': '0'
                }
            });
            
            if (!response.ok) throw new Error('Failed to fetch watches');
            
            const data = await response.json();
            setWatches(data.map(watch => ({
                ...watch,
                id: watch.watch_id,
            })));
        } catch (err) {
            console.error('Fetch error:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [searchQuery]);

    // Initial fetch when search query changes
    useEffect(() => {
        fetchWatches();
    }, [fetchWatches]);

    // Optimize handlers
    const handlePriceSortClick = useCallback((sortDirection) => {
        setPriceSort(current => current === sortDirection ? null : sortDirection);
        setPopularitySort(false);
        
        if (!searchQuery.trim()) {
            fetchWatches({
                sort_by_price: priceSort === sortDirection ? null : sortDirection
            });
        }
    }, [fetchWatches, priceSort, searchQuery]);

    const handlePopularitySortChange = useCallback(() => {
        setPopularitySort(current => !current);
        setPriceSort(null);

        if (!searchQuery.trim()) {
            fetchWatches({
                sort_by_popularity: true
            });
        }
    }, [fetchWatches, searchQuery]);

    const handleWatchClick = (id) => {
        navigate(`/productpage/${id}`);
    };

    // Memoize the WatchCard component
    const MemoizedWatchCard = useMemo(() => React.memo(WatchCard), []);

    if (loading) return <LoadingSpinner />;
    if (error) return <ErrorMessage message={error} />;

    return (
        <div className="watches-page-container">
            <Header />
            <div className="watches-content">
                {searchQuery && <h2>Search Results for "{searchQuery}"</h2>}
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
                            <MemoizedWatchCard
                                key={watch.id}
                                watch={watch}
                                onClick={handleWatchClick}
                            />
                        ))
                    ) : (
                        <p className="no-results">
                            {searchQuery
                                ? `No watches found matching "${searchQuery}"`
                                : 'No watches available'}
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}

// Memoize the entire WatchesPage component
export default React.memo(WatchesPage);
