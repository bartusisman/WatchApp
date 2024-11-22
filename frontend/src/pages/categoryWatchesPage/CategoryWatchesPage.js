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
    const [sortOption, setSortOption] = useState(''); // Sorting option state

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
                setLoading(true);
        
                const response = await fetch(`http://localhost:8000/watches/categories/${categoryId}/watches`);
                if (!response.ok) throw new Error('Failed to fetch watches');
                const data = await response.json();
        
                // Apply sorting logic on the frontend
                let sortedData = [...data];
                if (sortOption === 'price_asc') {
                    sortedData.sort((a, b) => parseFloat(a.price) - parseFloat(b.price));
                } else if (sortOption === 'price_desc') {
                    sortedData.sort((a, b) => parseFloat(b.price) - parseFloat(a.price));
                } else if (sortOption === 'popularity') {
                    sortedData.sort((a, b) => b.reviews - a.reviews); // Assuming `reviews` field for popularity
                }
        
                setWatches(sortedData);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        
        

        fetchCategoryName();
        fetchWatches();
    }, [categoryId, sortOption]); // Refetch watches when sortOption changes

    const handleWatchClick = (watchId) => {
        navigate(`/productpage/${watchId}`);
    };

    const handleSortChange = (e) => {
        setSortOption(e.target.value); // Update sort option state
    };

    if (loading) return <p>Loading...</p>;
    if (error) return <p>{error}</p>;

    return (
        <div className="category-watches-page">
            <Header />
            <div className="category-content">
                <h1 className="category-title">{categoryName}</h1>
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
                    {watches.map((watch) => (
                        <WatchCard key={watch.watch_id} watch={watch} onClick={handleWatchClick} />
                    ))}
                </div>
            </div>
        </div>
    );
}

export default CategoryWatchesPage;
