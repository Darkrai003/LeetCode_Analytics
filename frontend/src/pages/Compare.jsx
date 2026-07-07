import { useEffect, useState } from "react";
import api from "../api";
import Nav from "../components/Nav.jsx";
import StatCard from "../components/StatCard.jsx";

export default function Compare() {
  const [friends, setFriends] = useState([]);
  const [newFriend, setNewFriend] = useState("");
  const [addError, setAddError] = useState("");
  const [adding, setAdding] = useState(false);

  const [selected, setSelected] = useState(null);
  const [comparison, setComparison] = useState(null);
  const [compareError, setCompareError] = useState("");
  const [loadingCompare, setLoadingCompare] = useState(false);

  const loadFriends = () => {
    api.get("/friends").then((res) => setFriends(res.data.friends));
  };

  useEffect(() => {
    loadFriends();
  }, []);

  const addFriend = async (e) => {
    e.preventDefault();
    setAddError("");
    setAdding(true);
    try {
      await api.post("/friends/add", { username: newFriend.trim() });
      setNewFriend("");
      loadFriends();
    } catch (err) {
      setAddError(err.response?.data?.message || "Could not add friend");
    } finally {
      setAdding(false);
    }
  };

  const compareWith = async (friend) => {
    if (!friend.leetcodeUsername) {
      setCompareError(`${friend.username} hasn't connected a LeetCode account yet`);
      return;
    }
    setSelected(friend);
    setCompareError("");
    setComparison(null);
    setLoadingCompare(true);
    try {
      const res = await api.get(`/friends/compare/${friend.leetcodeUsername}`);
      setComparison(res.data);
    } catch (err) {
      setCompareError(err.response?.data?.message || "Comparison failed");
    } finally {
      setLoadingCompare(false);
    }
  };

  const diffOf = (s) => s?.solvedByDifficulty || {};
  const totalOf = (s) => {
    const d = diffOf(s);
    return (d.Easy || 0) + (d.Medium || 0) + (d.Hard || 0);
  };

  return (
    <div>
      <Nav />
      <div className="dashboard-content">
        <h1>Compare with Friends</h1>

        <form className="inline-form" onSubmit={addFriend} style={{ marginBottom: 24 }}>
          <input
            placeholder="Add friend by username..."
            value={newFriend}
            onChange={(e) => setNewFriend(e.target.value)}
          />
          <button type="submit" disabled={adding}>
            {adding ? "Adding..." : "Add Friend"}
          </button>
        </form>
        {addError && <div className="error-banner" style={{ marginBottom: 16 }}>{addError}</div>}

        <div className="friend-list">
          {friends.length === 0 && <p className="empty-state">No friends added yet.</p>}
          {friends.map((f) => (
            <button
              key={f._id}
              className={`friend-chip${selected?._id === f._id ? " active" : ""}`}
              onClick={() => compareWith(f)}
            >
              {f.username}
            </button>
          ))}
        </div>

        {compareError && <div className="error-banner">{compareError}</div>}
        {loadingCompare && <p className="empty-state">Loading comparison...</p>}

        {comparison && (
          <div className="compare-grid">
            <div className="compare-col">
              <h3>You</h3>
              <StatCard label="Total Solved" value={totalOf(comparison.me)} accent="#3ecab0" />
              <StatCard label="Contest Rating" value={comparison.me.profile?.contestRating ? Math.round(comparison.me.profile.contestRating) : "—"} />
            </div>
            <div className="compare-vs">VS</div>
            <div className="compare-col">
              <h3>{selected.username}</h3>
              <StatCard label="Total Solved" value={totalOf(comparison.them)} accent="#f0b429" />
              <StatCard label="Contest Rating" value={comparison.them.profile?.contestRating ? Math.round(comparison.them.profile.contestRating) : "—"} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
