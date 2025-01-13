import React, { useState, useEffect } from 'react';
import './WatchCard.css';
import { base64ToImageUrl } from '../../../utilities/imageUtils';
import { PLACEHOLDER_WATCH_IMAGE } from '../../../constants/images';
import { useWishlist } from '../../../context/WishlistContext';

function WatchCard({ watch, onClick }) {
  const { wishlist, addToWishlist, removeFromWishlist } = useWishlist();

  const [brandInfo, setBrandInfo] = useState({ brand: '', model: '' });
  const [isFavorite, setIsFavorite] = useState(false);
  const [price, setPrice] = useState(watch.price); // This will be displayed for managers to edit
  const [discountValue, setDiscountValue] = useState('');

  // We’ll derive these from watch.discount_rate:
  const [originalPrice, setOriginalPrice] = useState(null);
  const [discountedPrice, setDiscountedPrice] = useState(watch.price); // If discount_rate > 0, watch.price is already discounted
  const [discountAmount, setDiscountAmount] = useState(null);

  const user = JSON.parse(localStorage.getItem('user')); // e.g. { user_id: 69, ... }

  // 1. On mount or watch updates, if discount_rate > 0, that means watch.price is the discounted price.
  useEffect(() => {
    if (watch.discount_rate > 0) {
      // watch.price is discounted price in the DB.
      const dbDiscountRate = watch.discount_rate; // e.g. 0.2 for 20%

      // Reconstruct the original price:
      const reconstructOriginal = watch.price / (1 - dbDiscountRate); 
      setOriginalPrice(reconstructOriginal);
      setDiscountedPrice(watch.price);
      setDiscountAmount((dbDiscountRate * 100).toFixed(0)); // e.g. "20"
    } else {
      // No discount → watch.price is normal price
      setOriginalPrice(null);
      setDiscountedPrice(null);
      setDiscountAmount(null);
    }
  }, [watch.price, watch.discount_rate]);

  // 2. Check wishlist
  useEffect(() => {
    setIsFavorite(wishlist.some((item) => item.watch_id === watch.watch_id));
  }, [wishlist, watch.watch_id]);

  // 3. Fetch brand/model info
  useEffect(() => {
    async function fetchBrandInfo() {
      try {
        if (!watch.watch_id) {
          console.error('No watch_id provided for watch:', watch);
          return;
        }
        const response = await fetch(
          `http://localhost:8000/watches/getBrandAndModel/${watch.watch_id}`
        );
        if (!response.ok) throw new Error('Failed to fetch brand info');
        const data = await response.json();
        setBrandInfo(data);
      } catch (error) {
        console.error('Error fetching brand info:', error);
      }
    }
    fetchBrandInfo();
  }, [watch.watch_id]);

  // 4. Toggle wishlist
  const handleFavoriteClick = async (e) => {
    e.stopPropagation(); 
    if (!user) {
      alert('Please log in to use the wishlist!');
      return;
    }
    try {
      if (isFavorite) {
        await removeFromWishlist(watch.watch_id);
      } else {
        await addToWishlist(watch.watch_id);
      }
    } catch (error) {
      console.error('Error toggling wishlist:', error);
    }
  };

  // 5. Handle price input for manager if no discount currently
  const handleInputBlur = async () => {
    // If there's an existing discount, disallow changes
    if (originalPrice && discountedPrice) {
      alert('Price cannot be changed for discounted products.');
      return;
    }

    const newPriceVal = parseFloat(price);
    if (isNaN(newPriceVal) || newPriceVal <= 0) {
      alert('Invalid price. Please enter a valid number.');
      setPrice(watch.price);
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:8000/sales-manager/update-price/${watch.watch_id}?new_price=${newPriceVal}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        }
      );
      if (!response.ok) {
        throw new Error('Failed to update price.');
      }
      alert('Price updated successfully!');
    } catch (error) {
      console.error('Error updating price:', error);
      alert('Failed to update price. Please try again.');
      setPrice(watch.price);
    }
  };

  // 6. Apply discount (for manager)
  const applyDiscount = async () => {
    const dRate = parseFloat(discountValue) / 100;
    if (isNaN(dRate) || dRate <= 0 || dRate >= 1) {
      alert('Please enter a valid discount percentage (1-99).');
      return;
    }

    try {
      const response = await fetch('http://localhost:8000/sales-manager/apply-discount', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          discount_rate: dRate,
          watch_ids: [watch.watch_id],
        }),
      });
      if (!response.ok) {
        throw new Error('Failed to apply discount.');
      }

      // Because your backend overwrote watch.price with the discounted price,
      // we can do an immediate local update. But the next time you fetch,
      // you'll also get the updated price + discount_rate from the server.
      const newDiscountedPrice = (price * (1 - dRate)).toFixed(2);
      setDiscountedPrice(newDiscountedPrice);
      setOriginalPrice(price);
      setDiscountAmount((dRate * 100).toFixed(0));
      alert(`Discount of ${discountValue}% applied successfully!`);
    } catch (error) {
      console.error('Error applying discount:', error);
      alert('Failed to apply discount. Please try again.');
    }
  };

  return (
    <div
      className="watch-card"
      onClick={user?.user_id !== 69 ? () => onClick(watch.watch_id) : undefined}
      role="button"
      tabIndex={0}
    >
      <div className="watch-image-container">
        <img
          src={watch.image_data ? base64ToImageUrl(watch.image_data) : PLACEHOLDER_WATCH_IMAGE}
          alt={watch.model}
          className="watch-image"
        />
        <button
          className="favorite-button"
          onClick={handleFavoriteClick}
          aria-label={isFavorite ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <img
            src={
              isFavorite
                ? '/images/mainPage/heartFilledIcon.png'
                : '/images/mainPage/heartIcon.png'
            }
            alt="Favorite Icon"
          />
        </button>
      </div>

      <div className="watch-info">
        <div className="watch-header">
          <h3 className="watch-model">{watch.model}</h3>
          <span className="watch-brand">{brandInfo.brand}</span>
          <p className="watch-reference">Ref. {watch.reference_number}</p>
        </div>

        <div className="watch-price-container">
          {discountedPrice && originalPrice ? (
            // If discount_rate > 0, we have both original and discounted prices
            <div className="discounted-prices">
              <span className="watch-price original-price">
                {Number(originalPrice).toLocaleString()} TL
              </span>
              <span className="watch-price discounted-price">
                {Number(discountedPrice).toLocaleString()} TL
              </span>
              <span className="discount-info">({discountAmount}% OFF)</span>
            </div>
          ) : user?.user_id === 69 ? (
            // Manager can edit if not discounted
            <input
              type="text"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              onBlur={handleInputBlur}
              className="price-input"
            />
          ) : (
            // Normal user sees just one price
            <span className="watch-price">
              {Number(watch.price).toLocaleString()} TL
            </span>
          )}
          <span className="shipping-info">
            {watch.shipping_cost ? `+${watch.shipping_cost} TL shipping` : 'Free Shipping'}
          </span>
        </div>

        {/* Discount input for manager if not currently discounted */}
        {user?.user_id === 69 && !(discountedPrice && originalPrice) && (
          <div className="discount-container">
            <input
              type="number"
              placeholder="Enter % discount"
              value={discountValue}
              onChange={(e) => setDiscountValue(e.target.value)}
              className="discount-input"
            />
            <button onClick={applyDiscount} className="discount-button">
              Apply Discount
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default WatchCard;
