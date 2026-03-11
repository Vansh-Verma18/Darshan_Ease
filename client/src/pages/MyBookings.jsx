import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import { QRCodeCanvas } from "qrcode.react";

function MyBookings() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [donations, setDonations] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");

        const bookingRes = await API.get("/bookings", {
          headers: { Authorization: `Bearer ${token}` }
        });

        const donationRes = await API.get("/donations", {
          headers: { Authorization: `Bearer ${token}` }
        });

        setBookings(bookingRes.data);
        setDonations(donationRes.data.donations || donationRes.data || []);

      } catch (error) {
        console.log(error);

        if (error.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("username");
          localStorage.removeItem("role");
          navigate("/login");
          return;
        }

        setError(error.response?.data?.message || "Failed to load your bookings.");
      } finally {
        // loading state removed
      }
    };

    fetchData();
  }, [navigate]);

  const cancelBooking = async (bookingId) => {
    try {
      const token = localStorage.getItem("token");

      const response = await API.patch(
        `/bookings/${bookingId}/cancel`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setBookings((prev) =>
        prev.map((booking) =>
          booking._id === bookingId ? response.data.booking : booking
        )
      );
    } catch (err) {
      console.log(err);
      setError(err.response?.data?.message || "Failed to cancel booking.");
    }
  };



  return (
    <div className="container mt-4">
      <h2>My Bookings</h2>

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {!error && bookings.length === 0 ? (
        <div className="alert alert-info">
          No bookings found.
        </div>
      ) : (
        bookings.map((booking) => (
          <div
            key={booking._id}
            className="card mb-4 p-4 shadow-lg border-0"
          >
            <div className="row align-items-center">

              {/* QR Code */}
              <div className="col-md-3 text-center">
                <QRCodeCanvas
                  value={`${window.location.origin}/ticket/${booking._id}`}
                  size={130}
                />
                <p className="mt-2 small text-muted">
                  Scan for verification
                </p>
              </div>

              {/* Ticket Details */}
              <div className="col-md-9">
                <h4 className="mb-3 text-primary">
                  🎫 Darshan Ticket
                </h4>

                <p><strong>Temple:</strong> {booking.templeName}</p>
                <p><strong>Location:</strong> {booking.templeLocation || "Not available"}</p>
                <p><strong>Date:</strong> {new Date(booking.date).toLocaleDateString()}</p>
                <p><strong>Slot:</strong> {booking.slot}</p>
                <p><strong>Booking ID:</strong> {booking._id}</p>
                <p><strong>Ticket Code:</strong> {booking.ticketCode}</p>
                <p>
                  <strong>Status:</strong>{" "}
                  <span className={`badge ${booking.status === "cancelled" ? "bg-danger" : "bg-success"}`}>
                    {booking.status}
                  </span>
                </p>
                <p><strong>Devotees:</strong> {booking.devoteeDetails?.length || 0}</p>

                {booking.status !== "cancelled" && (
                  <button
                    className="btn btn-outline-danger mt-2"
                    onClick={() => cancelBooking(booking._id)}
                  >
                    Cancel Booking
                  </button>
                )}
              </div>

            </div>
          </div>
        ))
      )}

      {/* Donations Section */}
      <h2 className="mt-5 mb-4">My Donations</h2>

      {donations.length === 0 ? (
        <div className="alert alert-info">
          No donations found.
        </div>
      ) : (
        donations.map((donation) => (
          <div key={donation._id} className="card mb-3 shadow-sm">
            <div className="card-body">
              <h5>Amount: ₹{donation.amount}</h5>
              <p>Date: {new Date(donation.date).toLocaleDateString()}</p>
            </div>
          </div>
        ))
      )}

    </div>
  );
}

export default MyBookings;