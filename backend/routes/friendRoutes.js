import express from "express";
import User from "../models/User.js";
import { protect } from "../middleware/auth.js";
import { getStatsForUsername } from "../services/leetcodeService.js";

const router = express.Router();
router.use(protect);

router.post("/add", async (req, res) => {
  try {
    const { username } = req.body;
    if (!username) return res.status(400).json({ message: "username is required" });

    const friend = await User.findOne({ username });
    if (!friend) return res.status(404).json({ message: "No user with that username" });
    if (friend._id.toString() === req.userId) {
      return res.status(400).json({ message: "You can't add yourself" });
    }

    const me = await User.findById(req.userId);
    if (me.friends.some((f) => f.toString() === friend._id.toString())) {
      return res.status(409).json({ message: "Already friends" });
    }

    me.friends.push(friend._id);
    await me.save();
    res.json({ message: "Friend added" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

router.get("/", async (req, res) => {
  const me = await User.findById(req.userId).populate("friends", "username leetcodeUsername");
  res.json({ friends: me.friends });
});

router.get("/compare/:username", async (req, res) => {
  try {
    const me = await User.findById(req.userId);
    if (!me.leetcodeUsername) {
      return res.status(400).json({ message: "Connect your own LeetCode account first" });
    }
    const [myStats, theirStats] = await Promise.all([
      getStatsForUsername(me.leetcodeUsername),
      getStatsForUsername(req.params.username),
    ]);
    res.json({ me: myStats, them: theirStats });
  } catch (err) {
    res.status(400).json({ message: "Comparison failed", error: err.message });
  }
});

export default router;
