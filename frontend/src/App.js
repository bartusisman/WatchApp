import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';
import Login from './pages/loginPage/Login';
import Register from './pages/registerPage/Register';
import Main from './pages/mainPage/mainPage';
import ProductPage from './pages/productPage/ProductPage';
import ShoppingCartPage from './pages/shoppingCartPage/ShoppingCartPage';
import WatchesPage from './pages/watches/WatchesPage';
import MockPayment from './pages/MockPayment/mockPayment';
import CategoryWatchesPage from './pages/categoryWatchesPage/CategoryWatchesPage';
import OrderPage from './pages/OrderPage/OrderPage';
import WishlistPage from "./pages/WishlistPage/WishlistPage";
import { ShoppingCartProvider } from './context/ShoppingCartContext';
import { WishlistProvider } from "./context/WishlistContext";

function App() {
    return (
        <div className="App">
            {/* Wrap with both WishlistProvider and ShoppingCartProvider */}
            <WishlistProvider>
                <ShoppingCartProvider>
                    <Router>
                        <Routes>
                            <Route path="/" element={<Main />} />
                            <Route path="/login" element={<Login />} />
                            <Route path="/signup" element={<Register />} />
                            <Route path="/productpage/:watchId" element={<ProductPage />} />
                            <Route path="/watches" element={<WatchesPage />} />
                            <Route path="/cart" element={<ShoppingCartPage />} />
                            <Route path="/categories/:categoryId" element={<CategoryWatchesPage />} />
                            <Route path="/product/:id" element={<ProductPage />} />
                            <Route path="/mockPayment" element={<MockPayment />} />
                            <Route path="/orders" element={<OrderPage />} />
                            <Route path="/wishlist" element={<WishlistPage />} />
                        </Routes>              
                    </Router>
                </ShoppingCartProvider>
            </WishlistProvider>
        </div>
    );
}

export default App;
