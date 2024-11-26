import React from 'react';
import { useShoppingCart } from '../../../context/ShoppingCartContext';
import { base64ToImageUrl } from '../../../utilities/imageUtils';
import { PLACEHOLDER_WATCH_IMAGE } from '../../../constants/images';
import './cartItem.css';

const CartItem = ({ item }) => {
    const { updateCartItemQuantity, removeFromCart } = useShoppingCart();

    const handleIncrement = () => {
        if (item.quantity < item.stock) {
            updateCartItemQuantity(item.watch_id, item.quantity + 1);
        }
    };

    const handleDecrement = () => {
        if (item.quantity > 1) {
            updateCartItemQuantity(item.watch_id, item.quantity - 1);
        }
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
                    <p className="cart-item-reference">Ref. {item.reference_number}</p>
                    <p className="cart-item-price">{item.price?.toLocaleString()} TL</p>
                </div>
            </div>
            <div className="cart-item-right">
                <div className="quantity-controls">
                    <button 
                        className="quantity-button"
                        onClick={handleDecrement}
                        disabled={item.quantity <= 1}
                    >
                        -
                    </button>
                    <span className="quantity">{item.quantity}</span>
                    <button 
                        className="quantity-button"
                        onClick={handleIncrement}
                        disabled={item.quantity >= item.stock}
                    >
                        +
                    </button>
                </div>
                <div className="subtotal">
                    <span className="subtotal-label">Subtotal</span>
                    <span className="subtotal-amount">
                        {(item.price * item.quantity).toLocaleString()} TL
                    </span>
                </div>
                <button 
                    className="remove-button"
                    onClick={() => removeFromCart(item.watch_id)}
                >
                    Remove
                </button>
            </div>
        </div>
    );
};

export default CartItem;