import React, { useState, useEffect } from "react";
import "./orderspage.css";

const OrdersPage = () => {
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    "Siparişiniz Hazırlanıyor",
    "Kargoya Verildi",
    "Dağıtıma Çıktı",
    "Teslim Edildi",
  ];

  useEffect(() => {
    // 10 dakikada bir aşamayı ilerlet
    const interval = setInterval(() => {
      setCurrentStep((prevStep) => Math.min(prevStep + 1, steps.length - 1));
    }, 10 * 60 * 1000); // 10 dakika = 10 * 60 * 1000 ms

    return () => clearInterval(interval); // Cleanup on unmount
  }, []);

  return (
    <div className="orders-page">
      <h1>My Orders</h1>
      <div className="order-tracker">
        <div className="tracker-line">
          {steps.map((step, index) => (
            <div
              key={index}
              className={`tracker-step ${
                index <= currentStep ? "active" : ""
              }`}
            >
              <div className="step-circle"></div>
              <p className="step-label">{step}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default OrdersPage;
