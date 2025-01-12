import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import WatchesPage from './WatchesPage';

// Mocking the WatchCard component
jest.mock('../../components/common/WatchCard/WatchCard', () => ({ watch, onClick }) => (
    <div data-testid="watch-card" onClick={() => onClick(watch.id)}>
        {watch.model} - {watch.price} TL
    </div>
));

// Mocking fetch API
global.fetch = jest.fn();

const renderWithRouter = (ui) => {
    return render(<BrowserRouter>{ui}</BrowserRouter>);
};

describe('WatchesPage Component', () => {
    beforeEach(() => {
        fetch.mockClear();
    });

    test('displays loading spinner while fetching watches', async () => {
        fetch.mockImplementationOnce(() =>
            Promise.resolve({
                ok: true,
                json: () => Promise.resolve([]),
            })
        );

        renderWithRouter(<WatchesPage />);
        expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();

        await waitFor(() => {
            expect(screen.queryByTestId('loading-spinner')).not.toBeInTheDocument();
        });
    });

    test('displays error message when fetching fails', async () => {
        fetch.mockImplementationOnce(() => Promise.reject(new Error('Fetch error')));

        renderWithRouter(<WatchesPage />);

        await waitFor(() => {
            expect(screen.getByText(/Fetch error/i)).toBeInTheDocument();
        });
    });

    test('renders fetched watches', async () => {
        const mockWatches = [
            { watch_id: 1, model: 'Rolex Submariner', price: 50000 },
            { watch_id: 2, model: 'Omega Seamaster', price: 45000 },
        ];

        fetch.mockImplementationOnce(() =>
            Promise.resolve({
                ok: true,
                json: () => Promise.resolve(mockWatches),
            })
        );

        renderWithRouter(<WatchesPage />);

        await waitFor(() => {
            expect(screen.getByText(/Rolex Submariner - 50000 TL/i)).toBeInTheDocument();
            expect(screen.getByText(/Omega Seamaster - 45000 TL/i)).toBeInTheDocument();
        });
    });

    test('handles sorting by price', async () => {
        const mockWatches = [
            { watch_id: 1, model: 'Rolex Submariner', price: 50000 },
            { watch_id: 2, model: 'Omega Seamaster', price: 45000 },
        ];

        fetch.mockImplementationOnce(() =>
            Promise.resolve({
                ok: true,
                json: () => Promise.resolve(mockWatches),
            })
        );

        renderWithRouter(<WatchesPage />);

        await waitFor(() => {
            expect(screen.getByText(/Rolex Submariner - 50000 TL/i)).toBeInTheDocument();
        });

        // Click ascending price sort
        const ascSortButton = screen.getByText('↓', { selector: 'div' });
        fireEvent.click(ascSortButton);

        await waitFor(() => {
            const sortedWatches = screen.getAllByTestId('watch-card');
            expect(sortedWatches[0]).toHaveTextContent(/Omega Seamaster/i);
            expect(sortedWatches[1]).toHaveTextContent(/Rolex Submariner/i);
        });

        // Click descending price sort
        const descSortButton = screen.getByText('↑', { selector: 'div' });
        fireEvent.click(descSortButton);

        await waitFor(() => {
            const sortedWatches = screen.getAllByTestId('watch-card');
            expect(sortedWatches[0]).toHaveTextContent(/Rolex Submariner/i);
            expect(sortedWatches[1]).toHaveTextContent(/Omega Seamaster/i);
        });
    });

    test('handles sorting by popularity', async () => {
        const mockWatches = [
            { watch_id: 1, model: 'Rolex Submariner', price: 50000, reviews: [1, 2, 3] },
            { watch_id: 2, model: 'Omega Seamaster', price: 45000, reviews: [1] },
        ];

        fetch.mockImplementationOnce(() =>
            Promise.resolve({
                ok: true,
                json: () => Promise.resolve(mockWatches),
            })
        );

        renderWithRouter(<WatchesPage />);

        await waitFor(() => {
            expect(screen.getByText(/Rolex Submariner - 50000 TL/i)).toBeInTheDocument();
        });

        // Click popularity sort
        const popularityButton = screen.getByText(/Popular/i);
        fireEvent.click(popularityButton);

        await waitFor(() => {
            const sortedWatches = screen.getAllByTestId('watch-card');
            expect(sortedWatches[0]).toHaveTextContent(/Rolex Submariner/i);
            expect(sortedWatches[1]).toHaveTextContent(/Omega Seamaster/i);
        });
    });

    test('handles search query', async () => {
        const mockWatches = [
            { watch_id: 1, model: 'Rolex Submariner', price: 50000 },
        ];

        fetch.mockImplementationOnce(() =>
            Promise.resolve({
                ok: true,
                json: () => Promise.resolve(mockWatches),
            })
        );

        renderWithRouter(<WatchesPage location={{ search: '?q=Rolex' }} />);

        await waitFor(() => {
            expect(screen.getByText(/Search Results for "Rolex"/i)).toBeInTheDocument();
            expect(screen.getByText(/Rolex Submariner - 50000 TL/i)).toBeInTheDocument();
        });
    });

    test('navigates to the product page when a watch is clicked', async () => {
        const mockWatches = [
            { watch_id: 1, model: 'Rolex Submariner', price: 50000 },
        ];

        fetch.mockImplementationOnce(() =>
            Promise.resolve({
                ok: true,
                json: () => Promise.resolve(mockWatches),
            })
        );

        const mockNavigate = jest.fn();
        jest.spyOn(require('react-router-dom'), 'useNavigate').mockImplementation(() => mockNavigate);

        renderWithRouter(<WatchesPage />);

        await waitFor(() => {
            const watchCard = screen.getByText(/Rolex Submariner - 50000 TL/i);
            fireEvent.click(watchCard);
            expect(mockNavigate).toHaveBeenCalledWith('/productpage/1');
        });
    });
});
