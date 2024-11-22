import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import WatchCard from '../../components/common/WatchCard/WatchCard';

function CategoryWatchesPage() {
    const { categoryId } = useParams();
    const navigate = useNavigate();
    const [watches, setWatches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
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
        fetchWatches();
    }, [categoryId]);

    const handleWatchClick = (watchId) => {
        navigate(`/productpage/${watchId}`);
    };

    if (loading) return <p>Loading...</p>;
    if (error) return <p>{error}</p>;

    return (
        <div className="category-watches">
            {watches.map((watch) => (
                <WatchCard key={watch.watch_id} watch={watch} onClick={handleWatchClick} />
            ))}
        </div>
    );
}

export default CategoryWatchesPage;
