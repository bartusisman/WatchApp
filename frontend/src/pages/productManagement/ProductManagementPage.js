import React, { useState, useEffect, useCallback, useMemo } from 'react';
import './ProductManagementPage.css';
import Header from '../../components/common/Header/Header';
import LoadingSpinner from '../../components/common/LoadingSpinner/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage/ErrorMessage';

const API_BASE_URL = 'http://localhost:8000'; 

function ProductManagementPage() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [message, setMessage] = useState(null);

    const [newProduct, setNewProduct] = useState({
        model: '',
        reference_number: '',
        case_material: '',
        dial_color: '',
        year: '',
        brand_id: '',
        condition_id: '',
        status_id: '',
        description: '',
        price: '',
        stock: '',
        warranty_status: '',
        distributor: ''
    });

    // Fetch all products
    const fetchProducts = useCallback(async () => {
        try {
            setLoading(true);
            const response = await fetch(`${API_BASE_URL}/watches/`);
            if (!response.ok) throw new Error('Failed to fetch products');
            const data = await response.json();
            setProducts(data);
        } catch (err) {
            console.error('Fetch error:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    // Add a new product
    const handleAddProduct = async () => {
        const requiredFields = [
            'model', 'reference_number', 'case_material', 'dial_color', 'year',
            'brand_id', 'condition_id', 'status_id', 'description',
            'price', 'stock', 'warranty_status', 'distributor'
        ];
        const missingFields = requiredFields.filter((field) => !newProduct[field]);

        if (missingFields.length > 0) {
            setMessage(`Please fill all required fields: ${missingFields.join(', ')}.`);
            return;
        }

        // Convert numeric fields to numbers
        const formattedProduct = {
            ...newProduct,
            year: parseInt(newProduct.year),
            brand_id: parseInt(newProduct.brand_id),
            condition_id: parseInt(newProduct.condition_id),
            status_id: parseInt(newProduct.status_id),
            price: parseFloat(newProduct.price),
            stock: parseInt(newProduct.stock)
        };

        try {
            setLoading(true);
            setMessage('Adding product...');
            
            const response = await fetch(`${API_BASE_URL}/watches/watches/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formattedProduct),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => null);
                throw new Error(errorData?.detail || 'Failed to add product');
            }

            const createdProduct = await response.json();
            setProducts((prev) => [...prev, createdProduct]);
            setMessage('Product added successfully! The product list has been updated.');

            // Reset the form
            setNewProduct({
                model: '',
                reference_number: '',
                case_material: '',
                dial_color: '',
                year: '',
                brand_id: '',
                condition_id: '',
                status_id: '',
                description: '',
                price: '',
                stock: '',
                warranty_status: '',
                distributor: ''
            });

            // Clear success message after 5 seconds
            setTimeout(() => {
                setMessage(null);
            }, 5000);
        } catch (err) {
            console.error('Add product error:', err);
            setMessage(`Failed to add product: ${err.message}`);
        } finally {
            setLoading(false);
        }
    };

    // Delete a product
    const handleDeleteProduct = useCallback(async (id) => {
        try {
            setLoading(true);
            const response = await fetch(`${API_BASE_URL}/watches/${id}`, {
                method: 'DELETE',
            });

            if (!response.ok) throw new Error('Failed to delete product');

            setProducts((prev) => prev.filter((product) => product.watch_id !== id));
            setMessage('Product deleted successfully!');
        } catch (err) {
            console.error('Delete product error:', err);
            setMessage('Failed to delete product.');
        } finally {
            setLoading(false);
        }
    }, []);

    const memoizedProducts = useMemo(() => products, [products]);

    if (loading) return <LoadingSpinner />;
    if (error) return <ErrorMessage message={error} />;

    const handlePositiveNumberInput = (e, key) => {
        const value = parseInt(e.target.value, 10);
        if (value >= 0 || e.target.value === '') {
            setNewProduct({ ...newProduct, [key]: value });
        }
    };

    return (
        <div className="main-content">
            <Header />
            <div className="scrollable-container">
                <div className="product-content">
                    <h1>Manage Products</h1>
                    {message && <div className="message">{message}</div>}
                    
                    <div className="product-form">
                        <div className="form-section">
                            <h3>Basic Information</h3>
                            <input
                                type="text"
                                placeholder="Model Name *"
                                value={newProduct.model}
                                onChange={(e) => setNewProduct({ ...newProduct, model: e.target.value })}
                            />
                            <input
                                type="text"
                                placeholder="Reference Number *"
                                value={newProduct.reference_number}
                                onChange={(e) => setNewProduct({ ...newProduct, reference_number: e.target.value })}
                            />
                            <input
                                type="number"
                                placeholder="Year (e.g., 2024) *"
                                value={newProduct.year}
                                onChange={(e) => handlePositiveNumberInput(e, 'year')}
                            />
                        </div>

                        <div className="form-section">
                            <h3>Physical Characteristics</h3>
                            <input
                                type="text"
                                placeholder="Case Material *"
                                value={newProduct.case_material}
                                onChange={(e) => setNewProduct({ ...newProduct, case_material: e.target.value })}
                            />
                            <input
                                type="text"
                                placeholder="Dial Color *"
                                value={newProduct.dial_color}
                                onChange={(e) => setNewProduct({ ...newProduct, dial_color: e.target.value })}
                            />
                            <textarea
                                placeholder="Description *"
                                value={newProduct.description}
                                onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                            />
                        </div>

                        <div className="form-section">
                            <h3>Product Details</h3>
                            <input
                                type="number"
                                placeholder="Brand ID *"
                                value={newProduct.brand_id}
                                onChange={(e) => handlePositiveNumberInput(e, 'brand_id')}
                            />
                            <input
                                type="number"
                                placeholder="Condition ID *"
                                value={newProduct.condition_id}
                                onChange={(e) => handlePositiveNumberInput(e, 'condition_id')}
                            />
                            <input
                                type="number"
                                placeholder="Status ID *"
                                value={newProduct.status_id}
                                onChange={(e) => handlePositiveNumberInput(e, 'status_id')}
                            />
                        </div>

                        <div className="form-section">
                            <h3>Inventory & Pricing</h3>
                            <input
                                type="number"
                                placeholder="Price ($) *"
                                value={newProduct.price}
                                onChange={(e) => handlePositiveNumberInput(e, 'price')}
                            />
                            <input
                                type="number"
                                placeholder="Stock Quantity *"
                                value={newProduct.stock}
                                onChange={(e) => handlePositiveNumberInput(e, 'stock')}
                            />
                        </div>

                        <div className="form-section">
                            <h3>Additional Information</h3>
                            <input
                                type="text"
                                placeholder="Warranty Status *"
                                value={newProduct.warranty_status}
                                onChange={(e) => setNewProduct({ ...newProduct, warranty_status: e.target.value })}
                            />
                            <input
                                type="text"
                                placeholder="Distributor Name *"
                                value={newProduct.distributor}
                                onChange={(e) => setNewProduct({ ...newProduct, distributor: e.target.value })}
                            />
                        </div>

                        <div className="form-actions">
                            <button onClick={handleAddProduct} className="add-product-btn">
                                Add Product
                            </button>
                        </div>
                    </div>

                    <div className="table-container">
                        <table className="product-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Model</th>
                                    <th>Price</th>
                                    <th>Stock</th>
                                    <th>Remove Product</th>
                                </tr>
                            </thead>
                            <tbody>
                                {memoizedProducts.map((product) => (
                                    <tr key={product.watch_id}>
                                        <td>{product.watch_id}</td>
                                        <td>{product.model}</td>
                                        <td>${product.price}</td>
                                        <td>{product.stock}</td>
                                        <td>
                                            <button onClick={() => handleDeleteProduct(product.watch_id)}>Remove</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default React.memo(ProductManagementPage);
