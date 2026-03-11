import { Link } from "react-router-dom";

function AccessDenied() {
  const role = localStorage.getItem("role");
  const targetPath = role === "admin" ? "/admin/dashboard" : "/home";
  const targetLabel = role === "admin" ? "Return to Admin Dashboard" : "Return to Home";

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        background:
          "linear-gradient(135deg, #111827 0%, #1f2937 55%, #374151 100%)",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 560,
          background: "rgba(255,255,255,0.96)",
          borderRadius: 20,
          padding: "40px 36px",
          boxShadow: "0 24px 60px rgba(0,0,0,0.28)",
          textAlign: "center",
        }}
      >
        <div
          style={{
            width: 72,
            height: 72,
            margin: "0 auto 18px",
            borderRadius: "50%",
            background: "#fee2e2",
            color: "#b91c1c",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "2rem",
            fontWeight: 700,
          }}
        >
          !
        </div>

        <h1
          style={{
            margin: 0,
            fontSize: "2rem",
            color: "#111827",
            fontWeight: 800,
          }}
        >
          Access Denied
        </h1>

        <p
          style={{
            margin: "14px 0 0",
            color: "#4b5563",
            fontSize: "1rem",
            lineHeight: 1.6,
          }}
        >
          Your account is signed in, but it does not have permission to open this admin page.
          If you need elevated access, ask an existing administrator to grant it from the user access panel.
        </p>

        <div
          style={{
            marginTop: 28,
            display: "flex",
            gap: 12,
            justifyContent: "center",
            flexWrap: "wrap",
          }}
        >
          <Link
            to={targetPath}
            style={{
              textDecoration: "none",
              background: "#111827",
              color: "#fff",
              padding: "12px 18px",
              borderRadius: 10,
              fontWeight: 700,
            }}
          >
            {targetLabel}
          </Link>

          <Link
            to="/admin/login"
            style={{
              textDecoration: "none",
              background: "#f3f4f6",
              color: "#111827",
              padding: "12px 18px",
              borderRadius: 10,
              fontWeight: 700,
              border: "1px solid #d1d5db",
            }}
          >
            Admin Login
          </Link>
        </div>
      </div>
    </div>
  );
}

export default AccessDenied;