import React, { useState } from "react";
import "./RevenueAnalysisPage.css"; // Optional CSS for styling
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);


ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const RevenueAnalysisPage = () => {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchSummary = async () => {
    setLoading(true);
    setError(null);

    const token = localStorage.getItem("token");

    if (!token) {
      setError("Please log in to access this data.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:8000/sales-manager/invoices/summary?start_date=${startDate}&end_date=${endDate}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch data. Ensure the dates are valid and you have sufficient permissions.");
      }

      const data = await response.json();
      setSummary(data);
    } catch (err) {
      console.error("Error fetching revenue and profit summary:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const chartData = {
    labels: ["Total Revenue", "Total Profit"],
    datasets: [
      {
        label: "Amount (TL)",
        data: summary ? [summary.total_revenue, summary.total_profit] : [],
        backgroundColor: ["#4caf50", "#2196f3"],
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: "top",
      },
      title: {
        display: true,
        text: "Revenue and Profit Analysis",
      },
    },
  };

  return (
    <div className="revenue-analysis-page">
      <h1>Revenue and Profit Analysis</h1>

      <div className="date-inputs">
        <label>
          Start Date:
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </label>
        <label>
          End Date:
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </label>
        <button className="fetch-button" onClick={fetchSummary} disabled={loading}>
          {loading ? "Loading..." : "Fetch Summary"}
        </button>
      </div>

      {error && <p className="error-message">Error: {error}</p>}

      {summary && (
        <div className="summary-results">
          <p><strong>Start Date:</strong> {summary.start_date}</p>
          <p><strong>End Date:</strong> {summary.end_date}</p>
          <p><strong>Total Revenue:</strong> {summary.total_revenue.toLocaleString()} TL</p>
          <p><strong>Total Profit:</strong> {summary.total_profit.toLocaleString()} TL</p>
          <Bar data={chartData} options={chartOptions} />
        </div>
      )}
    </div>
  );
};

export default RevenueAnalysisPage;
