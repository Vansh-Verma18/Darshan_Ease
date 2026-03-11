import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import API from "../services/api";

function BookingPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const todayIso = new Date().toISOString().split("T")[0];
  const calendarInputRef = useRef(null);
  const templeName = location.state?.temple || "Temple Not Selected";
  const templeId = location.state?.templeId || "";

  const [bookingData, setBookingData] = useState({
    date: location.state?.date || "",
    slot: location.state?.slot || ""
  });
  const [dateInput, setDateInput] = useState(() => formatDisplayDate(location.state?.date || ""));

  // devotee form state
  const [devotee, setDevotee] = useState({
    name: "",
    age: "",
    gender: "Male"
  });

  // devotee list
  const [devotees, setDevotees] = useState([]);
  const [error, setError] = useState("");
  const [availableSlots, setAvailableSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchAvailableSlots = async () => {
      if (!templeId || !bookingData.date) {
        setAvailableSlots([]);
        return;
      }

      try {
        setSlotsLoading(true);
        setError("");

        const response = await API.get("/bookings/availability", {
          params: {
            templeId,
            date: bookingData.date,
          },
        });

        const slots = response.data.slots || [];
        setAvailableSlots(slots);

        if (bookingData.slot && !slots.some((slot) => slot.label === bookingData.slot && slot.isAvailable)) {
          setBookingData((prev) => ({
            ...prev,
            slot: "",
          }));
        }
      } catch (fetchError) {
        console.log(fetchError);
        setAvailableSlots([]);
        setError(fetchError.response?.data?.message || "Failed to load slot availability.");
      } finally {
        setSlotsLoading(false);
      }
    };

    fetchAvailableSlots();
  }, [templeId, bookingData.date, bookingData.slot]);

  function formatDisplayDate(isoDate) {
    if (!isoDate) {
      return "";
    }

    const [year, month, day] = isoDate.split("-");

    if (!year || !month || !day) {
      return "";
    }

    return `${day}--${month}--${year.slice(-2)}`;
  }

  const handleDateInputChange = (event) => {
    setError("");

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
      setBookingData((prev) => ({ ...prev, date: "", slot: "" }));
      setAvailableSlots([]);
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
      setBookingData((prev) => ({ ...prev, date: "", slot: "" }));
      setAvailableSlots([]);
      return;
    }

    const isoDate = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

    if (isoDate < todayIso) {
      setBookingData((prev) => ({ ...prev, date: "", slot: "" }));
      setAvailableSlots([]);
      return;
    }

    setBookingData((prev) => ({ ...prev, date: isoDate, slot: prev.date === isoDate ? prev.slot : "" }));
  };

  const handleCalendarChange = (event) => {
    const isoDate = event.target.value;
    setError("");
    setDateInput(formatDisplayDate(isoDate));
    setBookingData((prev) => ({ ...prev, date: isoDate, slot: prev.date === isoDate ? prev.slot : "" }));
  };

  const openCalendarPicker = () => {
    if (calendarInputRef.current?.showPicker) {
      calendarInputRef.current.showPicker();
      return;
    }

    calendarInputRef.current?.focus();
    calendarInputRef.current?.click();
  };

  // handle devotee input
  const handleDevoteeChange = (e) => {
    setError("");
    setDevotee({
      ...devotee,
      [e.target.name]: e.target.value
    });
  };

  // add devotee
  const addDevotee = () => {
    const cleanedName = devotee.name.trim();
    const cleanedAge = Number(devotee.age);

    if (!cleanedName || !cleanedAge) {
      setError("Enter devotee details before adding.");
      return;
    }

    if (cleanedAge <= 0 || cleanedAge > 120) {
      setError("Enter a valid age for the devotee.");
      return;
    }

    setDevotees((prev) => [
      ...prev,
      {
        name: cleanedName,
        age: cleanedAge,
        gender: devotee.gender,
      },
    ]);

    setDevotee({
      name: "",
      age: "",
      gender: "Male"
    });
  };

  const removeDevotee = (indexToRemove) => {
    setDevotees((prev) => prev.filter((_, index) => index !== indexToRemove));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (devotees.length === 0) {
      setError("Add at least one devotee before confirming the booking.");
      return;
    }

    if (!templeId) {
      setError("Select a temple from the temple details page before booking.");
      return;
    }

    if (!bookingData.date || !bookingData.slot) {
      setError("Select both a visit date and an available darshan slot.");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await API.post(
        "/bookings",
        {
          templeId,
          temple: templeName,
          date: bookingData.date,
          slot: bookingData.slot,
          devotees: devotees
        }
      );

      alert("Booking Successful 🙏");

      navigate(`/ticket/${res.data.booking._id}`);

      console.log(res.data);

      setBookingData({
        date: "",
        slot: ""
      });
      setDateInput("");

      setDevotees([]);

    } catch (error) {
      console.log(error);
      setError(
        error.response?.status === 401
          ? "Your session expired. Please login again."
          : error.response?.data?.message || "Booking Failed ❌"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedSlotDetails = availableSlots.find(
    (slot) => slot.label === bookingData.slot
  );

  const formattedVisitDate = bookingData.date
    ? new Date(`${bookingData.date}T00:00:00`).toLocaleDateString(undefined, {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "Choose your visit date";

  const canSubmit =
    Boolean(templeId) &&
    Boolean(bookingData.date) &&
    Boolean(bookingData.slot) &&
    devotees.length > 0 &&
    !isSubmitting;

  if (!templeId) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
          background:
            "linear-gradient(135deg, #17324d 0%, #244d66 55%, #8a5a44 100%)",
        }}
      >
        <div
          style={{
            maxWidth: 560,
            width: "100%",
            background: "rgba(255,255,255,0.96)",
            borderRadius: 22,
            padding: "36px 32px",
            boxShadow: "0 24px 60px rgba(0,0,0,0.24)",
            textAlign: "center",
          }}
        >
          <h1 style={{ margin: 0, fontSize: "2rem", color: "#132238" }}>Select A Temple First</h1>
          <p style={{ margin: "12px 0 0", color: "#51606f", lineHeight: 1.6 }}>
            The booking page works best when you arrive here from a temple details page with a live darshan slot selection.
          </p>
          <div style={{ marginTop: 24, display: "flex", justifyContent: "center", gap: 12, flexWrap: "wrap" }}>
            <Link
              to="/temples"
              style={{
                textDecoration: "none",
                background: "#132238",
                color: "#fff",
                padding: "12px 18px",
                borderRadius: 10,
                fontWeight: 700,
              }}
            >
              Browse Temples
            </Link>
            <Link
              to="/home"
              style={{
                textDecoration: "none",
                background: "#eef2f7",
                color: "#132238",
                padding: "12px 18px",
                borderRadius: 10,
                fontWeight: 700,
                border: "1px solid #d6dde6",
              }}
            >
              Return Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: `
        linear-gradient(135deg, rgba(9, 27, 42, 0.82) 0%, rgba(23, 50, 77, 0.78) 42%, rgba(139, 90, 68, 0.75) 100%),
        url('https://image.pollinations.ai/prompt/sacred%20indian%20temple%20courtyard%20sunrise%20warm%20light%20cinematic%20detailed%20digital%20art?width=1920&height=1080&seed=87')
      `,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundAttachment: 'fixed',
      padding: '36px 20px 56px',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
    }}>
      <div style={{ maxWidth: '1180px', margin: '0 auto' }}>
        <div style={{ marginBottom: 22, color: '#fff' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            background: 'rgba(255,255,255,0.14)',
            border: '1px solid rgba(255,255,255,0.18)',
            borderRadius: 999,
            padding: '8px 14px',
            fontSize: '0.8rem',
            fontWeight: 700,
            letterSpacing: '0.06em',
            textTransform: 'uppercase'
          }}>
            Darshan Booking
          </div>
          <h1 style={{ margin: '16px 0 10px', fontSize: '2.5rem', fontWeight: 800 }}>Reserve Your Visit</h1>
          <p style={{ margin: 0, maxWidth: 760, color: 'rgba(255,255,255,0.86)', lineHeight: 1.6 }}>
            Choose your darshan date, pick a live slot with remaining capacity, and register every devotee before confirming the booking.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.45fr) minmax(300px, 0.85fr)', gap: 24, alignItems: 'start' }}>
          <div style={{
            background: 'rgba(255,255,255,0.98)',
            borderRadius: '22px',
            padding: '32px',
            boxShadow: '0 24px 60px rgba(0,0,0,0.22)'
          }}>
            <div style={{
              background: 'linear-gradient(135deg, #cffafe 0%, #e0f2fe 100%)',
              border: '1px solid #67e8f9',
              borderRadius: '14px',
              padding: '18px 18px 16px',
              marginBottom: 28,
              display: 'flex',
              justifyContent: 'space-between',
              gap: 12,
              flexWrap: 'wrap'
            }}>
              <div>
                <div style={{ fontSize: '0.78rem', color: '#0f766e', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Selected Temple
                </div>
                <div style={{ marginTop: 6, fontSize: '1.35rem', fontWeight: 800, color: '#164e63' }}>
                  {templeName}
                </div>
              </div>
              <div style={{ alignSelf: 'center', color: '#0f766e', fontWeight: 700, fontSize: '0.92rem' }}>
                {selectedSlotDetails ? `${selectedSlotDetails.remainingCapacity} seats left in this slot` : 'Live capacity updates enabled'}
              </div>
            </div>

        <form onSubmit={handleSubmit}>
          {error && (
            <div style={{
              marginBottom: 20,
              padding: '12px 14px',
              borderRadius: '8px',
              background: '#fee2e2',
              border: '1px solid #fecaca',
              color: '#b91c1c'
            }}>
              {error}
            </div>
          )}

          <div style={{ marginBottom: 28 }}>
            <label style={{
              display: 'block',
              marginBottom: 8,
              fontWeight: 600,
              color: '#2d3748'
            }}>Visit Date</label>
            <div style={{ display: 'flex', alignItems: 'stretch' }}>
              <input
                type="text"
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px 0 0 8px',
                  fontSize: '0.95rem',
                  boxSizing: 'border-box',
                  background: '#f7fafc'
                }}
                value={dateInput}
                placeholder="DD--MM--YY"
                inputMode="numeric"
                maxLength={10}
                onChange={handleDateInputChange}
                required
              />
              <button
                type="button"
                onClick={openCalendarPicker}
                style={{
                  padding: '0 14px',
                  border: '1px solid #e2e8f0',
                  borderLeft: 'none',
                  borderRadius: '0 8px 8px 0',
                  background: '#f7fafc',
                  cursor: 'pointer'
                }}
                aria-label="Open calendar"
              >
                📅
              </button>
              <input
                ref={calendarInputRef}
                type="date"
                value={bookingData.date}
                min={todayIso}
                onChange={handleCalendarChange}
                style={{
                  position: 'absolute',
                  opacity: 0,
                  pointerEvents: 'none',
                  width: 0,
                  height: 0,
                }}
                tabIndex={-1}
                aria-hidden="true"
              />
            </div>
            <small style={{ color: '#6b7280', display: 'block', marginTop: 6 }}>
              Select your visit date from the calendar.
            </small>
          </div>

          <div style={{ marginBottom: 32 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center', marginBottom: 10, flexWrap: 'wrap' }}>
              <label style={{ fontWeight: 600, color: '#2d3748' }}>Select Time Slot</label>
              {slotsLoading && <span style={{ color: '#6b7280', fontSize: '0.9rem' }}>Refreshing availability...</span>}
            </div>

            {!bookingData.date && (
              <div style={{
                background: '#f8fafc',
                border: '1px dashed #cbd5e1',
                borderRadius: '12px',
                padding: '16px',
                color: '#64748b'
              }}>
                Pick a visit date first to view live darshan slots.
              </div>
            )}

            {bookingData.date && !slotsLoading && availableSlots.length === 0 && (
              <div style={{
                background: '#fff7ed',
                border: '1px solid #fdba74',
                borderRadius: '12px',
                padding: '16px',
                color: '#9a3412'
              }}>
                No darshan slots are available for the selected date. Try another date.
              </div>
            )}

            {bookingData.date && availableSlots.length > 0 && (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: 12
              }}>
                {availableSlots.map((slotOption) => {
                  const isSelected = bookingData.slot === slotOption.label;

                  return (
                    <button
                      key={slotOption._id}
                      type="button"
                      onClick={() => {
                        if (!slotOption.isAvailable) {
                          return;
                        }

                        setError('');
                        setBookingData((prev) => ({
                          ...prev,
                          slot: slotOption.label,
                        }));
                      }}
                      disabled={!slotOption.isAvailable}
                      style={{
                        textAlign: 'left',
                        border: isSelected ? '2px solid #0f766e' : slotOption.isAvailable ? '1px solid #d1d5db' : '1px solid #e5e7eb',
                        background: isSelected ? '#ecfeff' : slotOption.isAvailable ? '#fff' : '#f8fafc',
                        borderRadius: '14px',
                        padding: '16px',
                        cursor: slotOption.isAvailable ? 'pointer' : 'not-allowed',
                        opacity: slotOption.isAvailable ? 1 : 0.65,
                        boxShadow: isSelected ? '0 12px 24px rgba(15, 118, 110, 0.12)' : 'none',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'flex-start' }}>
                        <div>
                          <div style={{ fontWeight: 700, color: '#111827', marginBottom: 6 }}>{slotOption.label}</div>
                          <div style={{ fontSize: '0.88rem', color: '#6b7280' }}>
                            {slotOption.startTime} to {slotOption.endTime}
                          </div>
                        </div>
                        <div style={{
                          background: slotOption.isAvailable ? '#dcfce7' : '#e5e7eb',
                          color: slotOption.isAvailable ? '#166534' : '#4b5563',
                          borderRadius: 999,
                          padding: '6px 10px',
                          fontSize: '0.78rem',
                          fontWeight: 800,
                          whiteSpace: 'nowrap'
                        }}>
                          {slotOption.remainingCapacity} left
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            <small style={{ color: '#6b7280', display: 'block', marginTop: 6 }}>
              Slot capacity updates live based on confirmed bookings.
            </small>
          </div>

          <div style={{
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '18px',
            padding: '22px',
            marginBottom: 24
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
              <div>
                <h5 style={{
                  margin: 0,
                  fontSize: '1.1rem',
                  fontWeight: 700,
                  color: '#2d3748'
                }}>Devotees</h5>
                <p style={{ margin: '6px 0 0', color: '#6b7280', fontSize: '0.92rem' }}>
                  Add everyone included in this booking. Slot capacity is reserved per devotee.
                </p>
              </div>
              <div style={{
                background: devotees.length > 0 ? '#dcfce7' : '#e5e7eb',
                color: devotees.length > 0 ? '#166534' : '#4b5563',
                borderRadius: 999,
                padding: '8px 12px',
                height: 'fit-content',
                fontSize: '0.82rem',
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: '0.04em'
              }}>
                {devotees.length} Added
              </div>
            </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: 12,
            marginBottom: 16
          }}>

            <input
              type="text"
              name="name"
              placeholder="Name"
              style={{
                padding: '12px 14px',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                fontSize: '0.95rem',
                boxSizing: 'border-box',
                background: '#f7fafc'
              }}
              value={devotee.name}
              onChange={handleDevoteeChange}
            />

            <input
              type="number"
              name="age"
              placeholder="Age"
              style={{
                padding: '12px 14px',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                fontSize: '0.95rem',
                boxSizing: 'border-box',
                background: '#f7fafc'
              }}
              value={devotee.age}
              onChange={handleDevoteeChange}
              min="1"
            />

            <select
              name="gender"
              style={{
                padding: '12px 14px',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                fontSize: '0.95rem',
                boxSizing: 'border-box',
                background: '#f7fafc'
              }}
              value={devotee.gender}
              onChange={handleDevoteeChange}
            >
              <option>Male</option>
              <option>Female</option>
              <option>Other</option>
            </select>

          </div>

          <button
            type="button"
            style={{
              width: '100%',
              padding: '12px',
              background: 'linear-gradient(135deg, #334155 0%, #475569 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '0.95rem',
              fontWeight: 600,
              cursor: 'pointer',
              marginBottom: 16,
              transition: 'background 0.2s'
            }}
            onClick={addDevotee}
          >
            Add Devotee
          </button>
          </div>

          {devotees.length > 0 && (
            <div style={{ marginBottom: 24 }}>
              <h6 style={{
                marginBottom: 12,
                fontSize: '0.95rem',
                fontWeight: 600,
                color: '#2d3748'
              }}>Added Devotees:</h6>
              <ul style={{
                listStyle: 'none',
                padding: 0,
                margin: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: 8
              }}>
                {devotees.map((d, index) => (
                  <li key={index} style={{
                    background: '#ffffff',
                    border: '1px solid #dbe4ee',
                    padding: '14px 16px',
                    borderRadius: '12px',
                    color: '#1f2937',
                    fontSize: '0.9rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12
                  }}>
                    <div>
                      <div style={{ fontWeight: 700 }}>{d.name}</div>
                      <div style={{ color: '#6b7280', marginTop: 4 }}>Age {d.age} • {d.gender}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeDevotee(index)}
                      style={{
                        border: 'none',
                        background: '#ef4444',
                        color: 'white',
                        padding: '6px 10px',
                        borderRadius: '6px',
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <button
            type="submit"
            disabled={!canSubmit}
            style={{
              width: '100%',
              padding: '14px',
              background: canSubmit ? 'linear-gradient(135deg, #0f766e 0%, #115e59 100%)' : '#94a3b8',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              fontSize: '1rem',
              fontWeight: 600,
              cursor: canSubmit ? 'pointer' : 'not-allowed',
              transition: 'all 0.2s'
            }}
          >
            {isSubmitting ? 'Confirming Booking...' : 'Confirm Booking'}
          </button>

        </form>
          </div>

          <div style={{
            background: 'rgba(255,255,255,0.97)',
            borderRadius: '22px',
            padding: '28px',
            boxShadow: '0 24px 60px rgba(0,0,0,0.18)',
            position: 'sticky',
            top: 92
          }}>
            <div style={{ marginBottom: 18 }}>
              <div style={{ fontSize: '0.8rem', color: '#0f766e', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Booking Summary
              </div>
              <h3 style={{ margin: '8px 0 0', fontSize: '1.45rem', color: '#132238' }}>Your Reservation</h3>
            </div>

            <div style={{ display: 'grid', gap: 12 }}>
              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 14, padding: '14px 16px' }}>
                <div style={{ color: '#64748b', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase' }}>Temple</div>
                <div style={{ marginTop: 6, color: '#132238', fontWeight: 700 }}>{templeName}</div>
              </div>

              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 14, padding: '14px 16px' }}>
                <div style={{ color: '#64748b', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase' }}>Visit Date</div>
                <div style={{ marginTop: 6, color: '#132238', fontWeight: 700 }}>{formattedVisitDate}</div>
              </div>

              <div style={{ background: bookingData.slot ? '#ecfeff' : '#f8fafc', border: bookingData.slot ? '1px solid #99f6e4' : '1px solid #e2e8f0', borderRadius: 14, padding: '14px 16px' }}>
                <div style={{ color: '#64748b', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase' }}>Selected Slot</div>
                <div style={{ marginTop: 6, color: '#132238', fontWeight: 700 }}>{bookingData.slot || 'Choose an available slot'}</div>
                {selectedSlotDetails && (
                  <div style={{ marginTop: 6, color: '#0f766e', fontSize: '0.9rem', fontWeight: 600 }}>
                    {selectedSlotDetails.remainingCapacity} seats remaining
                  </div>
                )}
              </div>

              <div style={{ background: devotees.length > 0 ? '#f0fdf4' : '#f8fafc', border: devotees.length > 0 ? '1px solid #86efac' : '1px solid #e2e8f0', borderRadius: 14, padding: '14px 16px' }}>
                <div style={{ color: '#64748b', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase' }}>Devotees</div>
                <div style={{ marginTop: 6, color: '#132238', fontWeight: 700 }}>{devotees.length} registered for this booking</div>
              </div>
            </div>

            <div style={{ marginTop: 18, padding: '16px', background: '#fff7ed', border: '1px solid #fdba74', borderRadius: 14, color: '#9a3412', lineHeight: 1.6, fontSize: '0.92rem' }}>
              Double-check the date, slot, and devotee names before confirming. Capacity is held according to the total devotee count in this booking.
            </div>

            <div style={{ marginTop: 18 }}>
              <button
                type="button"
                onClick={() => navigate(`/temple/${templeId}`)}
                style={{
                  width: '100%',
                  border: '1px solid #d6dde6',
                  background: '#fff',
                  color: '#132238',
                  borderRadius: 12,
                  padding: '12px 14px',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                Back To Temple Details
              </button>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}

export default BookingPage;