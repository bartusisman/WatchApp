import React, { useState, useEffect, useCallback, useMemo } from 'react';
import './ProductManagementPage.css';
import Header from '../../components/common/Header/Header';
import LoadingSpinner from '../../components/common/LoadingSpinner/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage/ErrorMessage';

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
        distributor: '',
        image_data: '',
    });

    // Fetch all products
    const fetchProducts = useCallback(async () => {
        try {
            setLoading(true);
            const response = await fetch('/watches/');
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
        // Validate form inputs
        const requiredFields = [
            'model', 'reference_number', 'case_material', 'dial_color', 'year',
            'brand_id', 'condition_id', 'status_id', 'description',
            'price', 'stock', 'warranty_status', 'distributor', 'image_data'
        ];
        const missingFields = requiredFields.filter((field) => !newProduct[field]);

        if (missingFields.length > 0) {
            setMessage(`Please fill all required fields: ${missingFields.join(', ')}.`);
            return;
        }

        try {
            setLoading(true);
            const response = await fetch('/watches/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(newProduct),
            });

            if (!response.ok) throw new Error('Failed to add product');

            const createdProduct = await response.json();
            setProducts((prev) => [...prev, createdProduct]);
            setMessage('Product added successfully!');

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
                distributor: '',
                image_data: '',
            });
        } catch (err) {
            console.error('Add product error:', err);
            setMessage('Failed to add product.');
        } finally {
            setLoading(false);
        }
    };

    // Delete a product
    const handleDeleteProduct = useCallback(async (id) => {
        try {
            setLoading(true);
            const response = await fetch(`/watches/${id}`, {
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

    // Memoized sorted products
    const memoizedProducts = useMemo(() => {
        return products;
    }, [products]);

    if (loading) return <LoadingSpinner />;
    if (error) return <ErrorMessage message={error} />;

    return (
        <div className="product-management-page">
            <Header />
            <div className="product-management-container">
                <h1>Product Management</h1>
                {message && <div className="message">{message}</div>}

                <div className="product-form">
                    <input
                        type="text"
                        placeholder="Model"
                        value={newProduct.model}
                        onChange={(e) => setNewProduct({ ...newProduct, model: e.target.value })}
                    />
                    <input
                        type="text"
                        placeholder="Reference Number"
                        value={newProduct.reference_number}
                        onChange={(e) => setNewProduct({ ...newProduct, reference_number: e.target.value })}
                    />
                    <input
                        type="text"
                        placeholder="Case Material"
                        value={newProduct.case_material}
                        onChange={(e) => setNewProduct({ ...newProduct, case_material: e.target.value })}
                    />
                    <input
                        type="text"
                        placeholder="Dial Color"
                        value={newProduct.dial_color}
                        onChange={(e) => setNewProduct({ ...newProduct, dial_color: e.target.value })}
                    />
                    <input
                        type="number"
                        placeholder="Year"
                        value={newProduct.year}
                        onChange={(e) => setNewProduct({ ...newProduct, year: parseInt(e.target.value) || '' })}
                    />
                    <input
                        type="number"
                        placeholder="Price"
                        value={newProduct.price}
                        onChange={(e) => setNewProduct({ ...newProduct, price: parseFloat(e.target.value) || '' })}
                    />
                    <input
                        type="number"
                        placeholder="Stock"
                        value={newProduct.stock}
                        onChange={(e) => setNewProduct({ ...newProduct, stock: parseInt(e.target.value) || '' })}
                    />
                    <textarea
                        placeholder="Description"
                        value={newProduct.description}
                        onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                    />
                    <input
                        type="text"
                        placeholder="Warranty Status"
                        value={newProduct.warranty_status}
                        onChange={(e) => setNewProduct({ ...newProduct, warranty_status: e.target.value })}
                    />
                    <input
                        type="text"
                        placeholder="Distributor"
                        value={newProduct.distributor}
                        onChange={(e) => setNewProduct({ ...newProduct, distributor: e.target.value })}
                    />
                    <input
                        type="text"
                        placeholder="Image Data"
                        value={newProduct.image_data}
                        onChange={(e) => setNewProduct({ ...newProduct, image_data: e.target.value })}
                    />
                    <button onClick={handleAddProduct}>Add Product</button>
                </div>

                <table className="product-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Model</th>
                            <th>Price</th>
                            <th>Stock</th>
                            <th>Actions</th>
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
                                    <button onClick={() => handleDeleteProduct(product.watch_id)}>Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default React.memo(ProductManagementPage);
