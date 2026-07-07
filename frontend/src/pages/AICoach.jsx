import { useState } from "react";
import api from "../api";
import Nav from "../components/Nav.jsx";

export default function AICoach() {
  const [messages, setMessages] = useState([
    { role: "coach", text: "Hey! Ask me anything about your LeetCode progress, what to study next, or how you're trending." },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const send = async (e) => {
    e.preventDefault();
    const question = input.trim();
    if (!question) return;
    setMessages((m) => [...m, { role: "user", text: question }]);
    setInput("");
    setError("");
    setBusy(true);
    try {
      const res = await api.post("/ai/coach", { question });
      setMessages((m) => [...m, { role: "coach", text: res.data.answer }]);
    } catch (err) {
      setError(err.response?.data?.message || "The coach couldn't respond. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <Nav />
      <div className="dashboard-content">
        <h1>AI Coach</h1>
        <div className="coach-window">
          <div className="coach-messages">
            {messages.map((m, i) => (
              <div key={i} className={`coach-bubble ${m.role}`}>
                {m.text}
              </div>
            ))}
            {busy && <div className="coach-bubble coach">Thinking...</div>}
          </div>
          {error && <div className="error-banner">{error}</div>}
          <form className="coach-input-row" onSubmit={send}>
            <input
              placeholder="e.g. What should I focus on this week?"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={busy}
            />
            <button type="submit" disabled={busy}>
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
