import React, { useState } from "react";
import "./AddressForm.css";
import PropTypes from 'prop-types';

function AddressForm({ onSubmit, onCancel }) {
    const [formData, setFormData] = useState({
        fullName: "",
        phoneNumber: "",
        address: "",
        city: "",
        state: "",
        zipCode: "",
    });
    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    const validateForm = () => {
        const newErrors = {};
        
        if (!formData.fullName.trim()) {
            newErrors.fullName = "Full name is required";
        }

        if (!formData.phoneNumber.trim()) {
            newErrors.phoneNumber = "Phone number is required";
        } else if (!/^\d{10}$/.test(formData.phoneNumber.trim())) {
            newErrors.phoneNumber = "Phone number must be 10 digits";
        }

        if (!formData.address.trim()) {
            newErrors.address = "Address is required";
        }

        if (!formData.city.trim()) {
            newErrors.city = "City is required";
        }

        if (!formData.state.trim()) {
            newErrors.state = "State is required";
        }

        if (!formData.zipCode.trim()) {
            newErrors.zipCode = "ZIP code is required";
        } else if (!/^\d{5}$/.test(formData.zipCode.trim())) {
            newErrors.zipCode = "ZIP code must be 5 digits";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isSubmitting) return;

        if (!validateForm()) {
            return;
        }

        try {
            setIsSubmitting(true);
            await onSubmit(formData);
        } catch (error) {
            console.error("Error submitting address:", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        // Clear error when user starts typing
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ""
            }));
        }
    };

    return (
        <div className="address-container">
            <div className="address-card">
                <div className="address-header">
                    <h1>Shipping Address</h1>
                    <button className="cancel-button" onClick={onCancel}>
                        Cancel
                    </button>
                </div>

                <div className="address-title">
                    <img src="/images/payment/location.webp" alt="Location Icon" className="location-image" />
                    <h2>Enter your shipping details</h2>
                </div>

                <form onSubmit={handleSubmit} className="address-form">
                    <div className="address-form-group">
                        <label>Full Name</label>
                        <input
                            type="text"
                            name="fullName"
                            value={formData.fullName}
                            onChange={handleInputChange}
                            placeholder="John Doe"
                        />
                        {errors.fullName && <span className="error-message">{errors.fullName}</span>}
                    </div>

                    <div className="address-form-group">
                        <label>Phone Number</label>
                        <input
                            type="tel"
                            name="phoneNumber"
                            value={formData.phoneNumber}
                            onChange={handleInputChange}
                            placeholder="1234567890"
                            maxLength="10"
                        />
                        {errors.phoneNumber && <span className="error-message">{errors.phoneNumber}</span>}
                    </div>

                    <div className="address-form-group">
                        <label>Address</label>
                        <textarea
                            name="address"
                            value={formData.address}
                            onChange={handleInputChange}
                            placeholder="Enter your street address"
                            rows="3"
                        />
                        {errors.address && <span className="error-message">{errors.address}</span>}
                    </div>

                    <div className="address-row">
                        <div className="address-form-group half-width">
                            <label>City</label>
                            <input
                                type="text"
                                name="city"
                                value={formData.city}
                                onChange={handleInputChange}
                                placeholder="City"
                            />
                            {errors.city && <span className="error-message">{errors.city}</span>}
                        </div>
                        <div className="address-form-group half-width">
                            <label>State</label>
                            <input
                                type="text"
                                name="state"
                                value={formData.state}
                                onChange={handleInputChange}
                                placeholder="State"
                            />
                            {errors.state && <span className="error-message">{errors.state}</span>}
                        </div>
                    </div>

                    <div className="address-form-group">
                        <label>ZIP Code</label>
                        <input
                            type="text"
                            name="zipCode"
                            value={formData.zipCode}
                            onChange={handleInputChange}
                            placeholder="12345"
                            maxLength="5"
                        />
                        {errors.zipCode && <span className="error-message">{errors.zipCode}</span>}
                    </div>

                    <button 
                        type="submit" 
                        className="address-submit-button"
                        disabled={isSubmitting}
                    >
                        <div className="button-content">
                            <span className="button-text">
                                {isSubmitting ? 'Processing...' : 'Continue to Payment'}
                            </span>
                            {isSubmitting && <div className="loading-spinner" />}
                        </div>
                    </button>
                </form>
            </div>
        </div>
    );
}

AddressForm.propTypes = {
    onSubmit: PropTypes.func.isRequired,
    onCancel: PropTypes.func.isRequired
};

export default AddressForm; 