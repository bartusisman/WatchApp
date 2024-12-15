import React, { useEffect, useState } from "react";
import { useWishlist } from "../../../context/WishlistContext";
import { useNavigate } from "react-router-dom"; // Added navigation
import { base64ToImageUrl } from "../../../utilities/imageUtils";
import { PLACEHOLDER_WATCH_IMAGE } from "../../../constants/images";
import "./WishlistItem.css";

const WishlistItem = ({ item }) => {
    const { removeFromWishlist } = useWishlist();
    const navigate = useNavigate();
    const [brand, setBrand] = useState('');
    const [model, setModel] = useState(item.model);

    useEffect(() => {
        const fetchBrandAndModel = async () => {
            try {
                const response = await fetch(`http://localhost:8000/watches/getBrandAndModel/${item.watch_id}`);
                if (!response.ok) throw new Error("Failed to fetch brand and model");
                const data = await response.json();
                setBrand(data.brand);
                setModel(data.model);
            } catch (error) {
                console.error("Error fetching brand and model:", error);
            }
        };

        fetchBrandAndModel();
    }, [item.watch_id]);

    const handleNavigate = () => {
        navigate(`/productpage/${item.watch_id}`);
    };

    return (
        <div className="wishlist-item" onClick={handleNavigate}>
            <div className="wishlist-item-left">
                <img
                    src={item.image_data ? base64ToImageUrl(item.image_data) : PLACEHOLDER_WATCH_IMAGE}
                    alt={model}
                    className="wishlist-item-image"
                />
                <div className="wishlist-item-details">
                    <h3 className="wishlist-item-brand">{brand || "Unknown Brand"}</h3>
                    <h4 className="wishlist-item-model">{model}</h4>
                    <p className="wishlist-item-price">{item.price?.toLocaleString()} TL</p>
                </div>
            </div>
            <button
                className="remove-button"
                onClick={(e) => {
                    e.stopPropagation(); // Prevent navigation when clicking "Remove"
                    removeFromWishlist(item.watch_id);
                }}
            >
                Remove
            </button>
        </div>
    );
};

export default WishlistItem;
