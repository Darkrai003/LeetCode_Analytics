import axios from "axios";

// As of mid-2026, gemini-2.5-flash is Google's stable, cheap, fast model —
// a good fit for this use case. If you want higher quality answers and don't
// mind more latency/cost, swap in a newer model name from
// https://ai.google.dev/gemini-api/docs/models (e.g. a "pro" variant).
const GEMINI_MODEL = "gemini-2.5-flash";
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

const callGemini = async (prompt) => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not set on the server");
  }
  const res = await axios.post(
    GEMINI_URL,
    { contents: [{ parts: [{ text: prompt }] }] },
    {
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": process.env.GEMINI_API_KEY,
      },
      timeout: 20000,
    }
  );
  const text = res.data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("Gemini returned an empty response");
  return text;
};

export const generateStudyPlan = async (stats, weakTopics) => {
  const weakList = weakTopics.weak.slice(0, 6).map((t) => t.tagName).join(", ") || "none flagged yet";
  const unexploredList = weakTopics.unexplored.slice(0, 6).map((t) => t.tagName).join(", ") || "none";
  const diff = stats.solvedByDifficulty || {};

  const prompt = `You are a competitive programming coach. A student has solved
${diff.Easy || 0} Easy, ${diff.Medium || 0} Medium, and ${diff.Hard || 0} Hard LeetCode problems.
Their weakest topics (solved few problems relative to their strengths) are: ${weakList}.
Topics they haven't touched at all: ${unexploredList}.

Write a focused 2-week study plan to shore up these weak areas. Structure it as:
- A short 2-sentence overview
- Week 1: which 2-3 topics to focus on and why, with problem-count targets
- Week 2: which 2-3 topics to focus on and why, with problem-count targets
- One sentence of encouragement to close

Keep it concise, concrete, and practical. Avoid generic filler advice.`;

  return callGemini(prompt);
};

export const askCoach = async (stats, weakTopics, question) => {
  const diff = stats.solvedByDifficulty || {};
  const weakList = weakTopics.weak.slice(0, 5).map((t) => t.tagName).join(", ") || "none flagged";

  const prompt = `You are an encouraging but honest LeetCode/DSA coach chatting with a student.

Student's stats: ${diff.Easy || 0} Easy, ${diff.Medium || 0} Medium, ${diff.Hard || 0} Hard solved.
Their weak topics: ${weakList}.

Student's question: "${question}"

Answer directly and concretely in 3-5 sentences. Reference their actual stats/weak topics when relevant. Don't pad with generic motivational filler.`;

  return callGemini(prompt);
};

export const generateResumeBullets = async (stats) => {
  const diff = stats.solvedByDifficulty || {};
  const total = (diff.Easy || 0) + (diff.Medium || 0) + (diff.Hard || 0);
  const topTags = (stats.tagStats || [])
    .slice()
    .sort((a, b) => b.problemsSolved - a.problemsSolved)
    .slice(0, 5)
    .map((t) => t.tagName)
    .join(", ");

  const prompt = `A student has solved ${total} LeetCode problems total
(${diff.Easy || 0} Easy, ${diff.Medium || 0} Medium, ${diff.Hard || 0} Hard),
${stats.profile?.attendedContests || 0} contests attended with a rating of
${stats.profile?.contestRating ? Math.round(stats.profile.contestRating) : "N/A"},
and strongest topics: ${topTags || "varied topics"}.

Write 2-3 punchy, honest, resume-style bullet points describing this as a
"Competitive Programming / DSA" line on a resume. Use active voice, be specific
with numbers, no exaggeration or made-up claims, no buzzword filler. Output
just the bullet points, one per line, starting with "•".`;

  return callGemini(prompt);
};
