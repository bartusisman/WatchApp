import React, { useState, useEffect, createContext, useContext } from 'react';

// Context oluşturuluyor
const ShoppingCartContext = createContext();

// Provider bileşeni
export const ShoppingCartProvider = ({ children }) => {
    const [cart, setCart] = useState(() => {
        const savedCart = localStorage.getItem('cart');
        return savedCart ? JSON.parse(savedCart) : [];
    });

    useEffect(() => {
        localStorage.setItem('cart', JSON.stringify(cart));
    }, [cart]);

    const addToCart = (product) => {
        setCart((prevCart) => {
            const existingItem = prevCart.find(item => item.watch_id === product.watch_id);
            
            if (existingItem) {
                // If item exists, increase quantity
                return prevCart.map(item =>
                    item.watch_id === product.watch_id
                        ? { ...item, quantity: (item.quantity || 1) + 1 }
                        : item
                );
            }
            // If item doesn't exist, add new item with quantity 1
            return [...prevCart, { ...product, quantity: 1 }];
        });
    };

    const clearCart = () => {
        setCart([]);
    };

    const updateCartItemQuantity = (watchId, newQuantity) => {
        setCart(currentCart => 
            currentCart.map(item => 
                item.watch_id === watchId 
                    ? { ...item, quantity: newQuantity }
                    : item
            )
        );
    };

    const removeFromCart = (watchId) => {
        setCart(prevCart => prevCart.filter(item => item.watch_id !== watchId));
    };

    return (
        <ShoppingCartContext.Provider value={{
            cart,
            addToCart,
            clearCart,
            updateCartItemQuantity,
            removeFromCart
        }}>
            {children}
        </ShoppingCartContext.Provider>
    );
};

// Kullanımı kolaylaştıran custom hook
export const useShoppingCart = () => useContext(ShoppingCartContext);
