import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import WatchCard from './WatchCard';

// Mocking the fetch API
global.fetch = jest.fn(() =>
    Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ brand: 'Rolex', model: 'Submariner' }),
    })
);

describe('WatchCard Component', () => {
    const mockWatch = {
        watch_id: 1,
        image_data: null,
        model: 'Submariner',
        reference_number: '1234',
        price: 50000,
        shipping_cost: 200,
    };

    const mockOnClick = jest.fn();

    afterEach(() => {
        jest.clearAllMocks();
    });

    test('renders watch details correctly', async () => {
        render(<WatchCard watch={mockWatch} onClick={mockOnClick} />);

        // Check if the watch image is displayed
        expect(screen.getByAltText('Submariner')).toBeInTheDocument();

        // Check if the model and reference are displayed
        expect(screen.getByText('Submariner')).toBeInTheDocument();
        expect(screen.getByText('Ref. 1234')).toBeInTheDocument();

        // Check if the price and shipping info are displayed
        expect(screen.getByText('50000 TL')).toBeInTheDocument();
        expect(screen.getByText('+200 TL shipping')).toBeInTheDocument();
    });

    test('displays "Free Shipping" when shipping cost is not provided', () => {
        const freeShippingWatch = { ...mockWatch, shipping_cost: 0 };
        render(<WatchCard watch={freeShippingWatch} onClick={mockOnClick} />);

        expect(screen.getByText('Free Shipping')).toBeInTheDocument();
    });

    test('calls onClick with watch_id when card is clicked', () => {
        render(<WatchCard watch={mockWatch} onClick={mockOnClick} />);

        const card = screen.getByRole('button');
        fireEvent.click(card);

        expect(mockOnClick).toHaveBeenCalledWith(mockWatch.watch_id);
    });

    test('does not trigger onClick when favorite button is clicked', () => {
        render(<WatchCard watch={mockWatch} onClick={mockOnClick} />);

        const favoriteButton = screen.getByAltText('Favorite').closest('button');
        fireEvent.click(favoriteButton);

        expect(mockOnClick).not.toHaveBeenCalled();
    });

    test('fetches and displays brand info', async () => {
        render(<WatchCard watch={mockWatch} onClick={mockOnClick} />);

        // Wait for the brand info to load
        const brand = await screen.findByText('Rolex');

        expect(brand).toBeInTheDocument();
        expect(screen.getByText('Submariner')).toBeInTheDocument();
    });

    test('handles API fetch errors gracefully', async () => {
        fetch.mockImplementationOnce(() => Promise.reject('API is down'));

        render(<WatchCard watch={mockWatch} onClick={mockOnClick} />);

        // Check for console.error (optional)
        expect(console.error).toHaveBeenCalledWith('Error fetching brand info:', 'API is down');
    });
});
