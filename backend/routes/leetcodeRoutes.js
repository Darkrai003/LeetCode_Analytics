import express from "express";
import User from "../models/User.js";
import { protect } from "../middleware/auth.js";
import { getStatsForUsername, fetchDailyChallenge } from "../services/leetcodeService.js";
import { computeWeakTopics } from "../utils/weakTopics.js";

const router = express.Router();
router.use(protect);

// Connect / update the LeetCode username for the logged-in user
router.post("/connect", async (req, res) => {
  try {
    const { leetcodeUsername } = req.body;
    if (!leetcodeUsername) {
      return res.status(400).json({ message: "leetcodeUsername is required" });
    }

    // Validate the username actually exists on LeetCode by attempting a fetch
    const stats = await getStatsForUsername(leetcodeUsername, true);

    await User.findByIdAndUpdate(req.userId, { leetcodeUsername });
    res.json({ message: "LeetCode account connected", stats });
  } catch (err) {
    res.status(400).json({
      message: "Could not find or fetch that LeetCode username. Double-check the spelling.",
      error: err.message,
    });
  }
});

// Get stats for any username (used for dashboard + comparisons)
router.get("/stats/:username", async (req, res) => {
  try {
    const stats = await getStatsForUsername(req.params.username);
    res.json({ stats });
  } catch (err) {
    res.status(404).json({ message: "Could not fetch stats for that user", error: err.message });
  }
});

// Force-refresh cached stats (bypasses the 30 min cache)
router.post("/refresh/:username", async (req, res) => {
  try {
    const stats = await getStatsForUsername(req.params.username, true);
    res.json({ stats });
  } catch (err) {
    res.status(400).json({ message: "Refresh failed", error: err.message });
  }
});

// Weak topic analysis derived from a user's tag stats
router.get("/analysis/:username", async (req, res) => {
  try {
    const stats = await getStatsForUsername(req.params.username);
    const analysis = computeWeakTopics(stats.tagStats);
    res.json({ analysis });
  } catch (err) {
    res.status(400).json({ message: "Analysis failed", error: err.message });
  }
});

// Today's LeetCode daily challenge (global, same for everyone)
router.get("/daily", async (req, res) => {
  try {
    const daily = await fetchDailyChallenge();
    res.json({ daily });
  } catch (err) {
    res.status(500).json({ message: "Could not fetch daily challenge", error: err.message });
  }
});

export default router;
