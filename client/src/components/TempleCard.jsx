import { useNavigate } from "react-router-dom";
import { useState } from "react";

function TempleCard({ temple }) {
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);

  // Prevent crash if temple is undefined
  if (!temple) {
    return null;
  }

  const handleBooking = () => {
    navigate("/booking", {
      state: {
        temple: temple?.name || "",
        templeId: temple?._id || "",
      }
    });
  };

  const handleDetailsPage = () => {
    if (temple?._id) {
      navigate(`/temple/${temple._id}`);
    }
  };

  const getGoogleMapsUrl = (location, name) => {
    const destination = encodeURIComponent(`${name}, ${location}`);
    return `https://www.google.com/maps/dir/?api=1&destination=${destination}`;
  };

  const imageUrl = temple && temple.image
    ? `http://localhost:5000${temple.image}`
    : "https://via.placeholder.com/320x220";

  return (
    <>
      <div
        className="card temple-card p-3 mb-4 shadow-sm text-center"
        style={{
          minHeight: 420,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between"
        }}
      >
        <img
          src={imageUrl}
          alt={temple?.name || "Temple"}
          className="temple-img mb-3"
          style={{
            width: 320,
            height: 220,
            objectFit: "cover",
            borderRadius: 12
          }}
        />

        <h5 className="fw-bold mb-1">{temple?.name}</h5>

        <div className="mb-2 text-muted">📍 {temple?.location}</div>

        <div className="mb-2">
          <b>Open:</b> {temple?.openTime || "6:00 AM"} &nbsp;
          <b>Close:</b> {temple?.closeTime || "8:00 PM"}
        </div>

        <div className="mb-2">
          <b>Normal Darshan:</b>{" "}
          {temple?.normalCost ? `₹${temple.normalCost}` : "Free"}
        </div>

        <div className="mb-2">
          <b>VIP Darshan:</b>{" "}
          {temple?.vipCost ? `₹${temple.vipCost}` : "Free"}
        </div>

        <div className="d-flex justify-content-center gap-2 mt-2">
          <button className="btn btn-warning" onClick={handleBooking}>
            Book Darshan
          </button>

          <button
            className="btn btn-outline-primary"
            onClick={handleDetailsPage}
          >
            View Details
          </button>
        </div>
      </div>

      {/* ---------------- MODAL ---------------- */}

      {showModal && (
        <div
          className="modal fade show"
          style={{ display: "block", background: "rgba(0,0,0,0.4)" }}
        >
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content">

              <div className="modal-header">
<h5 className="modal-title">{temple?.name || "Temple"} - Details</h5>
                <button
                  className="btn-close"
                  onClick={() => setShowModal(false)}
                ></button>
              </div>

              <div className="modal-body">

                <img
                  src={imageUrl}
                  alt={temple?.name}
                  style={{
                    width: "100%",
                    borderRadius: 16,
                    marginBottom: 16
                  }}
                />

                <p><b>Location:</b> {temple?.location}</p>
                <p><b>Open Time:</b> {temple?.openTime || "6:00 AM"}</p>
                <p><b>Close Time:</b> {temple?.closeTime || "8:00 PM"}</p>

                <p>
                  <b>Normal Darshan:</b>{" "}
                  {temple?.normalCost ? `₹${temple.normalCost}` : "Free"}
                </p>

                <p>
                  <b>VIP Darshan:</b>{" "}
                  {temple?.vipCost ? `₹${temple.vipCost}` : "Free"}
                </p>

                <p>
                  <b>Description:</b>{" "}
                  {getTempleDescription(temple?.name)}
                </p>

                <button
                  className="btn btn-outline-success mt-2"
                  onClick={() =>
                    window.open(
                      getGoogleMapsUrl(temple?.location, temple?.name),
                      "_blank"
                    )
                  }
                >
                  View Location & Directions
                </button>

                <FuelCostCalculator />

              </div>

              <div className="modal-footer">
                <button
                  className="btn btn-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Close
                </button>
              </div>

            </div>
          </div>
        </div>
      )}
    </>
  );
}

function getTempleDescription(name) {

  if (!name) return "Temple information not available.";

  switch (name) {
    case "Tirupati Balaji":
      return "Famous temple of Lord Venkateswara located in Tirumala.";

    case "Kashi Vishwanath":
      return "One of the twelve Jyotirlingas dedicated to Lord Shiva.";

    case "Vaishno Devi":
      return "Sacred cave temple of Goddess Vaishno Devi.";

    case "Somnath Temple":
      return "First Jyotirlinga of Lord Shiva located in Gujarat.";

    case "Golden Temple":
      return "Harmandir Sahib in Amritsar, holiest shrine of Sikhism.";

    case "Jagannath Temple":
      return "Famous temple in Puri known for Rath Yatra.";

    case "Kedarnath Temple":
      return "Himalayan temple dedicated to Lord Shiva.";

    case "Badrinath Temple":
      return "Char Dham temple dedicated to Lord Vishnu.";

    case "Dwarkadhish Temple":
      return "Temple of Lord Krishna in Dwarka.";

    default:
      return "A famous temple in India.";
  }
}

function FuelCostCalculator() {

  const [distance, setDistance] = useState("");

  const mileage = 15;
  const petrolRate = 100;

  const fuel = distance / mileage;
  const cost = Math.round(fuel * petrolRate);

  return (
    <div className="mt-3 p-2 border rounded bg-light">

      <b>Estimate Fuel Cost</b>

      <input
        type="number"
        placeholder="Distance (km)"
        className="form-control mt-2"
        value={distance}
        onChange={(e) => setDistance(e.target.value)}
      />

      {distance > 0 && (
        <p className="mt-2">
          Estimated Fuel Cost: <b>₹{cost}</b>
        </p>
      )}

    </div>
  );
}

export default TempleCard;