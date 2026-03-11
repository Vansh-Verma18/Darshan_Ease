import { useState } from "react";
import API from "../services/api";

function DonationPage() {
  const [amount, setAmount] = useState("");
  const [paymentOrder, setPaymentOrder] = useState(null);
  const [message, setMessage] = useState("");

  const handleCreatePayment = async (e) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem("token");
      
      const response = await API.post(
        "/donations/payment/create-order",
        { amount },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      setPaymentOrder(response.data.order);
      setMessage(`Secure payment initialized via ${response.data.order.provider}. Complete payment to confirm donation.`);
    
    } catch (error) {
      console.log(error);
      setMessage(error.response?.data?.message || "Failed to start payment.");
    }
  };

  const handleVerifyPayment = async () => {
    try {
      const token = localStorage.getItem("token");

      await API.post(
        "/donations/payment/verify",
        { donationId: paymentOrder.donationId },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setMessage("Donation successful 🙏 Payment marked as paid.");
      setAmount("");
      setPaymentOrder(null);
    } catch (error) {
      console.log(error);
      setMessage(error.response?.data?.message || "Payment verification failed.");
    }
  };

  return (
    <div>

      {/* Banner Section */}
      <div
        style={{
          backgroundImage:
            "url(https://images.unsplash.com/photo-1605640840605-14ac1855827b)",
          backgroundSize: "cover",
          backgroundPosition: "center",
          height: "40vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "white",
          textAlign: "center",
        }}
      >
        <div>
          <h1>Support Temple Donations 🙏</h1>
          <p>Your contribution helps preserve spiritual heritage</p>
        </div>
      </div>

      {/* Donation Card */}
      <div className="container d-flex justify-content-center mt-5">

        <div className="card shadow-lg p-4 text-center" style={{ width: "400px" }}>

          <h3 className="mb-3">Make a Donation</h3>

          <p className="text-muted">
            Help temples maintain facilities and serve devotees.
          </p>

          <form onSubmit={handleCreatePayment}>

            <div className="mb-3">
              <label className="form-label">Enter Amount (₹)</label>

              <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              className="form-control"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              />
            </div>

            <button className="btn btn-warning w-100">
              Proceed To Payment
            </button>

          </form>

          {message && (
            <div className="alert alert-info mt-3 text-start">{message}</div>
          )}

          {paymentOrder && (
            <div className="border rounded p-3 mt-3 text-start bg-light">
              <p className="mb-2"><strong>Transaction:</strong> {paymentOrder.transactionId}</p>
              <p className="mb-3"><strong>Receipt:</strong> {paymentOrder.receiptId}</p>
              <button className="btn btn-success w-100" onClick={handleVerifyPayment}>
                Complete Payment
              </button>
            </div>
          )}

        </div>

      </div>

      {/* Inspirational Section */}
      <div className="container text-center mt-5">

        <h4>“Giving is not just about making a donation.”</h4>
        <p className="text-muted">
          It is about making a difference in preserving sacred places.
        </p>

      </div>

    </div>
  );
}

export default DonationPage;