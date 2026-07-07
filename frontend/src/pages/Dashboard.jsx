import { useEffect, useState } from "react";
import api from "../api";
import { useAuth } from "../context/AuthContext.jsx";
import Nav from "../components/Nav.jsx";
import StatCard from "../components/StatCard.jsx";
import Heatmap from "../components/Heatmap.jsx";
import ContestChart from "../components/ContestChart.jsx";
import TopicChart from "../components/TopicChart.jsx";
import WeakTopicsList from "../components/WeakTopicsList.jsx";
import DailyChallengeCard from "../components/DailyChallengeCard.jsx";

export default function Dashboard() {
  const { user, refreshUser } = useAuth();
  const [leetcodeInput, setLeetcodeInput] = useState("");
  const [connecting, setConnecting] = useState(false);
  const [connectError, setConnectError] = useState("");

  const [stats, setStats] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [daily, setDaily] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [plan, setPlan] = useState("");
  const [planLoading, setPlanLoading] = useState(false);
  const [planError, setPlanError] = useState("");

  const loadAll = async () => {
    if (!user?.leetcodeUsername) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [statsRes, analysisRes, dailyRes] = await Promise.all([
        api.get(`/leetcode/stats/${user.leetcodeUsername}`),
        api.get(`/leetcode/analysis/${user.leetcodeUsername}`),
        api.get("/leetcode/daily"),
      ]);
      setStats(statsRes.data.stats);
      setAnalysis(analysisRes.data.analysis);
      setDaily(dailyRes.data.daily);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.leetcodeUsername]);

  const connectLeetCode = async (e) => {
    e.preventDefault();
    setConnectError("");
    setConnecting(true);
    try {
      await api.post("/leetcode/connect", { leetcodeUsername: leetcodeInput.trim() });
      await refreshUser();
    } catch (err) {
      setConnectError(err.response?.data?.message || "Could not connect that account");
    } finally {
      setConnecting(false);
    }
  };

  const refreshStats = async () => {
    setRefreshing(true);
    try {
      await api.post(`/leetcode/refresh/${user.leetcodeUsername}`);
      await loadAll();
    } finally {
      setRefreshing(false);
    }
  };

  const generatePlan = async () => {
    setPlanError("");
    setPlanLoading(true);
    setPlan("");
    try {
      const res = await api.post("/ai/study-plan", {});
      setPlan(res.data.plan);
    } catch (err) {
      setPlanError(err.response?.data?.message || "Could not generate a plan");
    } finally {
      setPlanLoading(false);
    }
  };

  if (!user?.leetcodeUsername) {
    return (
      <div>
        <Nav />
        <div className="connect-screen">
          <form className="auth-card" onSubmit={connectLeetCode}>
            <h1>Connect LeetCode</h1>
            <p className="subtitle">Enter your public LeetCode username to build your dashboard</p>
            {connectError && <div className="error-banner">{connectError}</div>}
            <input
              placeholder="e.g. neal_wu"
              value={leetcodeInput}
              onChange={(e) => setLeetcodeInput(e.target.value)}
              required
            />
            <button type="submit" disabled={connecting}>
              {connecting ? "Connecting..." : "Connect"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div>
        <Nav />
        <div className="center-screen">Loading your stats...</div>
      </div>
    );
  }

  const diff = stats?.solvedByDifficulty || {};
  const total = (diff.Easy || 0) + (diff.Medium || 0) + (diff.Hard || 0);

  return (
    <div>
      <Nav />
      <div className="dashboard-content">
        <div className="dashboard-top">
          <h1>{user.leetcodeUsername}'s Dashboard</h1>
          <button className="ghost-btn" onClick={refreshStats} disabled={refreshing}>
            {refreshing ? "Refreshing..." : "↻ Refresh stats"}
          </button>
        </div>

        <div className="stat-grid">
          <StatCard label="Total Solved" value={total} accent="#3ecab0" />
          <StatCard label="Easy" value={diff.Easy || 0} accent="#3ecab0" />
          <StatCard label="Medium" value={diff.Medium || 0} accent="#f0b429" />
          <StatCard label="Hard" value={diff.Hard || 0} accent="#e5533d" />
          <StatCard label="Contest Rating" value={stats?.profile?.contestRating ? Math.round(stats.profile.contestRating) : "—"} />
          <StatCard label="Global Rank" value={stats?.profile?.ranking ? `#${stats.profile.ranking.toLocaleString()}` : "—"} />
        </div>

        <div className="panel-row">
          <section className="panel">
            <h3>Submission Heatmap</h3>
            <Heatmap calendar={stats?.submissionCalendar} />
          </section>
          <section className="panel">
            <DailyChallengeCard daily={daily} />
          </section>
        </div>

        <div className="panel-row">
          <section className="panel">
            <h3>Contest Rating History</h3>
            <ContestChart history={stats?.contestHistory} />
          </section>
          <section className="panel">
            <h3>Topic-wise Analysis</h3>
            <TopicChart tagStats={stats?.tagStats} />
          </section>
        </div>

        <div className="panel-row">
          <section className="panel">
            <h3>Weak Topic Prediction</h3>
            <WeakTopicsList analysis={analysis} />
          </section>
          <section className="panel">
            <h3>AI Study Plan</h3>
            {!plan && !planLoading && (
              <button className="primary-btn" onClick={generatePlan}>
                Generate my 2-week plan
              </button>
            )}
            {planLoading && <p className="empty-state">Thinking...</p>}
            {planError && <div className="error-banner">{planError}</div>}
            {plan && (
              <>
                <pre className="ai-output">{plan}</pre>
                <button className="ghost-btn" onClick={generatePlan}>
                  Regenerate
                </button>
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
