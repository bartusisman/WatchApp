import React, { createContext, useContext, useState, useEffect } from "react";

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
    // LocalStorage'dan wishlist'i yükle
    const [wishlist, setWishlist] = useState(() => {
        const savedWishlist = localStorage.getItem('wishlist');
        return savedWishlist ? JSON.parse(savedWishlist) : [];
    });

    // Wishlist her güncellendiğinde LocalStorage'a kaydet
    useEffect(() => {
        localStorage.setItem('wishlist', JSON.stringify(wishlist));
    }, [wishlist]);

    // Ürün ekleme işlemi (duplicate kontrolü)
    const addToWishlist = (product) => {
        setWishlist((prevWishlist) => {
            const isExisting = prevWishlist.some((item) => item.watch_id === product.watch_id);
            if (!isExisting) {
                return [...prevWishlist, product];
            }
            return prevWishlist; // Eğer zaten varsa değişiklik yapma
        });
    };

    // Ürün çıkarma işlemi
    const removeFromWishlist = (watchId) => {
        setWishlist((prevWishlist) => prevWishlist.filter(item => item.watch_id !== watchId));
    };

    // Wishlist'i tamamen temizleme
    const clearWishlist = () => {
        setWishlist([]);
    };

    return (
        <WishlistContext.Provider value={{
            wishlist,
            addToWishlist,
            removeFromWishlist,
            clearWishlist
        }}>
            {children}
        </WishlistContext.Provider>
    );
};

// Kullanımı kolaylaştıran custom hook
export const useWishlist = () => useContext(WishlistContext);
