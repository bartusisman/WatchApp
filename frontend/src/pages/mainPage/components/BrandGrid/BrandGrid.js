import React from 'react';
import { useNavigate } from 'react-router-dom';
import './BrandGrid.css';

const brandData = [
    { id: 1, name: 'Rolex', image: '/images/brands/rolex.png' },
    { id: 2, name: 'Omega', image: '/images/brands/omega.png' },
    { id: 3, name: 'Cartier', image: '/images/brands/cartier.png' },
    { id: 4, name: 'Patek Philippe', image: '/images/brands/patek.svg' },
    { id: 6, name: 'IWC', image: '/images/brands/iwc.png' }
];

function BrandGrid() {
    const navigate = useNavigate();

    const handleBrandClick = (brandName) => {
        navigate(`/watches?q=${encodeURIComponent(brandName)}`);
    };

    return (
        <section className="brand-grid-section">
            <h2>Popular Brands</h2>
            <div className="brand-grid">
                {brandData.map((brand) => (
                    <div 
                        key={brand.id}
                        className="brand-card"
                        onClick={() => handleBrandClick(brand.name)}
                    >
                        <div className="brand-image-container">
                            <img src={brand.image} alt={brand.name} />
                        </div>
                        <h3>{brand.name}</h3>
                    </div>
                ))}
            </div>
        </section>
    );
}

export default BrandGrid; 