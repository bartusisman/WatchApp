import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import WishlistPage from './WishlistPage';
import { WishlistContext } from '../../context/WishlistContext';
import { PLACEHOLDER_WATCH_IMAGE } from '../../constants/images';

// Mock fetch API
global.fetch = jest.fn();

// Mock Context
const mockWishlist = [
    { watch_id: 1 },
    { watch_id: 2 },
];
const mockWatchDetails = {
    1: { model: 'Rolex Submariner', reference_number: '12345', image_data: null },
    2: { model: 'Omega Seamaster', reference_number: '67890', image_data: null },
};
const mockFetchWishlist = jest.fn(async () => mockWishlist);
const mockRemoveFromWishlist = jest.fn(async (watch_id) =>
    mockWishlist.filter((item) => item.watch_id !== watch_id)
);

// Helper to render component with Router and Context
const renderWithContext = (ui) => {
    return render(
        <WishlistContext.Provider
            value={{
                wishlist: mockWishlist,
                fetchWishlist: mockFetchWishlist,
                removeFromWishlist: mockRemoveFromWishlist,
            }}
        >
            <BrowserRouter>{ui}</BrowserRouter>
        </WishlistContext.Provider>
    );
};

describe('WishlistPage Component', () => {
    beforeEach(() => {
        fetch.mockClear();
    });

    test('displays loading spinner initially', async () => {
        renderWithContext(<WishlistPage />);
        expect(screen.getByText('Loading your wishlist...')).toBeInTheDocument();
        await waitFor(() => {
            expect(mockFetchWishlist).toHaveBeenCalledTimes(1);
        });
    });

    test('displays empty wishlist message if no items are in the wishlist', async () => {
        mockFetchWishlist.mockResolvedValueOnce([]);
        renderWithContext(<WishlistPage />);
        await waitFor(() => {
            expect(screen.getByText('Your wishlist is empty. Start adding your favorite watches!')).toBeInTheDocument();
        });
    });

    test('renders wishlist items correctly', async () => {
        fetch.mockImplementation((url) => {
            const watchId = url.split('/').pop();
            return Promise.resolve({
                ok: true,
                json: () => Promise.resolve(mockWatchDetails[watchId]),
            });
        });

        renderWithContext(<WishlistPage />);

        await waitFor(() => {
            expect(screen.getByText('Rolex Submariner')).toBeInTheDocument();
            expect(screen.getByText('Omega Seamaster')).toBeInTheDocument();
        });

        const images = screen.getAllByRole('img');
        expect(images[0]).toHaveAttribute('src', PLACEHOLDER_WATCH_IMAGE);
        expect(images[1]).toHaveAttribute('src', PLACEHOLDER_WATCH_IMAGE);
    });

    test('handles remove item from wishlist', async () => {
        fetch.mockImplementation((url) => {
            const watchId = url.split('/').pop();
            return Promise.resolve({
                ok: true,
                json: () => Promise.resolve(mockWatchDetails[watchId]),
            });
        });

        renderWithContext(<WishlistPage />);

        await waitFor(() => {
            expect(screen.getByText('Rolex Submariner')).toBeInTheDocument();
        });

        const removeButton = screen.getAllByText('Remove')[0];
        fireEvent.click(removeButton);

        await waitFor(() => {
            expect(mockRemoveFromWishlist).toHaveBeenCalledWith(1);
        });
    });

    test('navigates to product page when an item is clicked', async () => {
        const mockNavigate = jest.fn();
        jest.spyOn(require('react-router-dom'), 'useNavigate').mockImplementation(() => mockNavigate);

        fetch.mockImplementation((url) => {
            const watchId = url.split('/').pop();
            return Promise.resolve({
                ok: true,
                json: () => Promise.resolve(mockWatchDetails[watchId]),
            });
        });

        renderWithContext(<WishlistPage />);

        await waitFor(() => {
            const imageContainer = screen.getAllByRole('img')[0].parentNode;
            fireEvent.click(imageContainer);
            expect(mockNavigate).toHaveBeenCalledWith('/productpage/1');
        });
    });

    test('displays error message if fetching watch details fails', async () => {
        fetch.mockRejectedValueOnce(new Error('Failed to fetch watch details'));

        renderWithContext(<WishlistPage />);

        await waitFor(() => {
            expect(console.error).toHaveBeenCalledWith(expect.stringContaining('Failed to fetch watch details'));
        });
    });
});
