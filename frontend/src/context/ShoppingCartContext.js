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
        setCart((prevCart) => [...prevCart, product]);
    };

    const clearCart = () => {
        setCart([]);
    };

    return (
        <ShoppingCartContext.Provider value={{ cart, addToCart, clearCart }}>
            {children}
        </ShoppingCartContext.Provider>
    );
};

// Kullanımı kolaylaştıran custom hook
export const useShoppingCart = () => useContext(ShoppingCartContext);
