import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import OrderPage from "./OrderPage";
import { BrowserRouter } from "react-router-dom";

// Mock dependencies
jest.mock("../../components/common/Header/Header", () => () => <header>Mock Header</header>);
jest.mock("../InvoicePage/InvoicePage", () => ({ orderId, onClose }) => (
    <div data-testid="invoice-modal">
        <button onClick={onClose}>Close Invoice</button>
        <p>Invoice for Order #{orderId}</p>
    </div>
));
jest.mock("./components/orderTimeLine/OrderTimeLine", () => ({ status }) => (
    <div data-testid="order-timeline">{`Status: ${status}`}</div>
));

// Mock fetch API
global.fetch = jest.fn();

const renderWithRouter = (ui) => {
    return render(<BrowserRouter>{ui}</BrowserRouter>);
};

describe("OrderPage Component", () => {
    beforeEach(() => {
        fetch.mockClear();
        localStorage.clear();
    });

    test("displays loading spinner while fetching orders", async () => {
        fetch.mockImplementationOnce(() =>
            Promise.resolve({
                ok: true,
                json: () => Promise.resolve([]),
            })
        );

        renderWithRouter(<OrderPage />);
        expect(screen.getByTestId("loading-spinner")).toBeInTheDocument();

        await waitFor(() => {
            expect(screen.queryByTestId("loading-spinner")).not.toBeInTheDocument();
        });
    });

    test("displays error message if user is not logged in", async () => {
        renderWithRouter(<OrderPage />);
        await waitFor(() => {
            expect(screen.getByText(/User is not logged in/i)).toBeInTheDocument();
        });
    });

    test("renders orders fetched from the API", async () => {
        localStorage.setItem("user_id", "1");

        const mockOrders = [
            {
                order_id: 1,
                created_at: "2023-01-10T12:34:56",
                status: "processing",
                total_price: 10000,
                items: [
                    {
                        order_item_id: 1,
                        watch_id: 1,
                        quantity: 2,
                        watchDetails: { model: "Rolex Submariner", price: 5000, image_data: "base64image" },
                    },
                ],
            },
        ];

        fetch
            .mockImplementationOnce(() =>
                Promise.resolve({
                    ok: true,
                    json: () => Promise.resolve(mockOrders),
                })
            )
            .mockImplementationOnce(() =>
                Promise.resolve({
                    ok: true,
                    json: () => Promise.resolve(mockOrders[0].items[0].watchDetails),
                })
            );

        renderWithRouter(<OrderPage />);

        await waitFor(() => {
            expect(screen.getByText(/Order #1/i)).toBeInTheDocument();
            expect(screen.getByText(/Rolex Submariner/i)).toBeInTheDocument();
        });
    });

    test("toggles invoice modal visibility", async () => {
        localStorage.setItem("user_id", "1");

        const mockOrders = [
            {
                order_id: 1,
                created_at: "2023-01-10T12:34:56",
                status: "processing",
                total_price: 10000,
                items: [],
            },
        ];

        fetch.mockImplementationOnce(() =>
            Promise.resolve({
                ok: true,
                json: () => Promise.resolve(mockOrders),
            })
        );

        renderWithRouter(<OrderPage />);

        await waitFor(() => {
            expect(screen.getByText(/Order #1/i)).toBeInTheDocument();
        });

        const toggleButton = screen.getByText(/Show Invoice/i);
        fireEvent.click(toggleButton);

        await waitFor(() => {
            expect(screen.getByTestId("invoice-modal")).toBeInTheDocument();
            expect(screen.getByText(/Invoice for Order #1/i)).toBeInTheDocument();
        });

        const closeButton = screen.getByText(/Close Invoice/i);
        fireEvent.click(closeButton);

        await waitFor(() => {
            expect(screen.queryByTestId("invoice-modal")).not.toBeInTheDocument();
        });
    });

    test("cancels an order successfully", async () => {
        localStorage.setItem("user_id", "1");
        localStorage.setItem("token", "mockToken");

        const mockOrders = [
            {
                order_id: 1,
                created_at: "2023-01-10T12:34:56",
                status: "processing",
                total_price: 10000,
                items: [],
            },
        ];

        fetch
            .mockImplementationOnce(() =>
                Promise.resolve({
                    ok: true,
                    json: () => Promise.resolve(mockOrders),
                })
            )
            .mockImplementationOnce(() =>
                Promise.resolve({
                    ok: true,
                })
            );

        renderWithRouter(<OrderPage />);

        await waitFor(() => {
            expect(screen.getByText(/Order #1/i)).toBeInTheDocument();
        });

        const cancelButton = screen.getByText(/Cancel Order/i);
        fireEvent.click(cancelButton);

        await waitFor(() => {
            expect(fetch).toHaveBeenCalledWith(
                expect.stringContaining("/orders/cancel/1"),
                expect.objectContaining({
                    method: "POST",
                    headers: expect.objectContaining({
                        Authorization: "Bearer mockToken",
                    }),
                })
            );
        });
    });

    test("displays an error message when canceling an order fails", async () => {
        localStorage.setItem("user_id", "1");
        localStorage.setItem("token", "mockToken");

        const mockOrders = [
            {
                order_id: 1,
                created_at: "2023-01-10T12:34:56",
                status: "processing",
                total_price: 10000,
                items: [],
            },
        ];

        fetch
            .mockImplementationOnce(() =>
                Promise.resolve({
                    ok: true,
                    json: () => Promise.resolve(mockOrders),
                })
            )
            .mockImplementationOnce(() => Promise.reject(new Error("Cancel order error")));

        renderWithRouter(<OrderPage />);

        await waitFor(() => {
            expect(screen.getByText(/Order #1/i)).toBeInTheDocument();
        });

        const cancelButton = screen.getByText(/Cancel Order/i);
        fireEvent.click(cancelButton);

        await waitFor(() => {
            expect(screen.getByText(/Failed to cancel order/i)).toBeInTheDocument();
        });
    });
});
