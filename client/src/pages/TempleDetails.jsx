import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import API from "../services/api";

function TempleDetails() {
  const { id } = useParams();
  const todayIso = new Date().toISOString().split("T")[0];
  const calendarInputRef = useRef(null);
  const [temple, setTemple] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: "" });
  const [message, setMessage] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [dateInput, setDateInput] = useState("");
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);

  useEffect(() => {
    const fetchTemple = async () => {
      try {
        const response = await API.get(`/temples/${id}`);
        setTemple(response.data);
        setReviews(response.data.reviews || []);
      } catch (error) {
        console.log(error);
      }
    };

    fetchTemple();
  }, [id]);

  useEffect(() => {
    const fetchSlots = async () => {
      if (!selectedDate) {
        setSlots([]);
        return;
      }

      try {
        setSlotsLoading(true);
        const response = await API.get("/bookings/availability", {
          params: {
            templeId: id,
            date: selectedDate,
          },
        });

        setSlots(response.data.slots || []);
      } catch (error) {
        console.log(error);
        setSlots([]);
      } finally {
        setSlotsLoading(false);
      }
    };

    fetchSlots();
  }, [id, selectedDate]);

  const toggleFavorite = async () => {
    try {
      const token = localStorage.getItem("token");
      await API.patch(
        `/temples/${id}/favorite`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessage("Favorite list updated.");
    } catch (error) {
      console.log(error);
      setMessage("Please login to save favorites.");
    }
  };

  const submitReview = async (event) => {
    event.preventDefault();

    try {
      const token = localStorage.getItem("token");
      const response = await API.post(
        `/temples/${id}/reviews`,
        reviewForm,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setReviews((prev) => [response.data, ...prev.filter((review) => review.user?._id !== response.data.user?._id)]);
      setReviewForm({ rating: 5, comment: "" });
      setMessage("Review saved successfully.");
    } catch (error) {
      console.log(error);
      setMessage(error.response?.data?.message || "Failed to save review.");
    }
  };

  const handleDateInputChange = (event) => {
    const digitsOnly = event.target.value.replace(/\D/g, "").slice(0, 6);
    let formatted = digitsOnly;

    if (digitsOnly.length > 2) {
      formatted = `${digitsOnly.slice(0, 2)}--${digitsOnly.slice(2)}`;
    }

    if (digitsOnly.length > 4) {
      formatted = `${digitsOnly.slice(0, 2)}--${digitsOnly.slice(2, 4)}--${digitsOnly.slice(4)}`;
    }

    setDateInput(formatted);

    if (digitsOnly.length !== 6) {
      setSelectedDate("");
      setSlots([]);
      return;
    }

    const day = Number(digitsOnly.slice(0, 2));
    const month = Number(digitsOnly.slice(2, 4));
    const year = 2000 + Number(digitsOnly.slice(4, 6));

    const parsedDate = new Date(year, month - 1, day);
    const isValidDate =
      parsedDate.getFullYear() === year &&
      parsedDate.getMonth() === month - 1 &&
      parsedDate.getDate() === day;

    if (!isValidDate) {
      setSelectedDate("");
      setSlots([]);
      return;
    }

    const isoDate = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

    if (isoDate < todayIso) {
      setSelectedDate("");
      setSlots([]);
      return;
    }

    setSelectedDate(isoDate);
  };

  const formatDisplayDate = (isoDate) => {
    if (!isoDate) {
      return "";
    }

    const [year, month, day] = isoDate.split("-");

    if (!year || !month || !day) {
      return "";
    }

    return `${day}--${month}--${year.slice(-2)}`;
  };

  const handleCalendarChange = (event) => {
    const isoDate = event.target.value;
    setSelectedDate(isoDate);
    setDateInput(formatDisplayDate(isoDate));
  };

  const openCalendarPicker = () => {
    if (calendarInputRef.current?.showPicker) {
      calendarInputRef.current.showPicker();
      return;
    }

    calendarInputRef.current?.focus();
    calendarInputRef.current?.click();
  };

  if (!temple) {
    return <div className="container mt-5">Loading temple details...</div>;
  }

  return (
    <div className="container py-4">
      <div className="row g-4">
        <div className="col-lg-7">
          <img
            src={temple.image ? `http://localhost:5000${temple.image}` : "https://placehold.co/900x500"}
            alt={temple.name}
            className="img-fluid rounded shadow-sm mb-3"
            style={{ width: "100%", maxHeight: 420, objectFit: "cover" }}
          />

          <div className="d-flex align-items-center justify-content-between mb-3">
            <div>
              <h2>{temple.name}</h2>
              <p className="text-muted mb-1">📍 {temple.location}</p>
              <p className="mb-0">⭐ {temple.averageRating || 0} ({temple.reviewCount || 0} reviews)</p>
            </div>

            <button className="btn btn-outline-danger" onClick={toggleFavorite}>
              Save Favorite
            </button>
          </div>

          <p>{temple.description}</p>

          {message && <div className="alert alert-info">{message}</div>}

          <h3>Available Darshan Slots</h3>

          <div className="input-group mb-3">
            <input
              type="text"
              className="form-control"
              value={dateInput}
              placeholder="DD--MM--YY"
              inputMode="numeric"
              maxLength={10}
              onChange={handleDateInputChange}
            />
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={openCalendarPicker}
              aria-label="Open calendar"
            >
              📅
            </button>
            <input
              ref={calendarInputRef}
              type="date"
              value={selectedDate}
              min={todayIso}
              onChange={handleCalendarChange}
              style={{
                position: "absolute",
                opacity: 0,
                pointerEvents: "none",
                width: 0,
                height: 0,
              }}
              tabIndex={-1}
              aria-hidden="true"
            />
          </div>

          {!selectedDate && (
            <p className="text-muted">Choose a visit date to see live slot availability.</p>
          )}

          {slotsLoading && <p className="text-muted">Loading slot availability...</p>}

          {!slotsLoading && selectedDate && slots.length === 0 && (
            <p className="text-muted">No darshan slots available for the selected date.</p>
          )}

          {!slotsLoading && slots.map((slot) => (
            <Link
              key={slot._id}
              to="/booking"
              state={{
                temple: temple.name,
                templeId: temple._id,
                date: selectedDate,
                slot: slot.label,
              }}
            >
              <button
                className={`btn me-2 mb-2 ${slot.isAvailable ? "btn-outline-primary" : "btn-outline-secondary"}`}
                disabled={!slot.isAvailable}
              >
                {slot.label} ({slot.remainingCapacity} left)
              </button>
            </Link>
          ))}
        </div>

        <div className="col-lg-5">
          <div className="card shadow-sm border-0 mb-4">
            <div className="card-body">
              <h4 className="mb-3">Write a Review</h4>
              <form onSubmit={submitReview}>
                <select
                  className="form-select mb-3"
                  value={reviewForm.rating}
                  onChange={(event) => setReviewForm((prev) => ({ ...prev, rating: Number(event.target.value) }))}
                >
                  {[5, 4, 3, 2, 1].map((rating) => (
                    <option key={rating} value={rating}>{rating} Star</option>
                  ))}
                </select>
                <textarea
                  className="form-control mb-3"
                  rows="4"
                  placeholder="Share your experience"
                  value={reviewForm.comment}
                  onChange={(event) => setReviewForm((prev) => ({ ...prev, comment: event.target.value }))}
                />
                <button className="btn btn-primary w-100">Submit Review</button>
              </form>
            </div>
          </div>

          <div className="card shadow-sm border-0">
            <div className="card-body">
              <h4 className="mb-3">Recent Reviews</h4>
              {reviews.length === 0 ? (
                <p className="text-muted mb-0">No reviews yet.</p>
              ) : (
                reviews.map((review) => (
                  <div key={review._id} className="border-bottom pb-3 mb-3">
                    <div className="d-flex justify-content-between">
                      <strong>{review.user?.name || "Devotee"}</strong>
                      <span>⭐ {review.rating}</span>
                    </div>
                    <p className="text-muted small mb-1">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </p>
                    <p className="mb-0">{review.comment || "No written review."}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TempleDetails;