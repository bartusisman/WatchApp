import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Register from './Register';

// Mocking the fetch API
global.fetch = jest.fn();

const renderWithRouter = (ui) => {
    return render(<BrowserRouter>{ui}</BrowserRouter>);
};

describe('Register Component', () => {
    beforeEach(() => {
        fetch.mockClear();
    });

    test('renders all input fields and buttons', () => {
        renderWithRouter(<Register />);
        expect(screen.getByLabelText(/Username/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Email address/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Password/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Confirm Password/i)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Create Account/i })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Continue with Google/i })).toBeInTheDocument();
    });

    test('shows error if passwords do not match', () => {
        renderWithRouter(<Register />);
        const passwordInput = screen.getByLabelText(/Password/i);
        const confirmPasswordInput = screen.getByLabelText(/Confirm Password/i);
        const submitButton = screen.getByRole('button', { name: /Create Account/i });

        fireEvent.change(passwordInput, { target: { value: 'password123' } });
        fireEvent.change(confirmPasswordInput, { target: { value: 'password456' } });
        fireEvent.click(submitButton);

        expect(screen.getByText(/Passwords do not match/i)).toBeInTheDocument();
    });

    test('shows error for short password', () => {
        renderWithRouter(<Register />);
        const passwordInput = screen.getByLabelText(/Password/i);
        const confirmPasswordInput = screen.getByLabelText(/Confirm Password/i);
        const submitButton = screen.getByRole('button', { name: /Create Account/i });

        fireEvent.change(passwordInput, { target: { value: '123' } });
        fireEvent.change(confirmPasswordInput, { target: { value: '123' } });
        fireEvent.click(submitButton);

        expect(screen.getByText(/Password must be at least 6 characters long/i)).toBeInTheDocument();
    });

    test('toggles password visibility', () => {
        renderWithRouter(<Register />);
        const passwordInput = screen.getByLabelText(/Password/i);
        const toggleButton = screen.getByRole('button', { name: /Show/i });

        fireEvent.click(toggleButton);
        expect(passwordInput).toHaveAttribute('type', 'text');

        fireEvent.click(toggleButton);
        expect(passwordInput).toHaveAttribute('type', 'password');
    });

    test('calls API on successful form submission', async () => {
        fetch.mockImplementationOnce(() =>
            Promise.resolve({
                ok: true,
                json: () => Promise.resolve({}),
            })
        );

        renderWithRouter(<Register />);
        const usernameInput = screen.getByLabelText(/Username/i);
        const emailInput = screen.getByLabelText(/Email address/i);
        const passwordInput = screen.getByLabelText(/Password/i);
        const confirmPasswordInput = screen.getByLabelText(/Confirm Password/i);
        const submitButton = screen.getByRole('button', { name: /Create Account/i });

        fireEvent.change(usernameInput, { target: { value: 'testuser' } });
        fireEvent.change(emailInput, { target: { value: 'testuser@example.com' } });
        fireEvent.change(passwordInput, { target: { value: 'password123' } });
        fireEvent.change(confirmPasswordInput, { target: { value: 'password123' } });
        fireEvent.click(submitButton);

        await waitFor(() => {
            expect(fetch).toHaveBeenCalledWith('http://localhost:8000/users/signup', expect.any(Object));
        });
    });

    test('displays server error message', async () => {
        fetch.mockImplementationOnce(() =>
            Promise.resolve({
                ok: false,
                json: () => Promise.resolve({ detail: 'Email already exists' }),
            })
        );

        renderWithRouter(<Register />);
        const emailInput = screen.getByLabelText(/Email address/i);
        const passwordInput = screen.getByLabelText(/Password/i);
        const confirmPasswordInput = screen.getByLabelText(/Confirm Password/i);
        const submitButton = screen.getByRole('button', { name: /Create Account/i });

        fireEvent.change(emailInput, { target: { value: 'testuser@example.com' } });
        fireEvent.change(passwordInput, { target: { value: 'password123' } });
        fireEvent.change(confirmPasswordInput, { target: { value: 'password123' } });
        fireEvent.click(submitButton);

        await waitFor(() => {
            expect(screen.getByText(/Email already exists/i)).toBeInTheDocument();
        });
    });
});
