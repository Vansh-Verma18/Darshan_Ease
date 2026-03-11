import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import API from "../services/api";
import { QRCodeCanvas } from "qrcode.react";

function TicketPage() {
  const { id } = useParams();
  const [ticket, setTicket] = useState(null);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);
  const qrWrapperRef = useRef(null);

  useEffect(() => {
    const fetchTicket = async () => {
      try {
        const res = await API.get(`/bookings/${id}`);
        setTicket(res.data);
      } catch (error) {
        console.log(error);
        setError(error.response?.data?.message || "Failed to load ticket details.");
      }
    };

    fetchTicket();
  }, [id]);

  const formatDate = (value, options = {}) => {
    if (!value) {
      return "Not available";
    }

    const parsedDate = new Date(value);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleString(undefined, options);
  };

  const handleDownloadTicket = () => {
    if (!ticket) {
      return;
    }

    const qrCanvas = qrWrapperRef.current?.querySelector("canvas");
    const qrDataUrl = qrCanvas?.toDataURL("image/png") || "";
    const printWindow = window.open("", "_blank", "width=900,height=1200");

    if (!printWindow) {
      setError("Unable to open the print window. Please allow pop-ups and try again.");
      return;
    }

    setDownloading(true);

    const devoteeMarkup = (ticket.devoteeDetails || [])
      .map(
        (devotee, index) => `
          <tr>
            <td>${index + 1}</td>
            <td>${devotee.name}</td>
            <td>${devotee.age}</td>
            <td>${devotee.gender}</td>
          </tr>
        `
      )
      .join("");

    const ticketMarkup = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Darshan Ticket - ${ticket.ticketCode}</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              margin: 0;
              padding: 32px;
              background: #f5f5f5;
              color: #142235;
            }
            .sheet {
              max-width: 820px;
              margin: 0 auto;
              background: #ffffff;
              border-radius: 20px;
              overflow: hidden;
              box-shadow: 0 16px 40px rgba(0,0,0,0.14);
            }
            .hero {
              padding: 28px 32px;
              background: linear-gradient(135deg, #17324d 0%, #8a5a44 100%);
              color: #ffffff;
            }
            .hero h1 {
              margin: 0 0 8px;
              font-size: 30px;
            }
            .hero p {
              margin: 0;
              color: rgba(255,255,255,0.84);
            }
            .body {
              padding: 28px 32px 34px;
            }
            .grid {
              display: grid;
              grid-template-columns: repeat(2, minmax(0, 1fr));
              gap: 14px;
              margin-bottom: 22px;
            }
            .panel {
              border: 1px solid #dbe4ee;
              border-radius: 14px;
              padding: 14px 16px;
              background: #f8fafc;
            }
            .label {
              font-size: 12px;
              font-weight: 700;
              letter-spacing: 0.06em;
              text-transform: uppercase;
              color: #64748b;
              margin-bottom: 6px;
            }
            .value {
              font-size: 16px;
              font-weight: 700;
              color: #142235;
            }
            .two-col {
              display: grid;
              grid-template-columns: 220px 1fr;
              gap: 24px;
              align-items: start;
              margin-bottom: 22px;
            }
            .qr-box {
              text-align: center;
              border: 1px solid #dbe4ee;
              border-radius: 16px;
              padding: 18px;
              background: #ffffff;
            }
            .qr-box img {
              width: 160px;
              height: 160px;
            }
            .badge {
              display: inline-block;
              margin-top: 8px;
              padding: 8px 12px;
              border-radius: 999px;
              font-size: 12px;
              font-weight: 700;
              text-transform: uppercase;
              background: ${ticket.status === "cancelled" ? "#fee2e2" : "#dcfce7"};
              color: ${ticket.status === "cancelled" ? "#b91c1c" : "#166534"};
            }
            h3 {
              margin: 0 0 14px;
              font-size: 20px;
            }
            table {
              width: 100%;
              border-collapse: collapse;
            }
            th, td {
              border-bottom: 1px solid #e5e7eb;
              padding: 10px 8px;
              text-align: left;
              font-size: 14px;
            }
            th {
              color: #475569;
              font-size: 12px;
              text-transform: uppercase;
              letter-spacing: 0.05em;
            }
            .note {
              margin-top: 22px;
              border: 1px solid #fed7aa;
              border-radius: 14px;
              padding: 16px;
              background: #fff7ed;
              color: #9a3412;
              line-height: 1.6;
            }
            .footer {
              margin-top: 20px;
              font-size: 12px;
              color: #64748b;
            }
            @media print {
              body {
                background: #ffffff;
                padding: 0;
              }
              .sheet {
                box-shadow: none;
                border-radius: 0;
              }
            }
          </style>
        </head>
        <body>
          <div class="sheet">
            <div class="hero">
              <h1>DarshanEase Ticket</h1>
              <p>Keep this ticket ready at the temple entrance for a smoother verification process.</p>
            </div>
            <div class="body">
              <div class="two-col">
                <div class="qr-box">
                  <img src="${qrDataUrl}" alt="Ticket QR" />
                  <div class="badge">${ticket.status}</div>
                </div>
                <div>
                  <div class="grid">
                    <div class="panel"><div class="label">Ticket Code</div><div class="value">${ticket.ticketCode}</div></div>
                    <div class="panel"><div class="label">Temple</div><div class="value">${ticket.templeName}</div></div>
                    <div class="panel"><div class="label">Location</div><div class="value">${ticket.templeLocation || "Not available"}</div></div>
                    <div class="panel"><div class="label">Visit Date</div><div class="value">${formatDate(ticket.date, { weekday: "short", day: "numeric", month: "short", year: "numeric" })}</div></div>
                    <div class="panel"><div class="label">Darshan Slot</div><div class="value">${ticket.slot}</div></div>
                    <div class="panel"><div class="label">Seats Reserved</div><div class="value">${ticket.seatsReserved || ticket.devoteeDetails?.length || 0}</div></div>
                    <div class="panel"><div class="label">Booked By</div><div class="value">${ticket.user?.name || "Devotee"}</div></div>
                    <div class="panel"><div class="label">Contact Email</div><div class="value">${ticket.user?.email || "Not available"}</div></div>
                    <div class="panel"><div class="label">Booked On</div><div class="value">${formatDate(ticket.createdAt, { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" })}</div></div>
                    <div class="panel"><div class="label">Slot Status</div><div class="value">${ticket.darshanSlotId?.status || "active"}</div></div>
                  </div>
                </div>
              </div>

              <h3>Devotee List</h3>
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Name</th>
                    <th>Age</th>
                    <th>Gender</th>
                  </tr>
                </thead>
                <tbody>
                  ${devoteeMarkup || '<tr><td colspan="4">No devotee details available.</td></tr>'}
                </tbody>
              </table>

              <div class="note">
                Please arrive a little before your selected slot, carry a valid identity proof if required by the temple, and keep this ticket accessible on your phone or as a printed copy. Cancelled tickets are not valid for entry.
              </div>

              <div class="footer">
                Booking ID: ${ticket._id}<br />
                Generated from DarshanEase on ${formatDate(new Date(), { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" })}
              </div>
            </div>
          </div>
          <script>
            window.onload = function () {
              window.print();
              setTimeout(function () { window.close(); }, 300);
            };
          </script>
        </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(ticketMarkup);
    printWindow.document.close();

    setTimeout(() => {
      setDownloading(false);
    }, 600);
  };

  const pageBackground = {
    minHeight: "100vh",
    background: `
      linear-gradient(135deg, rgba(9, 27, 42, 0.86) 0%, rgba(23, 50, 77, 0.8) 42%, rgba(139, 90, 68, 0.76) 100%),
      url('https://image.pollinations.ai/prompt/sacred%20temple%20entry%20courtyard%20golden%20hour%20warm%20light%20cinematic%20detailed%20digital%20art?width=1920&height=1080&seed=116')
    `,
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundAttachment: "fixed",
    padding: "36px 20px 56px",
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
  };

  const shellStyle = {
    maxWidth: "1180px",
    margin: "0 auto"
  };

  const glassHeroStyle = {
    background: "rgba(255,255,255,0.12)",
    border: "1px solid rgba(255,255,255,0.18)",
    borderRadius: 24,
    padding: "28px",
    backdropFilter: "blur(12px)",
    boxShadow: "0 24px 60px rgba(0,0,0,0.22)",
    color: "#fff",
    marginBottom: 24,
  };

  const whiteCardStyle = {
    background: "rgba(255,255,255,0.98)",
    borderRadius: 22,
    padding: "28px",
    boxShadow: "0 24px 60px rgba(0,0,0,0.22)",
  };

  const sectionTitleStyle = {
    margin: "0 0 14px",
    color: "#132238",
    fontSize: "1.2rem",
    fontWeight: 800,
  };

  const labelStyle = {
    fontSize: "0.74rem",
    color: "#64748b",
    fontWeight: 800,
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    marginBottom: 6,
  };

  const statusTone = ticket?.status === "cancelled"
    ? {
        badgeBg: "#fee2e2",
        badgeColor: "#b91c1c",
        panelBg: "#fff1f2",
        panelBorder: "#fecdd3",
      }
    : {
        badgeBg: "#dcfce7",
        badgeColor: "#166534",
        panelBg: "#ecfeff",
        panelBorder: "#a5f3fc",
      };

  if (error && !ticket) {
    return (
      <div style={pageBackground}>
        <div style={shellStyle}>
          <div style={{ ...whiteCardStyle, maxWidth: 640, margin: "80px auto 0", textAlign: "center" }}>
            <div style={{ ...labelStyle, color: "#0f766e" }}>Ticket Access</div>
            <h1 style={{ margin: 0, color: "#132238", fontSize: "2rem" }}>Unable To Load This Ticket</h1>
            <p style={{ margin: "14px 0 0", color: "#51606f", lineHeight: 1.7 }}>{error}</p>
            <div style={{ display: "flex", justifyContent: "center", gap: 12, flexWrap: "wrap", marginTop: 24 }}>
              <Link
                to="/my-bookings"
                style={{
                  textDecoration: "none",
                  background: "#132238",
                  color: "#fff",
                  padding: "12px 18px",
                  borderRadius: 10,
                  fontWeight: 700,
                }}
              >
                View My Bookings
              </Link>
              <Link
                to="/temples"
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
                Browse Temples
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div style={pageBackground}>
        <div style={shellStyle}>
          <div style={{ ...glassHeroStyle, textAlign: "center", maxWidth: 680, margin: "80px auto 0" }}>
            <div style={{ ...labelStyle, color: "rgba(255,255,255,0.8)" }}>Preparing Ticket</div>
            <h1 style={{ margin: 0, fontSize: "2rem" }}>Loading your darshan pass...</h1>
            <p style={{ margin: "14px 0 0", color: "rgba(255,255,255,0.84)", lineHeight: 1.7 }}>
              We are fetching your booking details, devotees, and verification QR so the ticket is ready for travel.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const devoteeCount = ticket.devoteeDetails?.length || 0;
  const seatsReserved = ticket.seatsReserved || devoteeCount || 0;
  const visitDate = formatDate(ticket.date, {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const bookedOn = formatDate(ticket.createdAt, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
  const journeyNotes = ticket.status === "cancelled"
    ? [
        "This ticket is no longer valid for entry at the temple gate.",
        "If you still plan to travel, reserve a fresh darshan slot before departure.",
        "Use My Bookings to review the previous booking and create a replacement ticket."
      ]
    : [
        "Reach the temple a little before your selected slot to avoid last-minute delays.",
        "Keep this QR ticket accessible on your phone or save it as a PDF before travel.",
        "Carry valid identification if the temple requires identity verification at entry."
      ];

  const quickFacts = [
    { label: "Devotees", value: String(devoteeCount), accent: "#0f766e", background: "#ccfbf1" },
    { label: "Reserved Seats", value: String(seatsReserved), accent: "#92400e", background: "#fef3c7" },
    { label: "Ticket Status", value: ticket.status === "cancelled" ? "Cancelled" : "Active", accent: statusTone.badgeColor, background: statusTone.badgeBg },
    { label: "Slot Status", value: ticket.darshanSlotId?.status || "active", accent: "#4338ca", background: "#e0e7ff" },
  ];

  return (
    <div style={pageBackground}>
      <div style={shellStyle}>
        <div style={glassHeroStyle}>
          <div style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            background: "rgba(255,255,255,0.14)",
            border: "1px solid rgba(255,255,255,0.18)",
            borderRadius: 999,
            padding: "8px 14px",
            fontSize: "0.8rem",
            fontWeight: 700,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            marginBottom: 16,
          }}>
            Darshan Ticket
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 18, flexWrap: "wrap", alignItems: "flex-end" }}>
            <div>
              <h1 style={{ margin: "0 0 10px", fontSize: "2.5rem", fontWeight: 800 }}>Your Entry Pass Is Ready</h1>
              <p style={{ margin: 0, maxWidth: 760, color: "rgba(255,255,255,0.86)", lineHeight: 1.7 }}>
                Review your darshan details, keep the QR ready for verification, and download the ticket before your journey for a smoother temple entry experience.
              </p>
            </div>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <button
                type="button"
                onClick={handleDownloadTicket}
                disabled={downloading}
                style={{
                  border: "none",
                  borderRadius: 12,
                  background: "#f59e42",
                  color: "#1f2937",
                  padding: "12px 18px",
                  fontWeight: 800,
                  boxShadow: "0 14px 30px rgba(245,158,66,0.28)",
                }}
              >
                {downloading ? "Preparing Download..." : "Download Ticket"}
              </button>
              <Link
                to="/my-bookings"
                style={{
                  textDecoration: "none",
                  borderRadius: 12,
                  background: "rgba(255,255,255,0.14)",
                  color: "#fff",
                  padding: "12px 18px",
                  fontWeight: 700,
                  border: "1px solid rgba(255,255,255,0.18)",
                }}
              >
                View My Bookings
              </Link>
            </div>
          </div>
        </div>

        {error ? (
          <div style={{
            marginBottom: 20,
            padding: "14px 16px",
            borderRadius: 12,
            background: "#fee2e2",
            border: "1px solid #fecaca",
            color: "#b91c1c",
            boxShadow: "0 14px 30px rgba(0,0,0,0.12)",
          }}>
            {error}
          </div>
        ) : null}

        <div style={{ display: "grid", gridTemplateColumns: "minmax(300px, 0.9fr) minmax(0, 1.35fr)", gap: 24, alignItems: "start" }}>
          <div style={{ display: "grid", gap: 24 }}>
            <div style={{ ...whiteCardStyle, padding: 0, overflow: "hidden" }}>
              <div style={{
                padding: "22px 24px",
                background: "linear-gradient(135deg, #cffafe 0%, #e0f2fe 100%)",
                borderBottom: "1px solid #bae6fd",
              }}>
                <div style={{ ...labelStyle, color: "#0f766e" }}>Verification Panel</div>
                <div style={{ fontSize: "1.45rem", fontWeight: 800, color: "#164e63" }}>{ticket.ticketCode}</div>
              </div>
              <div ref={qrWrapperRef} style={{ padding: "26px 24px 24px", textAlign: "center" }}>
                <div style={{
                  background: "#f8fafc",
                  border: "1px solid #dbeafe",
                  borderRadius: 22,
                  padding: "18px",
                  display: "inline-flex",
                  flexDirection: "column",
                  alignItems: "center",
                  minWidth: 220,
                }}>
                  <QRCodeCanvas
                    value={`${window.location.origin}/ticket/${ticket._id}`}
                    size={184}
                    includeMargin
                  />
                  <div style={{ marginTop: 14, color: "#64748b", fontSize: "0.92rem" }}>Scan for ticket verification</div>
                  <div style={{
                    marginTop: 12,
                    background: statusTone.badgeBg,
                    color: statusTone.badgeColor,
                    borderRadius: 999,
                    padding: "9px 14px",
                    fontSize: "0.8rem",
                    fontWeight: 800,
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                  }}>
                    {ticket.status === "cancelled" ? "Cancelled Ticket" : "Valid Ticket"}
                  </div>
                </div>
              </div>
              <div style={{ padding: "0 24px 24px" }}>
                <div style={{
                  background: statusTone.panelBg,
                  border: `1px solid ${statusTone.panelBorder}`,
                  borderRadius: 16,
                  padding: "16px",
                  color: "#334155",
                }}>
                  <div style={{ fontWeight: 800, color: "#132238", marginBottom: 6 }}>
                    {ticket.status === "cancelled" ? "Ticket no longer valid" : "Entry-ready darshan pass"}
                  </div>
                  <div style={{ lineHeight: 1.7, color: "#51606f" }}>
                    {ticket.status === "cancelled"
                      ? "Use this record only for reference. A fresh booking is required for temple entry."
                      : "Download this ticket before travel and keep the QR visible when you arrive at the temple gate."}
                  </div>
                </div>
              </div>
            </div>

            <div style={whiteCardStyle}>
              <div style={sectionTitleStyle}>Before You Travel</div>
              <div style={{ display: "grid", gap: 12 }}>
                {journeyNotes.map((note) => (
                  <div
                    key={note}
                    style={{
                      display: "flex",
                      gap: 12,
                      alignItems: "flex-start",
                      background: "#faf6f0",
                      borderRadius: 14,
                      padding: "14px 16px",
                    }}
                  >
                    <span style={{ color: "#f59e42", fontWeight: 900 }}>✓</span>
                    <span style={{ color: "#374151", lineHeight: 1.7 }}>{note}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gap: 24 }}>
            <div style={whiteCardStyle}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap", marginBottom: 22 }}>
                <div>
                  <div style={{ ...labelStyle, color: "#0f766e" }}>Temple Visit</div>
                  <h2 style={{ margin: 0, color: "#132238", fontSize: "2rem", fontWeight: 800 }}>{ticket.templeName}</h2>
                  <p style={{ margin: "8px 0 0", color: "#64748b", lineHeight: 1.7 }}>
                    {ticket.templeLocation || "Temple location not available"}
                  </p>
                </div>
                <div style={{
                  alignSelf: "flex-start",
                  background: "#eef2ff",
                  color: "#4338ca",
                  borderRadius: 999,
                  padding: "10px 14px",
                  fontWeight: 800,
                }}>
                  {visitDate}
                </div>
              </div>

              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                gap: 12,
                marginBottom: 24,
              }}>
                {quickFacts.map((fact) => (
                  <div
                    key={fact.label}
                    style={{
                      background: fact.background,
                      borderRadius: 16,
                      padding: "16px 18px",
                    }}
                  >
                    <div style={{ ...labelStyle, color: fact.accent, marginBottom: 8 }}>{fact.label}</div>
                    <div style={{ color: "#132238", fontSize: "1.15rem", fontWeight: 800 }}>{fact.value}</div>
                  </div>
                ))}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
                <InfoCard label="Ticket Code" value={ticket.ticketCode} />
                <InfoCard label="Darshan Slot" value={ticket.slot} />
                <InfoCard label="Visit Date" value={visitDate} />
                <InfoCard label="Booked By" value={ticket.user?.name || "Devotee"} />
                <InfoCard label="Contact Email" value={ticket.user?.email || "Not available"} />
                <InfoCard label="Booked On" value={bookedOn} />
                <InfoCard label="Slot Status" value={ticket.darshanSlotId?.status || "active"} />
                <InfoCard label="Start Time" value={ticket.darshanSlotId?.startTime || "Not available"} />
                <InfoCard label="End Time" value={ticket.darshanSlotId?.endTime || "Not available"} />
                <InfoCard label="Booking ID" value={ticket._id} />
              </div>
            </div>

            <div style={whiteCardStyle}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "center", marginBottom: 18 }}>
                <div>
                  <div style={{ ...labelStyle, color: "#92400e" }}>Devotee Registry</div>
                  <div style={{ ...sectionTitleStyle, marginBottom: 0 }}>Who is included in this darshan</div>
                </div>
                <div style={{ color: "#64748b", fontWeight: 700 }}>{devoteeCount} listed devotee{devoteeCount === 1 ? "" : "s"}</div>
              </div>

              {ticket.devoteeDetails?.length > 0 ? (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
                  {ticket.devoteeDetails.map((devotee, index) => (
                    <div
                      key={`${devotee.name}-${index}`}
                      style={{
                        border: "1px solid #e2e8f0",
                        borderRadius: 18,
                        padding: "18px",
                        background: "#f8fafc",
                      }}
                    >
                      <div style={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: 36,
                        height: 36,
                        borderRadius: 999,
                        background: "#e0f2fe",
                        color: "#0369a1",
                        fontWeight: 800,
                        marginBottom: 14,
                      }}>
                        {index + 1}
                      </div>
                      <div style={{ fontSize: "1.05rem", fontWeight: 800, color: "#132238", marginBottom: 10 }}>{devotee.name}</div>
                      <div style={{ display: "grid", gap: 8 }}>
                        <DevoteeMeta label="Age" value={String(devotee.age)} />
                        <DevoteeMeta label="Gender" value={devotee.gender} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{
                  background: "#f8fafc",
                  border: "1px dashed #cbd5e1",
                  borderRadius: 14,
                  padding: "18px",
                  color: "#64748b",
                }}>
                  No devotee details are available for this booking.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoCard({ label, value }) {
  return (
    <div style={{ border: "1px solid #e2e8f0", borderRadius: 18, padding: "16px 18px", background: "#f8fafc" }}>
      <div className="text-uppercase fw-bold small text-muted mb-1" style={{ letterSpacing: "0.06em" }}>
        {label}
      </div>
      <div className="fw-semibold text-dark" style={{ lineHeight: 1.6 }}>{value}</div>
    </div>
  );
}

function DevoteeMeta({ label, value }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center" }}>
      <span style={{ color: "#64748b", fontWeight: 600 }}>{label}</span>
      <span style={{ color: "#132238", fontWeight: 700 }}>{value}</span>
    </div>
  );
}

export default TicketPage;