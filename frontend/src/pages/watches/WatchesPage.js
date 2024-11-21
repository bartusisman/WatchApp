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
    const location = useLocation();
    const navigate = useNavigate();

    const queryParams = new URLSearchParams(location.search);
    const searchQuery = queryParams.get('q') || '';

    useEffect(() => {
        const fetchWatches = async () => {
            try {
                setLoading(true);
                let url = 'http://localhost:8000/watches';
                
                if (searchQuery.trim()) {
                    url += `/search?query=${encodeURIComponent(searchQuery.trim())}`;
                }

                const response = await fetch(url);
                if (!response.ok) {
                    throw new Error('Failed to fetch watches');
                }
                
                const data = await response.json();
                const watchesWithIds = data.map(watch => ({
                    ...watch,
                    id: watch.watch_id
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
    }, [searchQuery]);

    const handleWatchClick = (id) => {
        navigate(`/productpage/${id}`);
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
                                : "No watches available"
                            }
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}

export default WatchesPage;