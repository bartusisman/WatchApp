import React, { useState, useEffect } from 'react';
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
    const [sortOption, setSortOption] = useState(''); // State for selected sort option
    const location = useLocation();
    const navigate = useNavigate();

    const queryParams = new URLSearchParams(location.search);
    const searchQuery = queryParams.get('q') || '';

    useEffect(() => {
        const fetchWatches = async () => {
            try {
                setLoading(true);

                let url = 'http://localhost:8000/watches';
                const params = new URLSearchParams();

                // Add search query if exists
                if (searchQuery.trim()) {
                    params.append('query', searchQuery.trim());
                }

                // Add sort parameters
                if (sortOption) {
                    if (sortOption === 'price_asc') {
                        params.append('sort_by_price', 'asc');
                    } else if (sortOption === 'price_desc') {
                        params.append('sort_by_price', 'desc');
                    } else if (sortOption === 'popularity') {
                        params.append('sort_by', 'desc');
                    }
                }

                // Append parameters to URL if they exist
                const queryString = params.toString();
                if (queryString) {
                    url += `${searchQuery.trim() ? '/search?' : '/filter?'}${queryString}`;
                }

                const response = await fetch(url);
                if (!response.ok) {
                    throw new Error('Failed to fetch watches');
                }

                const data = await response.json();
                const watchesWithIds = data.map(watch => ({
                    ...watch,
                    id: watch.watch_id,
                }));

                setWatches(watchesWithIds);
            } catch (err) {
                console.error('Fetch error:', err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchWatches();
    }, [sortOption, searchQuery]); // Refetch data when sorting option or search query changes

    const handleWatchClick = (id) => {
        navigate(`/productpage/${id}`);
    };

    const handleSortChange = (e) => {
        setSortOption(e.target.value); // Update the selected sort option
    };

    if (loading) return <LoadingSpinner />;
    if (error) return <ErrorMessage message={error} />;

    return (
        <div className="watches-page-container">
            <Header />
            <div className="watches-content">
                {searchQuery && (
                    <h2>Search Results for "{searchQuery}"</h2>
                )}
                <div className="sort-dropdown">
                    <label htmlFor="sort">Sort By:</label>
                    <select id="sort" value={sortOption} onChange={handleSortChange}>
                        <option value="">None</option>
                        <option value="price_asc">Price: Low to High</option>
                        <option value="price_desc">Price: High to Low</option>
                        <option value="popularity">Popularity</option>
                    </select>
                </div>
                <div className="watches-grid">
                    {watches.length > 0 ? (
                        watches.map((watch) => (
                            <WatchCard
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

export default WatchesPage;
