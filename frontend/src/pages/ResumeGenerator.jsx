import { useState } from "react";
import api from "../api";
import Nav from "../components/Nav.jsx";

export default function ResumeGenerator() {
  const [bullets, setBullets] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const generate = async () => {
    setError("");
    setLoading(true);
    setCopied(false);
    try {
      const res = await api.post("/ai/resume", {});
      setBullets(res.data.bullets);
    } catch (err) {
      setError(err.response?.data?.message || "Could not generate resume bullets");
    } finally {
      setLoading(false);
    }
  };

  const copy = () => {
    navigator.clipboard.writeText(bullets);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div>
      <Nav />
      <div className="dashboard-content">
        <h1>Resume Generator</h1>
        <p className="subtitle" style={{ marginBottom: 20 }}>
          Turns your actual LeetCode stats into resume-ready bullet points — no exaggeration, just your real numbers phrased well.
        </p>

        {!bullets && (
          <button className="primary-btn" onClick={generate} disabled={loading}>
            {loading ? "Generating..." : "Generate Resume Bullets"}
          </button>
        )}

        {error && <div className="error-banner">{error}</div>}

        {bullets && (
          <div className="panel" style={{ maxWidth: 600 }}>
            <pre className="ai-output">{bullets}</pre>
            <div style={{ display: "flex", gap: 10 }}>
              <button className="ghost-btn" onClick={copy}>
                {copied ? "Copied!" : "Copy"}
              </button>
              <button className="ghost-btn" onClick={generate} disabled={loading}>
                Regenerate
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
