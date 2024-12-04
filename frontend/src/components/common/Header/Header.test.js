import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom'; // Mocking navigation
import Header from './Header'; // Importing the Header component

// Helper function to wrap Header with Router
const renderWithRouter = (ui) => {
    return render(<BrowserRouter>{ui}</BrowserRouter>);
};

describe('Header Component', () => {
    test('renders Header with all sections', () => {
        renderWithRouter(<Header />);
        expect(screen.getByAltText('Logo')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('Search for watches, brands...')).toBeInTheDocument();
        expect(screen.getByText(/Sign In/i)).toBeInTheDocument();
    });

    test('performs search correctly', () => {
        renderWithRouter(<Header />);
        const searchInput = screen.getByPlaceholderText('Search for watches, brands...');
        const searchIcon = screen.getByAltText('Search');

        fireEvent.change(searchInput, { target: { value: 'Rolex' } });
        fireEvent.click(searchIcon);

        // Check if the search input is cleared
        expect(searchInput.value).toBe('');
    });

    test('shows login buttons when logged out', () => {
        renderWithRouter(<Header />);
        expect(screen.getByText(/Sign In/i)).toBeInTheDocument();
        expect(screen.getByText(/Sign Up/i)).toBeInTheDocument();
        expect(screen.queryByText(/Log out/i)).not.toBeInTheDocument();
    });

    test('shows logout button when logged in', () => {
        localStorage.setItem('token', 'test-token');
        localStorage.setItem('username', 'testuser');

        renderWithRouter(<Header />);
        expect(screen.getByText(/Log out \(testuser\)/i)).toBeInTheDocument();
        localStorage.clear();
    });
});
