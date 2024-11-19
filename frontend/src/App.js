import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';
import Login from './pages/loginPage/Login';
import Register from './pages/registerPage/Register';
import Main from './pages/mainPage/mainPage';
import ProductPage from './pages/productPage/ProductPage';
import ListWatches from './pages/listWatches/ListWatches';
import SearchPage from './pages/searchPage/searchPage';
import ShoppingCartPage from './pages/shoppingCartPage/ShoppingCartPage';

import { ShoppingCartProvider } from './context/ShoppingCartContext';

function App() {
    return (
        <div className="App">
            <ShoppingCartProvider>
                <Router>
                    <Routes>
                        <Route path="/" element={<Main />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/signup" element={<Register />} />
                        <Route path="/productpage/:watchId" element={<ProductPage />} />
                        <Route path="/watches" element={<ListWatches />} />
                        <Route path="/searchPage" element={<SearchPage />} />
                        <Route path="/cart" element={<ShoppingCartPage />} />
                        <Route path="/product/:id" element={<ProductPage />} />
                    </Routes>
                </Router>
            </ShoppingCartProvider>
        </div>
    );
}

export default App;