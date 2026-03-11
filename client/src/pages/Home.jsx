import { Link } from "react-router-dom";
import { Navigate } from "react-router-dom";
import tirupatiImg from '../assets/tirupati.jpg';
import kashiImg from '../assets/kashi.jpg';
import goldenTempleImg from '../assets/goldentemple.jpg';

const highlights = [
  {
    title: "Fast Booking",
    accent: "#4B2E83",
    icon: "⚡",
    description: "Reserve your darshan slot instantly without long waiting lines or repeated manual follow-ups.",
  },
  {
    title: "Flexible Slots",
    accent: "#F59E42",
    icon: "📅",
    description: "Choose a date and time that matches your travel plan and view live remaining slot capacity.",
  },
  {
    title: "Secure Platform",
    accent: "#4B2E83",
    icon: "🔒",
    description: "Your booking details, devotees, and access roles stay protected with authenticated access.",
  },
  {
    title: "Live Ticket Access",
    accent: "#F59E42",
    icon: "🎟️",
    description: "Open your generated ticket anytime, review devotee details, and keep your darshan plan organized.",
  },
];

const steps = [
  {
    number: "01",
    title: "Choose A Temple",
    description: "Browse sacred destinations, compare timings, and open the temple details page before booking.",
  },
  {
    number: "02",
    title: "Select Date And Slot",
    description: "See live darshan availability for your chosen day and pick a slot with remaining capacity.",
  },
  {
    number: "03",
    title: "Add Devotees",
    description: "Register each devotee included in the visit so the system can reserve the correct capacity.",
  },
  {
    number: "04",
    title: "Confirm And Travel",
    description: "Complete the booking, save the ticket, and arrive with a clear schedule for your darshan visit.",
  },
];

const offerings = [
  "Temple timings and darshan cost visibility",
  "Separate booking support for families and groups",
  "Live slot-based availability for selected temples",
  "My bookings view with ticket access and status tracking",
  "Donation support for devotees who want to contribute",
  "Admin-managed temple updates and access control",
];

const testimonials = [
  {
    name: "Rohit Sharma",
    city: "Pune",
    quote: "The slot selection made our family visit smoother. We knew exactly when to arrive and avoided unnecessary waiting.",
  },
  {
    name: "Priya Nair",
    city: "Bengaluru",
    quote: "The platform feels organized. Temple details, timings, and devotee entry are all in one place.",
  },
  {
    name: "Anil Verma",
    city: "Delhi",
    quote: "I liked that I could review my booking later and keep the ticket ready before travel.",
  },
];

function Home() {
const role = localStorage.getItem("role");

  if (role === "admin") {
    return <Navigate to="/admin/dashboard" />;
  }
  return (
    <div style={{ background: 'linear-gradient(180deg, #f7f5ef 0%, #fbfcfe 45%, #f6efe7 100%)' }}>
      {/* HERO SECTION */}
      <div
        style={{
          backgroundImage:
            "linear-gradient(rgba(20, 30, 48, 0.55),rgba(119, 72, 51, 0.35)), url(https://images.unsplash.com/photo-1605640840605-14ac1855827b)",
          backgroundSize: "cover",
          backgroundPosition: "center",
          minHeight: "84vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "white",
          textAlign: "center",
          position: "relative"
        }}
      >
        <div style={{ position: "relative", zIndex: 2, maxWidth: 980, padding: "0 24px" }}>
          <div style={{
            display: "inline-flex",
            gap: 10,
            alignItems: "center",
            background: "rgba(255,255,255,0.14)",
            border: "1px solid rgba(255,255,255,0.18)",
            borderRadius: 999,
            padding: "8px 16px",
            marginBottom: 20,
            fontSize: "0.82rem",
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase"
          }}>
            Sacred Travel • Smarter Booking
          </div>
          <h1 className="display-2 fw-bold mb-3" style={{ letterSpacing: '1px', textShadow: '0 8px 32px rgba(0,0,0,0.32)' }}>
            Welcome to <span style={{ color: '#F59E42' }}>DarshanEase {role === "admin" && "(Organizer)"}</span> 🛕
          </h1>
          <p className="lead mb-4" style={{ fontSize: '1.35rem', color: '#fff', maxWidth: 760, margin: '0 auto 24px' }}>
            Plan temple visits with clarity, book darshan slots with live availability, and manage every devotee in one streamlined flow.
          </p>
          <div style={{ display: "flex", justifyContent: "center", gap: 14, flexWrap: "wrap" }}>
            <Link to="/temples">
            <button className="btn btn-warning btn-lg px-5 shadow">
              Explore Temples
            </button>
            </Link>
            <Link to="/login">
              <button className="btn btn-light btn-lg px-4 shadow-sm">
                Start Booking
              </button>
            </Link>
          </div>
          <div style={{
            marginTop: 34,
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: 14,
            textAlign: "left"
          }}>
            <div style={{ background: "rgba(255,255,255,0.14)", borderRadius: 16, padding: "16px 18px", backdropFilter: "blur(8px)" }}>
              <div style={{ fontSize: "1.6rem", fontWeight: 800 }}>50+</div>
              <div style={{ color: "rgba(255,255,255,0.86)" }}>Temple destinations growing steadily</div>
            </div>
            <div style={{ background: "rgba(255,255,255,0.14)", borderRadius: 16, padding: "16px 18px", backdropFilter: "blur(8px)" }}>
              <div style={{ fontSize: "1.6rem", fontWeight: 800 }}>Live Slots</div>
              <div style={{ color: "rgba(255,255,255,0.86)" }}>Choose darshan timing with current availability</div>
            </div>
            <div style={{ background: "rgba(255,255,255,0.14)", borderRadius: 16, padding: "16px 18px", backdropFilter: "blur(8px)" }}>
              <div style={{ fontSize: "1.6rem", fontWeight: 800 }}>Group Ready</div>
              <div style={{ color: "rgba(255,255,255,0.86)" }}>Add multiple devotees before confirming</div>
            </div>
          </div>
        </div>
      </div>

      {/* FEATURE SECTION */}
      <div className="container mt-5 mb-4">
        <div className="text-center mb-4">
          <h2 className="fw-bold" style={{ color: '#4B2E83' }}>Why Devotees Use DarshanEase</h2>
          <p className="text-muted mb-0" style={{ maxWidth: 720, margin: '10px auto 0' }}>
            The platform is designed to reduce confusion before travel and make temple visit planning more predictable.
          </p>
        </div>
        <div className="row text-center g-4">
          {highlights.map((item) => (
            <div className="col-md-6 col-lg-3" key={item.title}>
            <div className="p-4 bg-white rounded shadow-sm h-100" style={{ borderTop: `4px solid ${item.accent}` }}>
              <div style={{ fontSize: '2rem', marginBottom: 12 }}>{item.icon}</div>
              <h4 className="mb-2" style={{ color: item.accent }}>{item.title}</h4>
              <p className="text-muted mb-0">
                {item.description}
              </p>
            </div>
          </div>
          ))}
        </div>
      </div>

      {/* HOW IT WORKS */}
      <div className="container mt-5 mb-5">
        <div className="row g-4 align-items-stretch">
          <div className="col-lg-5">
            <div className="p-4 p-lg-5 rounded-4 shadow-sm h-100" style={{ background: '#2f234c', color: '#fff' }}>
              <div style={{ color: '#F59E42', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', fontSize: '0.82rem' }}>
                How It Works
              </div>
              <h2 className="fw-bold mt-2">A simpler darshan journey from discovery to ticket</h2>
              <p style={{ color: 'rgba(255,255,255,0.86)', lineHeight: 1.7 }}>
                DarshanEase turns the temple booking process into a guided flow. Instead of guessing slot availability or manually tracking every devotee, you choose a temple, confirm a live slot, add names, and keep the ticket ready for your visit.
              </p>
              <div style={{ marginTop: 24, background: 'rgba(255,255,255,0.08)', borderRadius: 18, padding: 20 }}>
                <div style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 10 }}>Best for:</div>
                <div style={{ color: 'rgba(255,255,255,0.86)', lineHeight: 1.7 }}>
                  Family visits, group darshan planning, scheduled pilgrimages, and devotees who want a clear visit plan before travel.
                </div>
              </div>
            </div>
          </div>
          <div className="col-lg-7">
            <div className="row g-3">
              {steps.map((step) => (
                <div className="col-md-6" key={step.number}>
                  <div className="p-4 bg-white rounded-4 shadow-sm h-100">
                    <div style={{ color: '#F59E42', fontWeight: 800, fontSize: '1.6rem', lineHeight: 1 }}>{step.number}</div>
                    <h5 className="mt-3 fw-bold" style={{ color: '#4B2E83' }}>{step.title}</h5>
                    <p className="text-muted mb-0" style={{ lineHeight: 1.7 }}>{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* POPULAR TEMPLES */}
      <div className="container mt-5">
        <h2 className="text-center mb-4 fw-bold" style={{ color: '#4B2E83' }}>
          Popular Temples
        </h2>
        <div className="row g-4">
          <div className="col-md-4 mb-4">
            <div className="card border-0 shadow-sm h-100">
              <img
                src={tirupatiImg}
                className="img-fluid rounded-top"
                alt="Tirupati Temple"
                style={{ height: "220px", objectFit: "cover", width: "100%" }}
              />
              <div className="card-body p-3">
                <h5 className="text-center mb-0">Tirupati Balaji</h5>
              </div>
            </div>
          </div>
          <div className="col-md-4 mb-4">
            <div className="card border-0 shadow-sm h-100">
              <img
                src={kashiImg}
                className="img-fluid rounded-top"
                alt="Kashi Vishwanath"
                style={{ height: "220px", objectFit: "cover", width: "100%" }}
              />
              <div className="card-body p-3">
                <h5 className="text-center mb-0">Kashi Vishwanath</h5>
              </div>
            </div>
          </div>
          <div className="col-md-4 mb-4">
            <div className="card border-0 shadow-sm h-100">
              <img
                src={goldenTempleImg}
                className="img-fluid rounded-top"
                alt="Golden Temple"
                style={{ height: "220px", objectFit: "cover", width: "100%" }}
              />
              <div className="card-body p-3">
                <h5 className="text-center mb-0">Golden Temple</h5>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* OFFERINGS SECTION */}
      <div className="container mt-5 mb-5">
        <div className="row g-4 align-items-center">
          <div className="col-lg-6">
            <div className="p-4 p-lg-5 bg-white rounded-4 shadow-sm h-100">
              <div style={{ color: '#F59E42', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', fontSize: '0.82rem' }}>
                What You Can Do
              </div>
              <h2 className="fw-bold mt-2" style={{ color: '#4B2E83' }}>More than a basic booking page</h2>
              <p className="text-muted" style={{ lineHeight: 1.8 }}>
                DarshanEase is structured to support the full visit cycle. You can discover temples, review timings and pricing, reserve a slot, track your bookings, and revisit your ticket whenever needed.
              </p>
              <div className="row g-3 mt-1">
                {offerings.map((item) => (
                  <div className="col-12" key={item}>
                    <div style={{
                      display: 'flex',
                      gap: 12,
                      alignItems: 'flex-start',
                      background: '#faf6f0',
                      borderRadius: 14,
                      padding: '14px 16px'
                    }}>
                      <span style={{ color: '#F59E42', fontWeight: 900 }}>✓</span>
                      <span style={{ color: '#374151' }}>{item}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="col-lg-6">
            <div className="p-4 p-lg-5 rounded-4 shadow-sm h-100" style={{ background: 'linear-gradient(135deg, #f59e42 0%, #f7c26d 100%)' }}>
              <h2 className="fw-bold" style={{ color: '#2f234c' }}>Plan your visit with fewer surprises</h2>
              <p style={{ color: '#4c2f1d', lineHeight: 1.8 }}>
                When temple information, slot selection, devotee entry, and ticket access live in one place, the visit becomes easier to manage. The goal is simple: less confusion before travel and more focus on the spiritual experience itself.
              </p>
              <div className="mt-4 p-4 rounded-4" style={{ background: 'rgba(255,255,255,0.35)' }}>
                <div className="fw-bold mb-2" style={{ color: '#2f234c' }}>Helpful before travel</div>
                <div style={{ color: '#4c2f1d', lineHeight: 1.7 }}>
                  Review temple timings, darshan type pricing, and the total number of devotees before you leave. That reduces last-minute changes and helps families travel with a clearer plan.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* STATS SECTION */}
      <div className="container mt-5">
        <div className="row text-center g-4">
          <div className="col-md-4">
            <div className="bg-white rounded shadow-sm py-4">
              <h2 className="fw-bold mb-1" style={{ color: '#F59E42' }}>50+</h2>
              <p className="text-muted mb-0">Temples Listed</p>
            </div>
          </div>
          <div className="col-md-4">
            <div className="bg-white rounded shadow-sm py-4">
              <h2 className="fw-bold mb-1" style={{ color: '#4B2E83' }}>10K+</h2>
              <p className="text-muted mb-0">Bookings Completed</p>
            </div>
          </div>
          <div className="col-md-4">
            <div className="bg-white rounded shadow-sm py-4">
              <h2 className="fw-bold mb-1" style={{ color: '#F59E42' }}>25K+</h2>
              <p className="text-muted mb-0">Devotees Served</p>
            </div>
          </div>
        </div>
      </div>

      {/* TESTIMONIALS */}
      <div className="container mt-5 mb-5">
        <div className="text-center mb-4">
          <h2 className="fw-bold" style={{ color: '#4B2E83' }}>What Devotees Appreciate</h2>
          <p className="text-muted mb-0">A few common reactions to the booking experience.</p>
        </div>
        <div className="row g-4">
          {testimonials.map((item) => (
            <div className="col-md-4" key={item.name}>
              <div className="p-4 bg-white rounded-4 shadow-sm h-100">
                <div style={{ fontSize: '2rem', color: '#F59E42', lineHeight: 1 }}>“</div>
                <p className="text-muted" style={{ lineHeight: 1.8 }}>{item.quote}</p>
                <div className="fw-bold" style={{ color: '#4B2E83' }}>{item.name}</div>
                <div className="text-muted small">{item.city}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CALL TO ACTION */}
      <div className="container text-center mt-5 mb-5">
        <h2 className="fw-bold" style={{ color: '#4B2E83' }}>
          Start Your Spiritual Journey Today
        </h2>
        <p className="text-muted mt-3" style={{ fontSize: '1.1rem' }}>
          Discover sacred temples and book your darshan slot easily.
        </p>
        <Link to="/temples">
          <button className="btn btn-primary btn-lg mt-3 px-4 shadow">
            View Temples
          </button>
        </Link>
      </div>

      {/* ABOUT & CONTACT SECTION */}
      <div className="container mt-5 mb-4">
        <div className="row g-4">
          <div className="col-md-6">
            <div className="p-4 bg-white rounded shadow-sm h-100">
              <h2 className="fw-bold mb-3" style={{ color: '#4B2E83' }}>About DarshanEase</h2>
              <p className="text-muted mb-0" style={{ fontSize: '1.1rem' }}>
                DarshanEase is your one-stop platform for booking darshan slots at India's most revered temples. Our mission is to make spiritual journeys accessible, convenient, and memorable for devotees across the country. With a user-friendly interface, secure booking, and up-to-date information, we help you focus on your devotion while we handle the logistics. Whether you seek peace, blessings, or a new experience, DarshanEase is here to guide your spiritual path.
              </p>
            </div>
          </div>
          <div className="col-md-6">
            <div className="p-4 bg-light rounded shadow-sm h-100">
              <h2 className="fw-bold mb-3" style={{ color: '#F59E42' }}>Contact Us</h2>
              <p className="text-muted mb-2" style={{ fontSize: '1.1rem' }}>
                Have questions, feedback, or need support? Reach out to our team:
              </p>
              <ul className="list-unstyled mb-2">
                <li><b>Email:</b> <a href="mailto:support@darshanease.com" style={{ color: '#4B2E83' }}>support@darshanease.com</a></li>
                <li><b>Phone:</b> <a href="tel:+911234567890" style={{ color: '#4B2E83' }}>+91 7599120449</a></li>
              </ul>
              <p className="text-muted">We are here to help you 7 days a week, 9am to 9pm.</p>
            </div>
          </div>
        </div>
      </div>

      <footer className="text-center py-3 mt-4" style={{ color: '#888', fontSize: '1rem' }}>
        &copy; {new Date().getFullYear()} DarshanEase. All rights reserved.
      </footer>
    </div>
  );
}

export default Home;