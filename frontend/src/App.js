import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';
import Login from './pages/loginPage/Login';
import Register from './pages/registerPage/Register';
import Main from './pages/mainPage/mainPage';
import ProductPage from './pages/productPage/ProductPage';
import ListWatches from './pages/listWatches/ListWatches';
import SearchPage from './pages/searchPage/searchPage';

function App() {
    return (
        <div className="App">
            <Router>
                <Routes>
                    <Route path="/" element={<Main />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/signup" element={<Register />} />
                    <Route path="/productpage/:watchId" element={<ProductPage />} />
                    <Route path="/watches" element={<ListWatches />} />
                    <Route path="/searchPage" element={<SearchPage />} />
                </Routes>
            </Router>
        </div>
    );
}

export default App;