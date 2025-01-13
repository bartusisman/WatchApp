import React from 'react';
import './OrderTimeLine.css';
import {FaTruck, FaCheckCircle } from 'react-icons/fa';
import { MdPendingActions } from 'react-icons/md';

const getStatusIndex = (status) => {
    const statusMap = {
        'processing': 0,
        'in-transit': 1,
        'delivered': 2
    };
    return statusMap[status.toLowerCase()] || 0;
};

const OrderTimeline = ({ status }) => {
    const currentStep = getStatusIndex(status);

    const timelineSteps = [
        {
            icon: <MdPendingActions className="timeline-icon" />,
            label: 'Processing',
            description: 'Order is being processed'
        },
        {
            icon: <FaTruck className="timeline-icon" />,
            label: 'In Transit',
            description: 'Order is on the way'
        },
        {
            icon: <FaCheckCircle className="timeline-icon" />,
            label: 'Delivered',
            description: 'Order has been delivered'
        }
    ];

    return (
        <div className="timeline-container">
            <div className="timeline">
                {timelineSteps.map((step, index) => (
                    <div 
                        key={index} 
                        className={`timeline-step ${index <= currentStep ? 'active' : ''}`}
                    >
                        <div className="timeline-icon-container">
                            {step.icon}
                            <div className="timeline-dot"></div>
                            {index < timelineSteps.length - 1 && (
                                <div className="timeline-line"></div>
                            )}
                        </div>
                        <div className="timeline-content">
                            <h4>{step.label}</h4>
                            <p>{step.description}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default OrderTimeline;