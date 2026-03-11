import { Link, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";

function AdminNavbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const username = localStorage.getItem("username");
  const [showDropdown, setShowDropdown] = useState(false);
  const profileRef = useRef();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("username");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("role");
    setShowDropdown(false);
    navigate("/admin/login");
  };

  const getInitial = (name) => {
    return name ? name.charAt(0).toUpperCase() : "O";
  };

  const isActive = (path) => location.pathname === path;

  const getLinkStyle = (path) => ({
    color: isActive(path) ? "#fbbf24" : "#d1d5db",
    textDecoration: "none",
    fontSize: "0.92rem",
    fontWeight: 500,
    transition: "all 0.2s",
    paddingBottom: "4px",
    borderBottom: isActive(path) ? "2px solid #fbbf24" : "2px solid transparent",
    cursor: "pointer",
  });

  return (
    <nav
      style={{
        background: "#1f2937",
        borderTop: "3px solid #f59e0b",
        padding: "14px 0",
        boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
        position: "sticky",
        top: 0,
        zIndex: 1000,
      }}
    >
      <div
        style={{
          width: "100%",
          margin: 0,
          padding: "0 96px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Link
          to="/admin/dashboard"
          style={{
            textDecoration: "none",
            display: "flex",
            alignItems: "center",
            gap: 14,
          }}
        >
          <span
            style={{
              fontSize: "2rem",
              fontWeight: 700,
              color: "#ffffff",
              letterSpacing: "-0.3px",
              lineHeight: 1,
            }}
          >
            DarshanEase
          </span>
          <span
            style={{
              background: "rgba(245, 158, 11, 0.15)",
              color: "#fbbf24",
              border: "1px solid rgba(251, 191, 36, 0.35)",
              padding: "6px 10px",
              borderRadius: 999,
              fontSize: "0.72rem",
              fontWeight: 700,
              letterSpacing: "0.08em",
            }}
          >
            ADMIN CONSOLE
          </span>
        </Link>

        <div
          style={{
            display: "flex",
            gap: "30px",
            alignItems: "center",
          }}
        >
          <Link
            to="/admin/dashboard"
            style={getLinkStyle("/admin/dashboard")}
            onMouseEnter={(e) => !isActive("/admin/dashboard") && (e.target.style.color = "#fff")}
            onMouseLeave={(e) => !isActive("/admin/dashboard") && (e.target.style.color = "#d1d5db")}
          >
            Overview
          </Link>
          <Link
            to="/admin/my-temple"
            style={getLinkStyle("/admin/my-temple")}
            onMouseEnter={(e) => !isActive("/admin/my-temple") && (e.target.style.color = "#fff")}
            onMouseLeave={(e) => !isActive("/admin/my-temple") && (e.target.style.color = "#d1d5db")}
          >
            Temple Manager
          </Link>
          <Link
            to="/admin/donations"
            style={getLinkStyle("/admin/donations")}
            onMouseEnter={(e) => !isActive("/admin/donations") && (e.target.style.color = "#fff")}
            onMouseLeave={(e) => !isActive("/admin/donations") && (e.target.style.color = "#d1d5db")}
          >
            Donation Reports
          </Link>
          <Link
            to="/admin/bookings"
            style={getLinkStyle("/admin/bookings")}
            onMouseEnter={(e) => !isActive("/admin/bookings") && (e.target.style.color = "#fff")}
            onMouseLeave={(e) => !isActive("/admin/bookings") && (e.target.style.color = "#d1d5db")}
          >
            Booking Control
          </Link>
          <Link
            to="/admin/users"
            style={getLinkStyle("/admin/users")}
            onMouseEnter={(e) => !isActive("/admin/users") && (e.target.style.color = "#fff")}
            onMouseLeave={(e) => !isActive("/admin/users") && (e.target.style.color = "#d1d5db")}
          >
            User Access
          </Link>

          <div ref={profileRef} style={{ position: "relative", display: "flex", alignItems: "center", gap: 10 }}>
            <button
              onClick={() => setShowDropdown((prev) => !prev)}
              style={{
                background: "#fbbf24",
                border: "none",
                borderRadius: "50%",
                width: 36,
                height: 36,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "0.95rem",
                fontWeight: 700,
                color: "#1f2937",
                cursor: "pointer",
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => (e.target.style.transform = "scale(1.08)")}
              onMouseLeave={(e) => (e.target.style.transform = "scale(1)")}
            >
              {getInitial(username)}
            </button>

            <button
              onClick={() => setShowDropdown((prev) => !prev)}
              style={{
                background: "none",
                border: "none",
                color: "#d1d5db",
                fontSize: "0.95rem",
                fontWeight: 500,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 6,
                padding: 0,
                transition: "color 0.2s",
              }}
              onMouseEnter={(e) => (e.target.style.color = "#ffffff")}
              onMouseLeave={(e) => (e.target.style.color = "#d1d5db")}
            >
              {username}
              <span style={{ fontSize: "0.7rem", marginLeft: 2 }}>▼</span>
            </button>

            {showDropdown && (
              <div
                style={{
                  position: "absolute",
                  top: "calc(100% + 12px)",
                  right: 0,
                  background: "white",
                  borderRadius: "8px",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                  minWidth: 160,
                  overflow: "hidden",
                  zIndex: 1001,
                }}
              >
                <Link
                  to="/admin/bookings"
                  style={{
                    display: "block",
                    padding: "12px 16px",
                    color: "#2d3748",
                    textDecoration: "none",
                    fontSize: "0.9rem",
                    fontWeight: 500,
                    transition: "background 0.2s",
                    borderBottom: "1px solid #e2e8f0",
                  }}
                  onClick={() => setShowDropdown(false)}
                  onMouseEnter={(e) => (e.target.style.background = "#f7fafc")}
                  onMouseLeave={(e) => (e.target.style.background = "transparent")}
                >
                  Admin Workspace
                </Link>
                <button
                  onClick={handleLogout}
                  style={{
                    width: "100%",
                    padding: "12px 16px",
                    border: "none",
                    background: "transparent",
                    color: "#e53e3e",
                    textAlign: "left",
                    fontSize: "0.9rem",
                    fontWeight: 600,
                    cursor: "pointer",
                    transition: "background 0.2s",
                  }}
                  onMouseEnter={(e) => (e.target.style.background = "#fed7d7")}
                  onMouseLeave={(e) => (e.target.style.background = "transparent")}
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default AdminNavbar;