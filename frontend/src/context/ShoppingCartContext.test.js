import React from 'react';
import { render, act } from '@testing-library/react';
import { ShoppingCartProvider, useShoppingCart } from './ShoppingCartContext';

// Mock Component to test the context
const TestComponent = () => {
    const { cart, addToCart, updateCartItemQuantity, removeFromCart, clearCart } = useShoppingCart();
    return (
        <>
            <div data-testid="cart-length">{cart.length}</div>
            <button onClick={() => addToCart({ watch_id: 1, model: 'Rolex' })} data-testid="add-item">
                Add Item
            </button>
            <button onClick={() => updateCartItemQuantity(1, 2)} data-testid="update-item">
                Update Quantity
            </button>
            <button onClick={() => removeFromCart(1)} data-testid="remove-item">
                Remove Item
            </button>
            <button onClick={() => clearCart()} data-testid="clear-cart">
                Clear Cart
            </button>
        </>
    );
};

describe('ShoppingCartContext', () => {
    test('initial cart is empty', () => {
        const { getByTestId } = render(
            <ShoppingCartProvider>
                <TestComponent />
            </ShoppingCartProvider>
        );
        expect(getByTestId('cart-length').textContent).toBe('0');
    });

    test('adds item to the cart', () => {
        const { getByTestId } = render(
            <ShoppingCartProvider>
                <TestComponent />
            </ShoppingCartProvider>
        );

        const addButton = getByTestId('add-item');
        act(() => {
            addButton.click();
        });

        expect(getByTestId('cart-length').textContent).toBe('1');
    });

    test('updates item quantity in the cart', () => {
        const { getByTestId } = render(
            <ShoppingCartProvider>
                <TestComponent />
            </ShoppingCartProvider>
        );

        const addButton = getByTestId('add-item');
        const updateButton = getByTestId('update-item');

        act(() => {
            addButton.click();
            updateButton.click();
        });

        // Verify cart contains the item with updated quantity
        const { cart } = useShoppingCart();
        expect(cart[0].quantity).toBe(2);
    });

    test('removes item from the cart', () => {
        const { getByTestId } = render(
            <ShoppingCartProvider>
                <TestComponent />
            </ShoppingCartProvider>
        );

        const addButton = getByTestId('add-item');
        const removeButton = getByTestId('remove-item');

        act(() => {
            addButton.click();
            removeButton.click();
        });

        expect(getByTestId('cart-length').textContent).toBe('0');
    });

    test('clears the cart', () => {
        const { getByTestId } = render(
            <ShoppingCartProvider>
                <TestComponent />
            </ShoppingCartProvider>
        );

        const addButton = getByTestId('add-item');
        const clearButton = getByTestId('clear-cart');

        act(() => {
            addButton.click();
            addButton.click();
            clearButton.click();
        });

        expect(getByTestId('cart-length').textContent).toBe('0');
    });
});
