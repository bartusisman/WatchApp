import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './ListWatches.css';
import Header from '../../components/common/Header/Header';
import WatchCard from './components/WatchCard/WatchCard';
import LoadingSpinner from '../../components/common/LoadingSpinner/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage/ErrorMessage';

function ListWatches() {
    const [watches, setWatches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchWatches = async () => {
            try {
                const response = await fetch('http://localhost:8000/watches/');
                if (!response.ok) {
                    throw new Error('Failed to fetch watches');
                }
                const data = await response.json();
                console.log('Raw watch data:', data);
                const watchesWithIds = data.map(watch => ({
                    ...watch,
                    id: watch.watch_id
                }));
                console.log('Processed watches:', watchesWithIds);
                setWatches(watchesWithIds);
            } catch (err) {
                console.error('Fetch error:', err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchWatches();
    }, []);

    const handleWatchClick = (id) => {
        console.log('Navigating to watch:', id);
        navigate(`/productpage/${id}`);
    };

    if (loading) return <LoadingSpinner />;
    if (error) return <ErrorMessage message={error} />;

    return (
        <div className="list-watches-container">
            <Header />
            <div className="list-watches-page">
                <div className="watches-grid">
                    {watches.map((watch) => (
                        <WatchCard
                            key={watch.id}
                            watch={watch}
                            onClick={handleWatchClick}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}

export default ListWatches; 