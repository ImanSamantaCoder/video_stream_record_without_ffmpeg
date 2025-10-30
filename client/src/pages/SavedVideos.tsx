import React, { useEffect, useState } from "react";

interface VideoMeta {
  _id: string;
  filename: string;
  size: number;
  createdAt: string;
  convertedPath?: string;
}

const SERVER_URL = "http://localhost:4000";

const SavedVideos: React.FC = () => {
  const [videos, setVideos] = useState<VideoMeta[]>([]);
  const [convertingIds, setConvertingIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetchVideos();
  }, []);

  const fetchVideos = async () => {
    try {
      const res = await fetch(`${SERVER_URL}/videos`);
      const data = await res.json();
      setVideos(data);
    } catch (err) {
      console.error("Failed to fetch videos:", err);
    }
  };

  const handleConvert = async (id: string) => {
    try {
      setConvertingIds((prev) => ({ ...prev, [id]: true }));
      const res = await fetch(`${SERVER_URL}/videos/${id}/convert`, {
        method: "POST",
      });
      const data = await res.json();
      if (data.success) {
        alert("✅ Converted to MP4!");
        fetchVideos();
      }
    } catch (err) {
      alert("❌ Conversion failed");
    } finally {
      setConvertingIds((prev) => {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      });
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #1f1c2c, #928dab)",
        color: "white",
        fontFamily: "'Poppins', sans-serif",
        padding: "40px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <h1
        style={{
          fontSize: "2rem",
          fontWeight: 600,
          textShadow: "0 2px 10px rgba(0,0,0,0.3)",
          marginBottom: "25px",
        }}
      >
        🎞️ Saved Videos
      </h1>

      <button
        onClick={() => window.history.back()}
        style={{
          background: "linear-gradient(90deg, #2196f3, #64b5f6)",
          border: "none",
          color: "white",
          padding: "12px 25px",
          borderRadius: "10px",
          fontSize: "1rem",
          fontWeight: 600,
          cursor: "pointer",
          marginBottom: "30px",
        }}
      >
        ⬅️ Back
      </button>

      {videos.length === 0 ? (
        <p style={{ fontSize: "1.2rem", opacity: 0.8 }}>😔 No videos found.</p>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "25px",
            width: "100%",
            maxWidth: "1000px",
          }}
        >
          {videos.map((v) => (
            <div
              key={v._id}
              style={{
                background: "rgba(255,255,255,0.1)",
                borderRadius: "15px",
                padding: "20px",
                backdropFilter: "blur(8px)",
                boxShadow: "0 6px 20px rgba(0,0,0,0.3)",
              }}
            >
              <h3
                style={{
                  marginBottom: "10px",
                  fontSize: "1rem",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
                title={v.filename}
              >
                {v.filename}
              </h3>
              <p style={{ margin: "4px 0", opacity: 0.85 }}>
                🗓 {new Date(v.createdAt).toLocaleString()}
              </p>
              <p style={{ margin: "4px 0", opacity: 0.85 }}>
                💾 {(v.size / 1024).toFixed(1)} KB
              </p>

              <div style={{ marginTop: "10px", display: "flex", gap: "10px" }}>
                <a
                  href={`${SERVER_URL}/videos/${v._id}/download`}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    background: "linear-gradient(90deg, #00c853, #b2ff59)",
                    color: "#000",
                    padding: "8px 16px",
                    borderRadius: "8px",
                    textDecoration: "none",
                    fontWeight: 600,
                  }}
                >
                  ⬇️ Download
                </a>

                <button
                  onClick={() => handleConvert(v._id)}
                  disabled={convertingIds[v._id]}
                  style={{
                    background: convertingIds[v._id]
                      ? "gray"
                      : "linear-gradient(90deg, #ff8a00, #ffeb3b)",
                    color: "black",
                    padding: "8px 16px",
                    borderRadius: "8px",
                    border: "none",
                    cursor: convertingIds[v._id] ? "not-allowed" : "pointer",
                    fontWeight: 600,
                  }}
                >
                  {convertingIds[v._id] ? "⏳ Converting..." : "🎬 Convert to MP4"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedVideos;
