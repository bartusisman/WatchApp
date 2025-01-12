import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import "./App.css";
import Login from "./pages/loginPage/Login";
import Register from "./pages/registerPage/Register";
import Main from "./pages/mainPage/mainPage";
import ProductPage from "./pages/productPage/ProductPage";
import ShoppingCartPage from "./pages/shoppingCartPage/ShoppingCartPage";
import WatchesPage from "./pages/watches/WatchesPage";
import MockPayment from "./pages/MockPayment/mockPayment";
import CategoryWatchesPage from "./pages/categoryWatchesPage/CategoryWatchesPage";
import OrderPage from "./pages/OrderPage/OrderPage";
import WishlistPage from "./pages/WishlistPage/WishlistPage";
import AdminPage from "./pages/adminPage/AdminPage";
import ReviewManagement from "./pages/adminPage/ReviewManagement";
import { ShoppingCartProvider } from "./context/ShoppingCartContext";
import { WishlistProvider } from "./context/WishlistContext";
import ProductManagementPage from "./pages/productManagement/ProductManagementPage"; 
import SalesManagerAdminPage from "./pages/adminPage/SalesManagerAdminPage"; 
import ManageStock from "./pages/adminPage/ManageStock";
import DeliveryList from "./pages/adminPage/deliveryManagement/DeliveryList";
import DeliveryDetails from "./pages/adminPage/deliveryManagement/DeliveryDetails";

function App() {
    return (
        <div className="App">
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
                            <Route path="/mockPayment" element={<MockPayment />} />
                            <Route path="/orders" element={<OrderPage />} />
                            <Route path="/wishlist" element={<WishlistPage />} />
                            <Route path="/admin" element={<AdminPage />} />
                            <Route path="/admin/reviews" element={<ReviewManagement />} />
                            <Route path="/admin/products" element={<ProductManagementPage />} /> 
                            <Route path="/admin/sales-manager" element={<SalesManagerAdminPage />} />
                            <Route path="/admin/stock" element={<ManageStock />} />
                            <Route path="/admin/deliveries" element={<DeliveryList />} />
                            <Route path="/admin/deliveries/:id" element={<DeliveryDetails />} />
                        </Routes>
                    </Router>
                </ShoppingCartProvider>
            </WishlistProvider>
        </div>
    );
}

export default App;


import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import "./App.css";
import Login from "./pages/loginPage/Login";
import Register from "./pages/registerPage/Register";
import Main from "./pages/mainPage/mainPage";
import ProductPage from "./pages/productPage/ProductPage";
import ShoppingCartPage from "./pages/shoppingCartPage/ShoppingCartPage";
import WatchesPage from "./pages/watches/WatchesPage";
import MockPayment from "./pages/MockPayment/mockPayment";
import CategoryWatchesPage from "./pages/categoryWatchesPage/CategoryWatchesPage";
import OrderPage from "./pages/OrderPage/OrderPage";
import WishlistPage from "./pages/WishlistPage/WishlistPage";
import AdminPage from "./pages/adminPage/AdminPage";
import ReviewManagement from "./pages/adminPage/ReviewManagement";
import { ShoppingCartProvider } from "./context/ShoppingCartContext";
import { WishlistProvider } from "./context/WishlistContext";
import ProductManagementPage from "./pages/productManagement/ProductManagementPage"; 
import SalesManagerAdminPage from "./pages/adminPage/SalesManagerAdminPage"; 
import CategoryManagementPage from './pages/adminPage/categoryManagementPage';


function App() {
    return (
        <div className="App">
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
                            <Route path="/mockPayment" element={<MockPayment />} />
                            <Route path="/orders" element={<OrderPage />} />
                            <Route path="/wishlist" element={<WishlistPage />} />
                            <Route path="/admin" element={<AdminPage />} />
                            <Route path="/admin/reviews" element={<ReviewManagement />} />
                            <Route path="/admin/products" element={<ProductManagementPage />} /> 
                            <Route path="/admin/sales-manager" element={<SalesManagerAdminPage />} />
                            <Route path="/category-management" element={<CategoryManagementPage />} />
                        </Routes>
                    </Router>
                </ShoppingCartProvider>
            </WishlistProvider>
        </div>
    );
}

export default App;

