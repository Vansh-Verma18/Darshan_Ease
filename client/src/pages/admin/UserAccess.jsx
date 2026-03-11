import { useEffect, useState } from "react";
import API from "../../services/api";

function UserAccess() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const currentUserId = localStorage.getItem("userId");

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const response = await API.get("/admin/users");
        setUsers(response.data || []);
      } catch (error) {
        console.error(error);
        setMessage(error.response?.data?.message || "Failed to load users.");
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
  }, []);

  const updateRole = async (userId, role) => {
    try {
      const response = await API.patch(`/admin/users/${userId}/role`, { role });

      setUsers((prev) =>
        prev.map((user) => (user._id === userId ? response.data.user : user))
      );
      setMessage(response.data.message || "User access updated.");
    } catch (error) {
      console.error(error);
      setMessage(error.response?.data?.message || "Failed to update access.");
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f3f4f6", padding: "32px 20px" }}>
      <div style={{ maxWidth: 1080, margin: "0 auto" }}>
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ margin: 0, fontSize: "2rem", color: "#111827" }}>User Access Control</h1>
          <p style={{ margin: "8px 0 0", color: "#6b7280" }}>
            Review all registered users and grant admin access only to approved accounts.
          </p>
        </div>

        {message && (
          <div style={{ marginBottom: 16, padding: "12px 14px", background: "#ecfeff", border: "1px solid #67e8f9", borderRadius: 8, color: "#0f766e" }}>
            {message}
          </div>
        )}

        <div style={{ background: "#fff", borderRadius: 12, boxShadow: "0 10px 30px rgba(0,0,0,0.08)", overflow: "hidden" }}>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 2fr 1fr 1.5fr", gap: 16, padding: "16px 20px", background: "#111827", color: "#fff", fontWeight: 600 }}>
            <div>Name</div>
            <div>Email</div>
            <div>Role</div>
            <div>Access</div>
          </div>

          {loading ? (
            <div style={{ padding: 24, color: "#6b7280" }}>Loading users...</div>
          ) : users.length === 0 ? (
            <div style={{ padding: 24, color: "#6b7280" }}>No users found.</div>
          ) : (
            users.map((user) => (
              <div key={user._id} style={{ display: "grid", gridTemplateColumns: "2fr 2fr 1fr 1.5fr", gap: 16, padding: "16px 20px", borderTop: "1px solid #e5e7eb", alignItems: "center" }}>
                <div style={{ color: "#111827", fontWeight: 600 }}>{user.name}</div>
                <div style={{ color: "#4b5563" }}>{user.email}</div>
                <div>
                  <span style={{ padding: "6px 10px", borderRadius: 999, background: user.role === "admin" ? "#fef3c7" : "#e5e7eb", color: user.role === "admin" ? "#92400e" : "#374151", fontSize: "0.85rem", fontWeight: 700, textTransform: "capitalize" }}>
                    {user.role}
                  </span>
                </div>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <button
                    type="button"
                    onClick={() => updateRole(user._id, "user")}
                    disabled={user._id === currentUserId || user.role === "user"}
                    style={{ border: "1px solid #d1d5db", background: "#fff", color: "#374151", borderRadius: 8, padding: "8px 12px", cursor: user._id === currentUserId || user.role === "user" ? "not-allowed" : "pointer", opacity: user._id === currentUserId || user.role === "user" ? 0.5 : 1 }}
                  >
                    Set User
                  </button>
                  <button
                    type="button"
                    onClick={() => updateRole(user._id, "admin")}
                    disabled={user.role === "admin"}
                    style={{ border: "none", background: "#111827", color: "#fff", borderRadius: 8, padding: "8px 12px", cursor: user.role === "admin" ? "not-allowed" : "pointer", opacity: user.role === "admin" ? 0.5 : 1 }}
                  >
                    Grant Admin
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default UserAccess;