import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState, useRef, useEffect } from "react";

function Navbar() {
  const location = useLocation();
  const username = localStorage.getItem("username");
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);
  const profileRef = useRef();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("username");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("role");
    setShowDropdown(false);
    alert("Logged out successfully");
    navigate("/login");
  };

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getInitial = (name) => {
    return name ? name.charAt(0).toUpperCase() : "U";
  };

  const isActive = (path) => {
    if (path === "/") {
      return location.pathname === "/" || location.pathname === "/home";
    }

    return location.pathname === path;
  };

  const getLinkStyle = (path) => ({
    color: isActive(path) ? '#fbbf24' : '#d1d5db',
    textDecoration: 'none',
    fontSize: '0.92rem',
    fontWeight: 500,
    transition: 'all 0.2s',
    paddingBottom: '4px',
    borderBottom: isActive(path) ? '2px solid #fbbf24' : '2px solid transparent',
    cursor: 'pointer'
  });

  return (
    <nav style={{
      background: '#1f2937',
      padding: '14px 0',
      boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
      position: 'sticky',
      top: 0,
      zIndex: 1000
    }}>
      <div style={{
        width: '100%',
        margin: 0,
        padding: '0 96px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        {/* Brand */}
        <Link to="/" style={{
          textDecoration: 'none',
          display: 'flex',
          alignItems: 'center'
        }}>
          <span style={{
            fontSize: '2rem',
            fontWeight: 700,
            color: '#ffffff',
            letterSpacing: '-0.3px',
            lineHeight: 1
          }}>
            DarshanEase
          </span>
        </Link>

        {/* Navigation Links */}
        <div style={{
          display: 'flex',
          gap: '30px',
          alignItems: 'center'
        }}>
          <Link to="/home" style={getLinkStyle("/")} onMouseEnter={(e) => !isActive("/") && (e.target.style.color = '#fff')} onMouseLeave={(e) => !isActive("/") && (e.target.style.color = '#d1d5db')}>
            Home
          </Link>
          <Link to="/temples" style={getLinkStyle("/temples")} onMouseEnter={(e) => !isActive("/temples") && (e.target.style.color = '#fff')} onMouseLeave={(e) => !isActive("/temples") && (e.target.style.color = '#d1d5db')}>
            Temples
          </Link>
          <Link to="/donate" style={getLinkStyle("/donate")} onMouseEnter={(e) => !isActive("/donate") && (e.target.style.color = '#fff')} onMouseLeave={(e) => !isActive("/donate") && (e.target.style.color = '#d1d5db')}>
            Donate
          </Link>

          {/* Auth Section */}
          {!username ? (
            <>
              <Link to="/login" style={getLinkStyle("/login")} onMouseEnter={(e) => !isActive("/login") && (e.target.style.color = '#fff')} onMouseLeave={(e) => !isActive("/login") && (e.target.style.color = '#d1d5db')}>
                User Login
              </Link>
              <Link to="/admin/login" style={getLinkStyle("/admin/login")} onMouseEnter={(e) => !isActive("/admin/login") && (e.target.style.color = '#fff')} onMouseLeave={(e) => !isActive("/admin/login") && (e.target.style.color = '#d1d5db')}>
                Admin Login
              </Link>
            </>
          ) : (
            <div ref={profileRef} style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 10 }}>
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                style={{
                  background: '#fbbf24',
                  border: 'none',
                  borderRadius: '50%',
                  width: 36,
                  height: 36,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.95rem',
                  fontWeight: 700,
                  color: '#1f2937',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => e.target.style.transform = 'scale(1.08)'}
                onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
              >
                {getInitial(username)}
              </button>
              
              {/* Username and Dropdown Toggle */}
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#d1d5db',
                  fontSize: '0.95rem',
                  fontWeight: 500,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: 0,
                  transition: 'color 0.2s'
                }}
                onMouseEnter={(e) => e.target.style.color = '#ffffff'}
                onMouseLeave={(e) => e.target.style.color = '#d1d5db'}
              >
                {username}
                <span style={{
                  fontSize: '0.7rem',
                  marginLeft: 2
                }}>
                  ▼
                </span>
              </button>

              {/* Dropdown Menu */}
              {showDropdown && (
                <div style={{
                  position: 'absolute',
                  top: 'calc(100% + 12px)',
                  right: 0,
                  background: 'white',
                  borderRadius: '8px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                  minWidth: 160,
                  overflow: 'hidden',
                  zIndex: 1001
                }}>
                  <Link to="/account" style={{
                    display: 'block',
                    padding: '12px 16px',
                    color: '#2d3748',
                    textDecoration: 'none',
                    fontSize: '0.9rem',
                    fontWeight: 500,
                    transition: 'background 0.2s',
                    borderBottom: '1px solid #e2e8f0'
                  }} onMouseEnter={(e) => e.target.style.background = '#f7fafc'} onMouseLeave={(e) => e.target.style.background = 'transparent'}>
                    MyAccount
                  </Link>
                  <button
                    onClick={handleLogout}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: 'none',
                      background: 'transparent',
                      color: '#e53e3e',
                      textAlign: 'left',
                      fontSize: '0.9rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      transition: 'background 0.2s'
                    }}
                    onMouseEnter={(e) => e.target.style.background = '#fed7d7'}
                    onMouseLeave={(e) => e.target.style.background = 'transparent'}
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;