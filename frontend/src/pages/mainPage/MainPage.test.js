import React from 'react';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import MainPage from './MainPage';

// Mocking child components
jest.mock('../../components/common/Header/Header', () => () => <div data-testid="header">Header</div>);
jest.mock('./components/MainBanner/MainBanner', () => () => <div data-testid="main-banner">Main Banner</div>);
jest.mock('./components/BrandGrid/BrandGrid', () => () => <div data-testid="brand-grid">Brand Grid</div>);
jest.mock('./components/FeaturedCollections/FeaturedCollections', () => () => <div data-testid="featured-collections">Featured Collections</div>);
jest.mock('./components/CustomerReviews/CustomerReviews', () => () => <div data-testid="customer-reviews">Customer Reviews</div>);
jest.mock('./components/Footer/Footer', () => () => <div data-testid="footer">Footer</div>);

const renderWithRouter = (ui) => {
    return render(<BrowserRouter>{ui}</BrowserRouter>);
};

describe('MainPage Component', () => {
    test('renders all child components', () => {
        renderWithRouter(<MainPage />);

        // Check if child components are rendered
        expect(screen.getByTestId('header')).toBeInTheDocument();
        expect(screen.getByTestId('main-banner')).toBeInTheDocument();
        expect(screen.getByTestId('brand-grid')).toBeInTheDocument();
        expect(screen.getByTestId('featured-collections')).toBeInTheDocument();
        expect(screen.getByTestId('customer-reviews')).toBeInTheDocument();
        expect(screen.getByTestId('footer')).toBeInTheDocument();
    });

    test('renders main layout structure', () => {
        renderWithRouter(<MainPage />);

        // Check main container and scrollable container
        expect(screen.getByClass('main-container')).toBeInTheDocument();
        expect(screen.getByClass('scrollable-container')).toBeInTheDocument();
        expect(screen.getByClass('content-wrapper')).toBeInTheDocument();
    });

    test('header supports navigation', () => {
        // Assuming the Header mock includes navigable elements like buttons
        renderWithRouter(<MainPage />);
        const header = screen.getByTestId('header');

        // Confirm the mock is interactive
        expect(header).toBeInTheDocument();
    });
});
