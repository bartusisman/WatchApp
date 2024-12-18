import React, { createContext, useState, useContext, useEffect } from 'react';

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
    const [wishlist, setWishlist] = useState([]);
    const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user')));
    const [token, setToken] = useState(() => localStorage.getItem('token'));

    // Kullanıcı veya token değiştiğinde wishlist'i yeniden yükle
    const fetchWishlist = async () => {
        if (!user || !token) return;

        try {
            const response = await fetch('http://localhost:8000/wishlist/', {
                headers: { 'Authorization': `Bearer ${token}` },
            });

            if (!response.ok) {
                if (response.status === 404) {
                    setWishlist([]); // 404 durumunda boş array
                    return [];
                }
                throw new Error('Failed to fetch wishlist');
            }

            const data = await response.json();
            setWishlist(data || []); // Gelen data yoksa boş array
            return data || [];
        } catch (error) {
            console.error('Error fetching wishlist:', error);
            setWishlist([]); // Hata durumunda güvenli boş array
            return [];
        }
    };

    const addToWishlist = async (watch_id) => {
        try {
            const response = await fetch('http://localhost:8000/wishlist/', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ user_id: user?.user_id, watch_id }),
            });
            if (!response.ok) throw new Error('Failed to add to wishlist');

            await fetchWishlist(); // Güncel wishlist'i çek
        } catch (error) {
            console.error('Error adding to wishlist:', error);
        }
    };

    const removeFromWishlist = async (watch_id) => {
        try {
            const response = await fetch('http://localhost:8000/wishlist/', {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ user_id: user?.user_id, watch_id }),
            });

            if (!response.ok) throw new Error('Failed to remove from wishlist');

            const updatedWishlist = await fetchWishlist(); // Güncel `wishlist` döndür
            return updatedWishlist; // Bu `handleRemove`'a gönderilebilir
        } catch (error) {
            console.error('Error removing from wishlist:', error);
            return wishlist; // Hata durumunda eski wishlist'i döndür
        }
    };

    useEffect(() => {
        if (user && token) {
            fetchWishlist();
        }
    }, [user, token]);
    

    return (
        <WishlistContext.Provider value={{ wishlist, addToWishlist, removeFromWishlist, fetchWishlist}}>
            {children}
        </WishlistContext.Provider>
    );
};

export const useWishlist = () => useContext(WishlistContext);
