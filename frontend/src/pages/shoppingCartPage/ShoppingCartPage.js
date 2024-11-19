import React from 'react';
import { useShoppingCart } from '../../context/ShoppingCartContext';
import './ShoppingCartPage.css';
import Header from '../../components/common/Header/Header';

const ShoppingCartPage = () => {
    const { cart } = useShoppingCart();

    return (
        <div className="shopping-cart-page">
            <Header />
            <div className="shopping-cart-container">
                <h1>Your Shopping Cart</h1>
                {cart.length === 0 ? (
                    <p className="empty-cart">Your cart is empty. Add some items!</p>
                ) : (
                    <ul className="cart-item-list">
                        {cart.map((item, index) => (
                            <li key={index} className="cart-item">
                                <div className="cart-item-image-container">
                                    <img
                                        src={item.image_data || 'placeholder-image-url'}
                                        alt={item.model || "Item"}
                                        className="cart-item-image"
                                    />
                                </div>
                                <div className="cart-item-details">
                                    <h3>{item.model}</h3>
                                    <p>Price: {item.price} TL</p>
                                    <p>Quantity: 1</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
};

export default ShoppingCartPage;
