import React, { useState, useEffect, useCallback } from 'react';
import './categoryManagementPage.css';
import Header from '../../components/common/Header/Header';
import LoadingSpinner from '../../components/common/LoadingSpinner/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage/ErrorMessage';

const CategoryManagementPage = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [message, setMessage] = useState(null);
    const [newCategory, setNewCategory] = useState({ name: '', description: '' });

    const fetchCategories = useCallback(async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            if (!token) {
                setError('User is not logged in. Please login to continue.');
                return;
            }
            const response = await fetch('http://localhost:8000/watches/categories', {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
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
            setMessage('Please fill all fields.');
            return;
        }
    
        try {
            setLoading(true);
            const token = localStorage.getItem('token'); // Token alın
            if (!token) {
                setMessage('User is not logged in. Please login to continue.');
                return;
            }
    
            const response = await fetch('/watches/categories', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`, // Authorization başlığı
                },
                body: JSON.stringify(newCategory),
            });
    
            if (!response.ok) {
                const errorData = await response.json();
                setMessage(errorData.detail || 'Failed to add category.');
                return;
            }
    
            const createdCategory = await response.json();
            setCategories((prev) => [...prev, createdCategory]);
            setMessage('Category added successfully!');
            setNewCategory({ name: '', description: '' });
        } catch (err) {
            console.error('Add category error:', err);
            setMessage('Failed to add category.');
        } finally {
            setLoading(false);
        }
    };
    
    
    const handleDeleteCategory = async (categoryId) => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token'); // Token alın
            if (!token) {
                setMessage('User is not logged in. Please login to continue.');
                return;
            }
    
            const response = await fetch(`/watches/categories/${categoryId}`, {
                method: 'DELETE',
                headers: {
                    Authorization: `Bearer ${token}`, // Authorization başlığı
                },
            });
    
            if (!response.ok) {
                const errorData = await response.json();
                setMessage(errorData.detail || 'Failed to delete category.');
                return;
            }
    
            setCategories((prev) => prev.filter((category) => category.category_id !== categoryId));
            setMessage('Category deleted successfully!');
        } catch (err) {
            console.error('Delete category error:', err);
            setMessage('Failed to delete category.');
        } finally {
            setLoading(false);
        }
    };
    

    if (loading) return <LoadingSpinner />;
    if (error) return <ErrorMessage message={error} />;

    return (
        <div className="category-management-page">
            <Header />
            <div className="category-management-container">
                <h1>Category Management</h1>
                {message && <div className="message">{message}</div>}

                {/* Add Category Form */}
                <div className="category-form">
                    <input
                        type="text"
                        placeholder="Category Name"
                        value={newCategory.name}
                        onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                    />
                    <input
                        type="text"
                        placeholder="Category Description"
                        value={newCategory.description}
                        onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
                    />
                    <button onClick={handleAddCategory}>Add Category</button>
                </div>

                {/* Category List */}
                <table className="category-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Description</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {categories.map((category) => (
                            <tr key={category.category_id}>
                                <td>{category.category_id}</td>
                                <td>{category.name}</td>
                                <td>{category.description}</td>
                                <td>
                                    <button onClick={() => handleDeleteCategory(category.category_id)}>Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default React.memo(CategoryManagementPage);
