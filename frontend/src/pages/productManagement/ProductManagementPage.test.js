import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ProductManagementPage from './ProductManagementPage';

// Mock global fetch
global.fetch = jest.fn();

describe('ProductManagementPage', () => {
    beforeEach(() => {
        fetch.mockClear();
    });

    test('displays loading spinner while fetching products', async () => {
        fetch.mockImplementationOnce(() =>
            Promise.resolve({
                ok: true,
                json: () => Promise.resolve([]),
            })
        );

        render(<ProductManagementPage />);

        expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
        await waitFor(() => {
            expect(screen.queryByTestId('loading-spinner')).not.toBeInTheDocument();
        });
    });

    test('displays error message when fetching products fails', async () => {
        fetch.mockImplementationOnce(() => Promise.reject(new Error('Fetch error')));

        render(<ProductManagementPage />);

        await waitFor(() => {
            expect(screen.getByText(/Fetch error/i)).toBeInTheDocument();
        });
    });

    test('renders fetched products in the table', async () => {
        const mockProducts = [
            { watch_id: 1, model: 'Rolex Submariner', price: '5000', stock: 5 },
            { watch_id: 2, model: 'Omega Seamaster', price: '4000', stock: 3 },
        ];

        fetch.mockImplementationOnce(() =>
            Promise.resolve({
                ok: true,
                json: () => Promise.resolve(mockProducts),
            })
        );

        render(<ProductManagementPage />);

        await waitFor(() => {
            expect(screen.getByText('Rolex Submariner')).toBeInTheDocument();
            expect(screen.getByText('Omega Seamaster')).toBeInTheDocument();
        });
    });

    test('displays success message when adding a new product', async () => {
        const mockProducts = [
            { watch_id: 1, model: 'Rolex Submariner', price: '5000', stock: 5 },
        ];
        const newProduct = {
            model: 'Omega Seamaster',
            reference_number: '1234',
            case_material: 'Steel',
            dial_color: 'Blue',
            year: '2023',
            brand_id: '1',
            condition_id: '1',
            status_id: '1',
            description: 'A luxury watch',
            price: '4000',
            stock: '3',
            warranty_status: 'Yes',
            distributor: 'Omega Distributor',
            image_data: 'base64data',
        };

        fetch
            .mockImplementationOnce(() =>
                Promise.resolve({
                    ok: true,
                    json: () => Promise.resolve(mockProducts),
                })
            )
            .mockImplementationOnce(() =>
                Promise.resolve({
                    ok: true,
                    json: () => Promise.resolve({ ...newProduct, watch_id: 2 }),
                })
            );

        render(<ProductManagementPage />);

        await waitFor(() => {
            expect(screen.getByText('Rolex Submariner')).toBeInTheDocument();
        });

        // Fill the form
        fireEvent.change(screen.getByPlaceholderText(/Enter Model/i), {
            target: { value: newProduct.model },
        });
        fireEvent.change(screen.getByPlaceholderText(/Enter Reference Number/i), {
            target: { value: newProduct.reference_number },
        });
        fireEvent.change(screen.getByPlaceholderText(/Enter Price/i), {
            target: { value: newProduct.price },
        });
        fireEvent.change(screen.getByPlaceholderText(/Enter Stock/i), {
            target: { value: newProduct.stock },
        });
        fireEvent.click(screen.getByText(/Add Product/i));

        await waitFor(() => {
            expect(fetch).toHaveBeenCalledWith(
                expect.stringContaining('/watches/watches/'),
                expect.objectContaining({
                    method: 'POST',
                    body: JSON.stringify(newProduct),
                })
            );
            expect(screen.getByText(/Product added successfully!/i)).toBeInTheDocument();
        });
    });

    test('displays error message when adding a product fails', async () => {
        fetch
            .mockImplementationOnce(() =>
                Promise.resolve({
                    ok: true,
                    json: () => Promise.resolve([]),
                })
            )
            .mockImplementationOnce(() => Promise.reject(new Error('Add product error')));

        render(<ProductManagementPage />);

        await waitFor(() => {
            expect(screen.getByText(/Manage Products/i)).toBeInTheDocument();
        });

        fireEvent.click(screen.getByText(/Add Product/i));

        await waitFor(() => {
            expect(screen.getByText(/Failed to add product./i)).toBeInTheDocument();
        });
    });

    test('removes a product successfully', async () => {
        const mockProducts = [
            { watch_id: 1, model: 'Rolex Submariner', price: '5000', stock: 5 },
        ];

        fetch
            .mockImplementationOnce(() =>
                Promise.resolve({
                    ok: true,
                    json: () => Promise.resolve(mockProducts),
                })
            )
            .mockImplementationOnce(() =>
                Promise.resolve({
                    ok: true,
                })
            );

        render(<ProductManagementPage />);

        await waitFor(() => {
            expect(screen.getByText('Rolex Submariner')).toBeInTheDocument();
        });

        fireEvent.click(screen.getByText(/Remove/i));

        await waitFor(() => {
            expect(fetch).toHaveBeenCalledWith(
                expect.stringContaining('/watches/1'),
                expect.objectContaining({
                    method: 'DELETE',
                })
            );
            expect(screen.queryByText('Rolex Submariner')).not.toBeInTheDocument();
            expect(screen.getByText(/Product deleted successfully!/i)).toBeInTheDocument();
        });
    });
});
