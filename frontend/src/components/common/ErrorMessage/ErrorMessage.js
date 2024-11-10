import React from 'react';
import './ErrorMessage.css';

function ErrorMessage({ message }) {
    return (
        <div className="error-container">
            <div className="error-content">
                <h2>Oops! Something went wrong</h2>
                <p>{message}</p>
                <button onClick={() => window.location.reload()} className="retry-button">
                    Try Again
                </button>
            </div>
        </div>
    );
}

export default ErrorMessage;