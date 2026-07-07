import express from "express";
import User from "../models/User.js";
import { protect } from "../middleware/auth.js";
import { getStatsForUsername } from "../services/leetcodeService.js";
import { computeWeakTopics } from "../utils/weakTopics.js";
import { generateStudyPlan, askCoach, generateResumeBullets } from "../services/geminiService.js";

const router = express.Router();
router.use(protect);

const resolveUsername = async (req, bodyUsername) => {
  if (bodyUsername) return bodyUsername;
  const user = await User.findById(req.userId);
  if (!user?.leetcodeUsername) {
    throw new Error("No LeetCode account connected. Connect one first.");
  }
  return user.leetcodeUsername;
};

router.post("/study-plan", async (req, res) => {
  try {
    const username = await resolveUsername(req, req.body.username);
    const stats = await getStatsForUsername(username);
    const weakTopics = computeWeakTopics(stats.tagStats);
    const plan = await generateStudyPlan(stats, weakTopics);
    res.json({ plan });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.post("/coach", async (req, res) => {
  try {
    const { question } = req.body;
    if (!question) return res.status(400).json({ message: "question is required" });
    const username = await resolveUsername(req, req.body.username);
    const stats = await getStatsForUsername(username);
    const weakTopics = computeWeakTopics(stats.tagStats);
    const answer = await askCoach(stats, weakTopics, question);
    res.json({ answer });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.post("/resume", async (req, res) => {
  try {
    const username = await resolveUsername(req, req.body.username);
    const stats = await getStatsForUsername(username);
    const bullets = await generateResumeBullets(stats);
    res.json({ bullets });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

export default router;
