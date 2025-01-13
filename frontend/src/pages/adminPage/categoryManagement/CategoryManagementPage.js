import React, { useState, useEffect, useCallback } from 'react';
import Header from '../../../components/common/Header/Header';
import LoadingSpinner from '../../../components/common/LoadingSpinner/LoadingSpinner';
import './CategoryManagementPage.css';

function CategoryManagementPage() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [message, setMessage] = useState(null);
    const [newCategory, setNewCategory] = useState({
        name: '',
        description: ''
    });

    const fetchCategories = useCallback(async () => {
        try {
            setLoading(true);
            const response = await fetch('http://localhost:8000/watches/categories');
            if (!response.ok) throw new Error('Failed to fetch categories');
            const data = await response.json();
            setCategories(data);
        } catch (err) {
            console.error('Fetch error:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchCategories();
    }, [fetchCategories]);

    const handleAddCategory = async () => {
        if (!newCategory.name || !newCategory.description) {
            setMessage('Please fill in both name and description.');
            return;
        }

        try {
            setLoading(true);
            setMessage('Adding category...');
            
            const response = await fetch('http://localhost:8000/watches/categories', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(newCategory),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => null);
                throw new Error(errorData?.detail || 'Failed to add category');
            }

            const createdCategory = await response.json();
            setCategories(prev => [...prev, createdCategory]);
            setMessage('Category added successfully!');

            // Reset form
            setNewCategory({ name: '', description: '' });

            // Clear success message after 5 seconds
            setTimeout(() => {
                setMessage(null);
            }, 5000);
        } catch (err) {
            console.error('Add category error:', err);
            setMessage(`Failed to add category: ${err.message}`);
        } finally {
            setLoading(false);
        }
    };

    if (loading && categories.length === 0) return <LoadingSpinner />;

    return (
        <div className="main-content">
            <Header />
            <div className="scrollable-container">
                <div className="category-content">
                    <h1>Manage Categories</h1>
                    {message && <div className="message">{message}</div>}
                    
                    <div className="category-form">
                        <div className="form-section">
                            <h3>Add New Category</h3>
                            <input
                                type="text"
                                placeholder="Category Name *"
                                value={newCategory.name}
                                onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                            />
                            <textarea
                                placeholder="Category Description *"
                                value={newCategory.description}
                                onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
                            />
                            <button onClick={handleAddCategory} className="add-category-btn">
                                Add Category
                            </button>
                        </div>
                    </div>

                    <div className="table-container">
                        <table className="category-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Name</th>
                                    <th>Description</th>
                                </tr>
                            </thead>
                            <tbody>
                                {categories.map((category) => (
                                    <tr key={category.category_id}>
                                        <td>{category.category_id}</td>
                                        <td>{category.name}</td>
                                        <td>{category.description}</td>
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

export default CategoryManagementPage; 