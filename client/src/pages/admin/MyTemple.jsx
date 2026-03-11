import { useEffect, useMemo, useState } from "react";
import API from "../../services/api";

const initialFormState = {
  name: "",
  location: "",
  description: "",
  openTime: "6:00 AM",
  closeTime: "8:00 PM",
  normalCost: 0,
  vipCost: 0,
};

function MyTemple() {
  const [temples, setTemples] = useState([]);
  const [formData, setFormData] = useState(initialFormState);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previewUrls, setPreviewUrls] = useState([]);
  const [existingImageUrls, setExistingImageUrls] = useState([]);
  const [editingTempleId, setEditingTempleId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchTemples();
  }, []);

  useEffect(() => {
    return () => {
      previewUrls.forEach((previewUrl) => {
        if (previewUrl.startsWith("blob:")) {
          URL.revokeObjectURL(previewUrl);
        }
      });
    };
  }, [previewUrls]);

  const headingText = useMemo(() => {
    return editingTempleId ? "Edit Temple" : "Add New Temple";
  }, [editingTempleId]);

  const fetchTemples = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await API.get("/admin/temples");
      setTemples(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error(err);
      setError("Failed to load temples.");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    previewUrls.forEach((previewUrl) => {
      if (previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    });

    setFormData(initialFormState);
    setSelectedFiles([]);
    setPreviewUrls([]);
    setExistingImageUrls([]);
    setEditingTempleId("");
    setError("");
  };

  const handleChange = (event) => {
    setFormData((prev) => ({
      ...prev,
      [event.target.name]: event.target.value,
    }));
  };

  const handleFileChange = (event) => {
    const files = Array.from(event.target.files || []);

    if (files.length === 0) {
      return;
    }

    previewUrls.forEach((previewUrl) => {
      if (previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    });

    setSelectedFiles(files);
    setPreviewUrls(files.map((file) => URL.createObjectURL(file)));
  };

  const handleEdit = (temple) => {
    setFormData({
      name: temple.name || "",
      location: temple.location || "",
      description: temple.description || "",
      openTime: temple.openTime || "6:00 AM",
      closeTime: temple.closeTime || "8:00 PM",
      normalCost: temple.normalCost || 0,
      vipCost: temple.vipCost || 0,
    });
    setExistingImageUrls(
      Array.isArray(temple.images) && temple.images.length > 0
        ? temple.images.map((image) => `http://localhost:5000${image}`)
        : temple.image
        ? [`http://localhost:5000${temple.image}`]
        : []
    );
    setSelectedFiles([]);
    setPreviewUrls([]);
    setEditingTempleId(temple._id);
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (templeId) => {
    const confirmed = window.confirm("Delete this temple?");

    if (!confirmed) {
      return;
    }

    try {
      await API.delete(`/admin/temples/${templeId}`);
      setTemples((prev) => prev.filter((temple) => temple._id !== templeId));

      if (editingTempleId === templeId) {
        resetForm();
      }
    } catch (err) {
      console.error(err);
      setError("Failed to delete temple.");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const payload = new FormData();
      payload.append("name", formData.name);
      payload.append("location", formData.location);
      payload.append("description", formData.description);
      payload.append("openTime", formData.openTime);
      payload.append("closeTime", formData.closeTime);
      payload.append("normalCost", formData.normalCost);
      payload.append("vipCost", formData.vipCost);

      selectedFiles.forEach((file) => {
        payload.append("images", file);
      });

      const response = editingTempleId
        ? await API.put(`/admin/temples/${editingTempleId}`, payload, {
            headers: { "Content-Type": "multipart/form-data" },
          })
        : await API.post("/admin/temples", payload, {
            headers: { "Content-Type": "multipart/form-data" },
          });

      const savedTemple = response.data;

      if (editingTempleId) {
        setTemples((prev) =>
          prev.map((temple) =>
            temple._id === editingTempleId ? savedTemple : temple
          )
        );
      } else {
        setTemples((prev) => [savedTemple, ...prev]);
      }

      resetForm();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to save temple.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#f4f5f7",
      padding: "28px 0 48px",
    }}>
      <div style={{
        maxWidth: "1080px",
        margin: "0 auto",
        padding: "0 18px",
      }}>
        <h1 style={{
          fontSize: "2.2rem",
          fontWeight: 700,
          color: "#1f2937",
          marginBottom: 16,
        }}>
          My Temples
        </h1>

        <div style={{
          background: "#ffffff",
          border: "1px solid #d1d5db",
          borderRadius: 6,
          padding: 16,
          marginBottom: 16,
          boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
        }}>
          <h3 style={{
            fontSize: "1.55rem",
            color: "#1f2937",
            marginBottom: 14,
          }}>
            {headingText}
          </h3>

          {error && (
            <div style={{
              background: "#fee2e2",
              color: "#b91c1c",
              border: "1px solid #fecaca",
              borderRadius: 6,
              padding: "10px 12px",
              marginBottom: 14,
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <input
              type="text"
              name="name"
              placeholder="Temple Name"
              value={formData.name}
              onChange={handleChange}
              required
              style={{
                width: "100%",
                marginBottom: 10,
                padding: "11px 12px",
                border: "1px solid #d1d5db",
                borderRadius: 4,
                fontSize: "0.95rem",
              }}
            />

            <input
              type="text"
              name="location"
              placeholder="Location"
              value={formData.location}
              onChange={handleChange}
              required
              style={{
                width: "100%",
                marginBottom: 10,
                padding: "11px 12px",
                border: "1px solid #d1d5db",
                borderRadius: 4,
                fontSize: "0.95rem",
              }}
            />

            <textarea
              name="description"
              placeholder="Description"
              value={formData.description}
              onChange={handleChange}
              rows={4}
              required
              style={{
                width: "100%",
                marginBottom: 10,
                padding: "11px 12px",
                border: "1px solid #d1d5db",
                borderRadius: 4,
                fontSize: "0.95rem",
                resize: "vertical",
              }}
            />

            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
              gap: 10,
              marginBottom: 10,
            }}>
              <input
                type="text"
                name="openTime"
                placeholder="Open Time"
                value={formData.openTime}
                onChange={handleChange}
                style={{
                  width: "100%",
                  padding: "11px 12px",
                  border: "1px solid #d1d5db",
                  borderRadius: 4,
                  fontSize: "0.95rem",
                }}
              />

              <input
                type="text"
                name="closeTime"
                placeholder="Close Time"
                value={formData.closeTime}
                onChange={handleChange}
                style={{
                  width: "100%",
                  padding: "11px 12px",
                  border: "1px solid #d1d5db",
                  borderRadius: 4,
                  fontSize: "0.95rem",
                }}
              />

              <input
                type="number"
                name="normalCost"
                placeholder="Normal Darshan Cost"
                value={formData.normalCost}
                onChange={handleChange}
                style={{
                  width: "100%",
                  padding: "11px 12px",
                  border: "1px solid #d1d5db",
                  borderRadius: 4,
                  fontSize: "0.95rem",
                }}
              />

              <input
                type="number"
                name="vipCost"
                placeholder="VIP Darshan Cost"
                value={formData.vipCost}
                onChange={handleChange}
                style={{
                  width: "100%",
                  padding: "11px 12px",
                  border: "1px solid #d1d5db",
                  borderRadius: 4,
                  fontSize: "0.95rem",
                }}
              />
            </div>

            <label style={{
              display: "block",
              border: "2px dashed #d1d5db",
              borderRadius: 8,
              padding: "18px 12px",
              textAlign: "center",
              color: "#4b5563",
              cursor: "pointer",
              marginBottom: 14,
              background: "#fafafa",
            }}>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileChange}
                style={{ display: "none" }}
              />
              {selectedFiles.length > 0
                ? `${selectedFiles.length} image(s) selected`
                : "Drag & Drop temple images here or click to upload"}
            </label>

            {existingImageUrls.length > 0 && (
              <div style={{ marginBottom: 14 }}>
                <p style={{ margin: "0 0 8px", fontWeight: 600, color: "#374151" }}>
                  Current Images
                </p>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 10 }}>
                  {existingImageUrls.map((imageUrl) => (
                    <img
                      key={imageUrl}
                      src={imageUrl}
                      alt="Current temple"
                      style={{
                        width: "100%",
                        height: 120,
                        objectFit: "cover",
                        borderRadius: 8,
                        border: "1px solid #d1d5db",
                      }}
                    />
                  ))}
                </div>
              </div>
            )}

            {previewUrls.length > 0 && (
              <div style={{ marginBottom: 14 }}>
                <p style={{ margin: "0 0 8px", fontWeight: 600, color: "#374151" }}>
                  New Images To Upload
                </p>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 10 }}>
                  {previewUrls.map((previewUrl) => (
                    <img
                      key={previewUrl}
                      src={previewUrl}
                      alt="Temple preview"
                      style={{
                        width: "100%",
                        height: 120,
                        objectFit: "cover",
                        borderRadius: 8,
                        border: "1px solid #d1d5db",
                      }}
                    />
                  ))}
                </div>
              </div>
            )}

            <div style={{ display: "flex", gap: 12 }}>
              <button
                type="submit"
                disabled={saving}
                style={{
                  flex: 1,
                  border: "none",
                  background: "#198754",
                  color: "#fff",
                  padding: "12px 16px",
                  borderRadius: 4,
                  fontSize: "0.95rem",
                  fontWeight: 600,
                  cursor: saving ? "not-allowed" : "pointer",
                  opacity: saving ? 0.7 : 1,
                }}
              >
                {saving ? "Saving..." : editingTempleId ? "Update Temple" : "Add Temple"}
              </button>

              {editingTempleId && (
                <button
                  type="button"
                  onClick={resetForm}
                  style={{
                    border: "1px solid #9ca3af",
                    background: "#fff",
                    color: "#374151",
                    padding: "12px 16px",
                    borderRadius: 4,
                    fontSize: "0.95rem",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: "40px 0", color: "#4b5563" }}>
            Loading temples...
          </div>
        ) : (
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: 16,
          }}>
            {temples.map((temple) => (
              <div
                key={temple._id}
                style={{
                  background: "#fff",
                  border: "1px solid #d1d5db",
                  borderRadius: 6,
                  overflow: "hidden",
                  boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
                }}
              >
                <div style={{
                  height: 220,
                  background: "#e5e7eb",
                }}>
                  <img
                    src={temple.image ? `http://localhost:5000${temple.image}` : "https://placehold.co/600x400/e5e7eb/6b7280?text=Temple+Image"}
                    alt={temple.name}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                </div>

                <div style={{ padding: 16, textAlign: "center" }}>
                  <h4 style={{
                    margin: 0,
                    fontSize: "1.15rem",
                    fontWeight: 700,
                    color: "#1f2937",
                  }}>
                    {temple.name}
                  </h4>

                  <p style={{
                    margin: "8px 0 10px",
                    fontSize: "0.9rem",
                    color: "#6b7280",
                  }}>
                    📍 {temple.location}
                  </p>

                  <p style={{
                    minHeight: 58,
                    margin: "0 0 14px",
                    fontSize: "0.88rem",
                    lineHeight: 1.5,
                    color: "#4b5563",
                  }}>
                    {temple.description || "No description added yet."}
                  </p>

                  {Array.isArray(temple.images) && temple.images.length > 1 && (
                    <p style={{
                      margin: "0 0 14px",
                      fontSize: "0.82rem",
                      color: "#6b7280",
                    }}>
                      {temple.images.length} images available
                    </p>
                  )}

                  <div style={{
                    display: "flex",
                    justifyContent: "center",
                    gap: 8,
                  }}>
                    <button
                      type="button"
                      onClick={() => handleEdit(temple)}
                      style={{
                        border: "none",
                        background: "#facc15",
                        color: "#1f2937",
                        padding: "8px 14px",
                        borderRadius: 4,
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(temple._id)}
                      style={{
                        border: "none",
                        background: "#ef4444",
                        color: "#fff",
                        padding: "8px 14px",
                        borderRadius: 4,
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyTemple;