import React from "react";
import { useWishlist } from "../../context/WishlistContext";
import Header from "../../components/common/Header/Header";
import WishlistItem from "./components/WishlistItem"; // Corrected import
import "./WishlistPage.css";

const WishlistPage = () => {
    const { wishlist, clearWishlist } = useWishlist();

    return (
        <div className="wishlist-page">
            <Header />
            <div className="wishlist-container">
                <h1>Your Wishlist</h1>
                {wishlist.length === 0 ? (
                    <p className="empty-wishlist">Your wishlist is empty. Start adding items!</p>
                ) : (
                    <>
                        <div className="wishlist-items">
                            {wishlist.map((item) => (
                                <WishlistItem key={item.watch_id} item={item} />
                            ))}
                        </div>
                        <button className="clear-wishlist-button" onClick={clearWishlist}>
                            Clear Wishlist
                        </button>
                    </>
                )}
            </div>
        </div>
    );
};

export default WishlistPage;
