import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './FeaturedCollections.css';

function FeaturedCollections() {
    const [categories, setCategories] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const response = await fetch('http://localhost:8000/watches/categories');
                if (!response.ok) {
                    throw new Error('Failed to fetch categories');
                }
                const data = await response.json();
                setCategories(data);
            } catch (error) {
                console.error('Error fetching categories:', error);
            }
        };

        fetchCategories();
    }, []);

    const handleCategoryClick = (categoryId) => {
        navigate(`/categories/${categoryId}`);
    };

    return (
        <section className="featured-collections">
            <h2>Featured Collections</h2>
            {categories.map((category) => (
                <div 
                    className="collection-section" 
                    key={category.category_id} 
                    onClick={() => handleCategoryClick(category.category_id)} // ID'yi gönderiyoruz
                    style={{ cursor: 'pointer' }}
                >
                    <h3 className="collection-title">
                        {category.name.charAt(0).toUpperCase() + category.name.slice(1)}
                    </h3>
                    <p className="collection-description">
                        {category.description}
                    </p>
                </div>
            ))}
        </section>
    );
}

export default FeaturedCollections;
