import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import CategoryWatchesPage from './CategoryWatchesPage';

// Mock fetch responses
global.fetch = jest.fn();

const renderWithRouter = (ui) => {
    return render(<BrowserRouter>{ui}</BrowserRouter>);
};

describe('CategoryWatchesPage', () => {
    beforeEach(() => {
        fetch.mockClear();
    });

    test('displays loading spinner while fetching data', async () => {
        fetch.mockImplementationOnce(() =>
            Promise.resolve({
                ok: true,
                json: () => Promise.resolve([]),
            })
        );

        renderWithRouter(<CategoryWatchesPage />);
        expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();

        await waitFor(() => {
            expect(screen.queryByTestId('loading-spinner')).not.toBeInTheDocument();
        });
    });

    test('displays error message if fetching fails', async () => {
        fetch.mockImplementationOnce(() => Promise.reject('API error'));

        renderWithRouter(<CategoryWatchesPage />);
        await waitFor(() => {
            expect(screen.getByText(/Failed to fetch watches/i)).toBeInTheDocument();
        });
    });

    test('renders category title and watches', async () => {
        const mockWatches = [
            { watch_id: 1, model: 'Rolex Submariner', price: '50000', reviews: 10 },
            { watch_id: 2, model: 'Omega Seamaster', price: '45000', reviews: 8 },
        ];

        fetch
            .mockImplementationOnce(() =>
                Promise.resolve({
                    ok: true,
                    json: () => Promise.resolve({ name: 'Luxury Watches' }),
                })
            )
            .mockImplementationOnce(() =>
                Promise.resolve({
                    ok: true,
                    json: () => Promise.resolve(mockWatches),
                })
            );

        renderWithRouter(<CategoryWatchesPage />);
        await waitFor(() => {
            expect(screen.getByText(/Explore the Luxury Watches Collection/i)).toBeInTheDocument();
            expect(screen.getByText(/Rolex Submariner/i)).toBeInTheDocument();
            expect(screen.getByText(/Omega Seamaster/i)).toBeInTheDocument();
        });
    });

    test('sorts watches by price', async () => {
        const mockWatches = [
            { watch_id: 1, model: 'Rolex Submariner', price: '50000', reviews: 10 },
            { watch_id: 2, model: 'Omega Seamaster', price: '45000', reviews: 8 },
        ];

        fetch
            .mockImplementationOnce(() =>
                Promise.resolve({
                    ok: true,
                    json: () => Promise.resolve(mockWatches),
                })
            );

        renderWithRouter(<CategoryWatchesPage />);
        await waitFor(() => {
            const priceButton = screen.getByText(/Price/i);

            // Sort ascending
            fireEvent.click(priceButton);
            const watches = screen.getAllByTestId('watch-card');
            expect(watches[0]).toHaveTextContent(/Omega Seamaster/i);
            expect(watches[1]).toHaveTextContent(/Rolex Submariner/i);

            // Sort descending
            fireEvent.click(priceButton);
            expect(watches[0]).toHaveTextContent(/Rolex Submariner/i);
            expect(watches[1]).toHaveTextContent(/Omega Seamaster/i);
        });
    });

    test('navigates to product page on watch click', async () => {
        const mockWatches = [
            { watch_id: 1, model: 'Rolex Submariner', price: '50000', reviews: 10 },
        ];

        fetch
            .mockImplementationOnce(() =>
                Promise.resolve({
                    ok: true,
                    json: () => Promise.resolve(mockWatches),
                })
            );

        const mockNavigate = jest.fn();
        jest.spyOn(require('react-router-dom'), 'useNavigate').mockImplementation(() => mockNavigate);

        renderWithRouter(<CategoryWatchesPage />);
        await waitFor(() => {
            const watchCard = screen.getByText(/Rolex Submariner/i);
            fireEvent.click(watchCard);
            expect(mockNavigate).toHaveBeenCalledWith('/productpage/1');
        });
    });

    test('displays "No watches available" if watch list is empty', async () => {
        fetch.mockImplementationOnce(() =>
            Promise.resolve({
                ok: true,
                json: () => Promise.resolve([]),
            })
        );

        renderWithRouter(<CategoryWatchesPage />);
        await waitFor(() => {
            expect(screen.getByText(/No watches available/i)).toBeInTheDocument();
        });
    });
});
