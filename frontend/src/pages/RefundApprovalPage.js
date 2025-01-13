import React, { useEffect, useState } from "react";
import "./RefundApprovalPage.css"; // Optional CSS for styling
import { useNavigate } from "react-router-dom";

const RefundApprovalPage = () => {
  const [refundRequests, setRefundRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Fetch all pending refund requests
  const fetchRefundRequests = async () => {
    setLoading(true);
    try {
      const response = await fetch("http://localhost:8000/sales-manager/refunds/pending", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      if (!response.ok) {
        throw new Error("Failed to fetch refund requests");
      }
      const data = await response.json();
      setRefundRequests(data.filter((req) => req.status === "pending"));
    } catch (error) {
      console.error(error);
      alert("Failed to load refund requests. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Approve a refund
  const handleApprove = async (refundId) => {
    try {
      const response = await fetch(
        `http://localhost:8000/refund/${refundId}/approve`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      if (!response.ok) {
        throw new Error("Failed to approve refund");
      }
      alert("Refund approved successfully!");
      
      // Remove the processed refund from the state
      setRefundRequests((prevRequests) =>
        prevRequests.filter((request) => request.id !== refundId)
      );
    } catch (error) {
      console.error(error);
      alert("Error approving refund. Please try again.");
    }
  };

  // Reject a refund
  const handleReject = async (refundId) => {
    try {
      const response = await fetch(
        `http://localhost:8000/refund/${refundId}/reject`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      if (!response.ok) {
        throw new Error("Failed to reject refund");
      }
      alert("Refund rejected successfully!");
      fetchRefundRequests(); // Refresh the list
    } catch (error) {
      console.error(error);
      alert("Error rejecting refund. Please try again.");
    }
  };

  // Fetch refund requests on page load
  useEffect(() => {
    fetchRefundRequests();
  }, []);

  return (
    <div className="refund-approval-page">
      <h1>Refund Approval/Decline</h1>
      {loading ? (
        <p>Loading refund requests...</p>
      ) : refundRequests.length === 0 ? (
        <p>No pending refund requests.</p>
      ) : (
        <table className="refund-table">
          <thead>
            <tr>
              <th>Refund ID</th>
              <th>Order ID</th>
              <th>Watch ID</th>
              <th>User ID</th>
              <th>Refund Amount (TL)</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {refundRequests.map((request) => (
              <tr key={request.id}>
                <td>{request.id}</td>
                <td>{request.order_id}</td>
                <td>{request.watch_id}</td>
                <td>{request.user_id}</td>
                <td>{request.refund_amount.toLocaleString()}</td>
                <td>
                  <button
                    className="approve-button"
                    onClick={() => handleApprove(request.id)}
                  >
                    Approve
                  </button>
                  <button
                    className="reject-button"
                    onClick={() => handleReject(request.id)}
                  >
                    Reject
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default RefundApprovalPage;
