import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './searchPage.css';
import Header from '../../components/common/Header/Header';
import WatchCard from '../listWatches/components/WatchCard/WatchCard';
import LoadingSpinner from '../../components/common/LoadingSpinner/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage/ErrorMessage';

function SearchPage() {
    const [watches, setWatches] = useState([]);
    const [filteredWatches, setFilteredWatches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const location = useLocation();
    const navigate = useNavigate();

    const queryParams = new URLSearchParams(location.search);
    const searchQuery = queryParams.get('q') || '';

    useEffect(() => {
        const fetchWatches = async () => {
            try {
                const response = await fetch('http://localhost:8000/watches/');
                if (!response.ok) {
                    throw new Error('Failed to fetch watches');
                }
                const data = await response.json();
                const watchesWithIds = data.map((watch) => ({
                    ...watch,
                    id: watch.watch_id,
                }));
                setWatches(watchesWithIds);

                const filtered = watchesWithIds.filter((watch) => {
                    const model = watch.model ? watch.model.toLowerCase() : '';
                    const description = watch.description ? watch.description.toLowerCase() : '';
                    return (
                        model.includes(searchQuery.toLowerCase()) || 
                        description.includes(searchQuery.toLowerCase()) 
                    );
                });
                
                setFilteredWatches(filtered);
            } catch (err) {
                console.error('Fetch error:', err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchWatches();
    }, [searchQuery]);

    const handleWatchClick = (id) => {
        navigate(`/productpage/${id}`);
    };

    if (loading) return <LoadingSpinner />;
    if (error) return <ErrorMessage message={error} />;

    return (
        <div className="search-page-container">
            <Header />
            <div className="search-results">
                <h2>Results for "{searchQuery}"</h2>
                <div className="watches-grid">
                    {filteredWatches.length > 0 ? (
                        filteredWatches.map((watch) => (
                            <WatchCard
                                key={watch.id}
                                watch={watch}
                                onClick={handleWatchClick}
                            />
                        ))
                    ) : (
                        <p>No products found for "{searchQuery}".</p>
                    )}
                </div>
            </div>
        </div>
    );
}

export default SearchPage;
