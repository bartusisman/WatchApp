import React from 'react';
import { useShoppingCart } from '../../../context/ShoppingCartContext';
import { base64ToImageUrl } from '../../../utilities/imageUtils';
import { PLACEHOLDER_WATCH_IMAGE } from '../../../constants/images';
import './cartItem.css';

const CartItem = ({ item }) => {
    const { updateItemQuantity, removeFromCart } = useShoppingCart();

    const handleQuantityChange = (change) => {
        const newQuantity = (item.quantity || 1) + change;
        if (newQuantity >= 1) {
            updateItemQuantity(item.watch_id, newQuantity);
        }
    };

    const handleRemove = () => {
        removeFromCart(item.watch_id);
    };

    return (
        <div className="cart-item">
            <div className="cart-item-left">
                <div className="cart-item-image-wrapper">
                    <img
                        src={item.image_data ? base64ToImageUrl(item.image_data) : PLACEHOLDER_WATCH_IMAGE}
                        alt={item.model}
                        className="cart-item-image"
                    />
                </div>
                <div className="cart-item-details">
                    <h3 className="cart-item-model">{item.model}</h3>
                    <p className="cart-item-reference">Ref: {item.reference_number}</p>
                    <p className="cart-item-price">{item.price.toLocaleString()} TL</p>
                </div>
            </div>
            
            <div className="cart-item-right">
                <div className="quantity-controls">
                    <button 
                        className="quantity-button"
                        onClick={() => handleQuantityChange(-1)}
                        disabled={item.quantity <= 1}
                    >
                        −
                    </button>
                    <span className="quantity-display">{item.quantity || 1}</span>
                    <button 
                        className="quantity-button"
                        onClick={() => handleQuantityChange(1)}
                    >
                        +
                    </button>
                </div>
                <div className="subtotal">
                    <span className="subtotal-label">Subtotal:</span>
                    <span className="subtotal-amount">
                        {((item.price * (item.quantity || 1))).toLocaleString()} TL
                    </span>
                </div>
                <button className="remove-button" onClick={handleRemove}>
                    Remove
                </button>
            </div>
        </div>
    );
};

export default CartItem;