import { useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import { useNavigate } from "react-router-dom";

function Login({ adminMode = false }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const endpoint = adminMode ? "/auth/admin/login" : "/auth/login";
      const res = await API.post(endpoint, formData);
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("userId", res.data.user._id);
      localStorage.setItem("username", res.data.user.name);
      localStorage.setItem("userEmail", res.data.user.email);
      localStorage.setItem("role", res.data.user.role);
      navigate(res.data.user.role === "admin" ? "/admin/dashboard" : "/home");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
    }
  };

  const panelHighlights = adminMode
    ? ["Approved accounts only", "Direct admin dashboard access"]
    : ["Access bookings and tickets", "Continue darshan planning"];

  return (
    <div style={{
      minHeight: '100vh',
      background: `
        radial-gradient(circle at top left, rgba(245, 158, 66, 0.18) 0%, transparent 34%),
        radial-gradient(circle at bottom right, rgba(34, 197, 94, 0.14) 0%, transparent 28%),
        linear-gradient(135deg, rgba(9, 27, 42, 0.94) 0%, rgba(23, 50, 77, 0.9) 44%, rgba(122, 74, 53, 0.88) 100%),
        url('https://image.pollinations.ai/prompt/sacred%20indian%20temple%20ghat%20sunrise%20golden%20mist%20warm%20light%20cinematic%20detailed%20digital%20art?width=1920&height=1200&seed=214')
      `,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundAttachment: 'fixed',
      padding: '32px 20px',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      position: 'relative'
    }}>
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        pointerEvents: 'none',
        background: `
          linear-gradient(180deg, rgba(6, 16, 26, 0.18) 0%, rgba(6, 16, 26, 0.46) 100%),
          radial-gradient(ellipse at 18% 24%, rgba(250, 204, 21, 0.12) 0%, transparent 42%),
          radial-gradient(ellipse at 82% 78%, rgba(244, 114, 182, 0.1) 0%, transparent 36%)
        `
      }}></div>
      <div className="container" style={{ position: 'relative', zIndex: 1 }}>
        <div className="row g-4 align-items-center justify-content-center" style={{ minHeight: 'calc(100vh - 64px)' }}>
          <div className="col-12 col-lg-5 d-flex">
            <div style={{
              background: 'rgba(255,255,255,0.12)',
              border: '1px solid rgba(255,255,255,0.16)',
              borderRadius: 30,
              padding: '34px 30px',
              color: '#fff',
              backdropFilter: 'blur(12px)',
              boxShadow: '0 24px 60px rgba(0,0,0,0.24)',
              width: '100%',
            }}>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                background: 'rgba(255,255,255,0.14)',
                border: '1px solid rgba(255,255,255,0.18)',
                borderRadius: 999,
                padding: '8px 14px',
                fontSize: '0.76rem',
                fontWeight: 800,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                marginBottom: 18
              }}>
                {adminMode ? 'Admin Portal' : 'User Sign In'}
              </div>
              <h1 style={{
                fontSize: 'clamp(2rem, 4.8vw, 2.9rem)',
                lineHeight: 1.08,
                fontWeight: 800,
                margin: '0 0 12px'
              }}>
                {adminMode ? 'Secure access for platform management' : 'Welcome back to DarshanEase'}
              </h1>
              <p style={{
                margin: 0,
                color: 'rgba(255,255,255,0.84)',
                lineHeight: 1.75,
                fontSize: '0.98rem'
              }}>
                {adminMode
                  ? 'Sign in with your approved admin account to manage the platform.'
                  : 'Sign in to continue bookings, view tickets, and manage your temple visits.'}
              </p>

              <div style={{ display: 'grid', gap: 12, marginTop: 24 }}>
                {panelHighlights.map((item) => (
                  <div
                    key={item}
                    style={{
                      display: 'flex',
                      gap: 10,
                      alignItems: 'center',
                      background: 'rgba(255,255,255,0.1)',
                      border: '1px solid rgba(255,255,255,0.12)',
                      borderRadius: 16,
                      padding: '12px 14px'
                    }}
                  >
                    <span style={{ color: '#fbbf24', fontWeight: 900 }}>•</span>
                    <span style={{ color: 'rgba(255,255,255,0.9)', fontWeight: 600 }}>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="col-12 col-lg-5 d-flex">
            <div style={{
              background: 'rgba(255,255,255,0.97)',
              borderRadius: '28px',
              padding: '42px 38px',
              width: '100%',
              boxShadow: '0 24px 60px rgba(0,0,0,0.22)',
              backdropFilter: 'blur(10px)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center'
            }}>
          <div style={{
            display: 'inline-flex',
            padding: '8px 12px',
            borderRadius: 999,
            background: adminMode ? '#fff7ed' : '#eef2ff',
            color: adminMode ? '#9a3412' : '#4338ca',
            fontSize: '0.75rem',
            fontWeight: 800,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            marginBottom: 18
          }}>
            {adminMode ? 'Admin Login' : 'User Login'}
          </div>
          <h2 style={{
            fontSize: '2rem',
            fontWeight: 800,
            color: '#132238',
            marginBottom: 10,
          }}>
            {adminMode ? 'Admin sign in' : 'Welcome back'}
          </h2>
          <p style={{
            color: '#64748b',
            marginBottom: 28,
            fontSize: '0.98rem',
            lineHeight: 1.7
          }}>
            {adminMode ? 'Enter the admin workspace using your approved credentials only.' : 'Continue to your bookings, temple plans, and saved tickets.'}
          </p>

          {error && (
            <div style={{
              background: '#fee2e2',
              color: '#b91c1c',
              padding: '12px 16px',
              borderRadius: '12px',
              marginBottom: '20px',
              fontSize: '0.9rem',
              border: '1px solid #fecaca'
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 18 }}>
              <label style={{ display: 'block', marginBottom: 8, color: '#334155', fontWeight: 700 }}>Email address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                required
                style={{
                  width: '100%',
                  padding: '15px 16px',
                  border: '1px solid #dbe2ea',
                  borderRadius: '12px',
                  fontSize: '0.96rem',
                  boxSizing: 'border-box',
                  background: '#f8fafc'
                }}
              />
            </div>

            <div style={{ marginBottom: 24, position: 'relative' }}>
              <label style={{ display: 'block', marginBottom: 8, color: '#334155', fontWeight: 700 }}>Password</label>
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                required
                style={{
                  width: '100%',
                  padding: '15px 44px 15px 16px',
                  border: '1px solid #dbe2ea',
                  borderRadius: '12px',
                  fontSize: '0.96rem',
                  boxSizing: 'border-box',
                  background: '#f8fafc'
                }}
              />
              <div style={{ marginTop: 8, color: '#64748b', fontSize: '0.86rem', lineHeight: 1.6 }}>
                {adminMode ? 'Use the password associated with your approved admin account.' : 'Use the password you created when registering your devotee account.'}
              </div>
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: 14,
                  top: 'calc(50% + 18px)',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '1rem'
                }}
              >
                {showPassword ? '👁️' : '🔒'}
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '15px',
                background: loading ? '#cbd5e0' : 'linear-gradient(135deg, #17324d 0%, #8a5a44 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                fontSize: '1rem',
                fontWeight: 700,
                cursor: loading ? 'not-allowed' : 'pointer',
                marginBottom: 16,
                boxShadow: loading ? 'none' : '0 16px 32px rgba(23,50,77,0.22)'
              }}
            >
              {loading ? 'Signing in...' : adminMode ? 'Enter Admin Console' : 'Continue To DarshanEase'}
            </button>
          </form>

          <div style={{
            marginBottom: 16,
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: 16,
            padding: '12px 14px',
            color: '#475569',
            fontSize: '0.88rem',
            lineHeight: 1.7
          }}>
            {adminMode
              ? 'If your account is not marked as admin, use the regular sign-in page instead.'
              : 'If you need elevated access for platform management, sign in through the separate admin portal.'}
          </div>

          {adminMode ? (
            <p style={{ textAlign: 'center', color: '#4a5568', fontSize: '0.92rem', marginBottom: 0 }}>
              Need a regular account?{' '}
              <Link to="/login" style={{
                color: '#17324d',
                fontWeight: 700,
                textDecoration: 'none'
              }}>
                User login
              </Link>
            </p>
          ) : (
            <p style={{ textAlign: 'center', color: '#4a5568', fontSize: '0.92rem', marginBottom: 0 }}>
              Don't have an account?{' '}
              <Link to="/register" style={{
                color: '#17324d',
                fontWeight: 700,
                textDecoration: 'none'
              }}>
                Sign up
              </Link>
              {' '}|{' '}
              <Link to="/admin/login" style={{
                color: '#17324d',
                fontWeight: 700,
                textDecoration: 'none'
              }}>
                Admin login
              </Link>
            </p>
          )}
        </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;