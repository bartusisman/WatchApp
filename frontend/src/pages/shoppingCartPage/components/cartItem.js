import React, { useEffect, useState } from 'react';
import { useShoppingCart } from '../../../context/ShoppingCartContext';
import { base64ToImageUrl } from '../../../utilities/imageUtils';
import { PLACEHOLDER_WATCH_IMAGE } from '../../../constants/images';
import './cartItem.css';

const CartItem = ({ item }) => {
    const { updateCartItemQuantity, removeFromCart } = useShoppingCart();
    const [brand, setBrand] = useState('');
    const [model, setModel] = useState(item.model);

    useEffect(() => {
        const fetchBrandAndModel = async () => {
            try {
                const response = await fetch(`http://localhost:8000/watches/getBrandAndModel/${item.watch_id}`, {
                    headers: {
                        'Cache-Control': 'no-cache, no-store, must-revalidate',
                        'Pragma': 'no-cache',
                        'Expires': '0'
                    }
                });
                if (!response.ok) throw new Error('Failed to fetch brand and model');
                const data = await response.json();
                setBrand(data.brand);
                setModel(data.model);
            } catch (error) {
                console.error('Error fetching brand and model:', error);
            }
        };

        fetchBrandAndModel();
    }, [item.watch_id]);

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
                        alt={model}
                        className="cart-item-image"
                    />
                </div>
                <div className="cart-item-details">
                    <h3 className="cart-item-brand">{brand || 'Unknown Brand'}</h3>
                    <h4 className="cart-item-model">{model}</h4>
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
