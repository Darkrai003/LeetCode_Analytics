# LeetCode Analytics Platform

A dashboard that connects to your public LeetCode profile and turns your raw stats into something actually useful: rating trends, a submission heatmap, topic-wise breakdowns, a weak-topic prediction, an AI-generated study plan, an AI coach you can chat with, friend comparisons, and auto-generated resume bullets.

## Stack

- **Frontend:** React 18 + Vite, Chart.js, React Router, Axios
- **Backend:** Node.js + Express, MongoDB + Mongoose, JWT auth, bcrypt
- **Data source:** LeetCode's public GraphQL API (the same one leetcode.com's own profile pages use)
- **AI:** Google Gemini API (`gemini-2.5-flash`)

## Features

**Core**
- Login / signup (JWT + bcrypt)
- Connect your LeetCode username (validated against LeetCode on connect)
- Contest rating graph (Chart.js line chart over your rated contest history)
- Submission heatmap (GitHub-style, built from your submission calendar)
- Topic-wise analysis (bar chart of problems solved per tag)
- Weak topic prediction (rule-based — see note below)
- AI study plan (Gemini-generated 2-week plan targeting your weak topics)
- Daily challenge card (today's LeetCode daily, pulled live)
- Progress dashboard (solved counts by difficulty, rank, rating)

**Extra**
- Compare with friends (add by username, side-by-side stat comparison)
- Resume generator (turns your real stats into honest resume bullet points via Gemini)
- AI coach (chat interface, answers reference your actual stats)

## Important honesty notes (read before you demo this)

1. **LeetCode has no official public API.** This uses the same GraphQL endpoint (`leetcode.com/graphql`) that LeetCode's own website calls from your browser when you view a public profile — it's public data, no authentication bypass involved, but it's also unofficial and undocumented. LeetCode could change field names in that schema at some point; if a dashboard section comes back empty, check the query in `backend/services/leetcodeService.js` against what a real profile page sends (browser devtools → Network tab → look for the `graphql` request).
2. **"Weak Topic Prediction" is a rule-based heuristic, not a trained ML model.** It ranks topics by how few problems you've solved in them relative to your strongest topics. This is genuinely useful and worth mentioning in interviews — just don't call it "machine learning" if asked directly, call it what it is: an explainable scoring heuristic. A great follow-up talking point: "a real next step would be incorporating accuracy/attempt data or training a model on solve-time patterns."
3. **Only stats for public LeetCode profiles work.** If a profile is private, the GraphQL query will return null fields.

## Running it locally

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Fill in `.env`:
- `MONGO_URI` — MongoDB Atlas connection string (see SyncBoard's README if you already set one up — you can reuse the same cluster with a different database name)
- `JWT_SECRET` — any long random string
- `GEMINI_API_KEY` — get one free at [aistudio.google.com](https://aistudio.google.com) → "Get API key"

```bash
npm run dev
```

Runs on `http://localhost:5001`.

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Runs on `http://localhost:5174`. Register an account, then connect a real public LeetCode username (try your own, or a well-known one like `neal_wu` to see richer data while testing).

## Deploying

Same pattern as SyncBoard:
1. MongoDB Atlas (free tier) for the database
2. Render (free tier) for the backend — set all four env vars there, including `GEMINI_API_KEY`
3. Vercel for the frontend — set `VITE_API_URL` to your Render backend URL + `/api`
4. Update `CLIENT_URL` on Render to your Vercel URL for CORS

## Why this is a strong resume project

- **Third-party API integration** with an undocumented schema — shows you can work with real-world messy APIs, not just clean documented ones
- **AI integration done thoughtfully** — the AI features are grounded in the user's actual data (passed into the prompt), not generic chatbot wrapper text
- **A genuine algorithm you designed** — the weak-topic heuristic is small but it's yours, and you can explain every line of it
- **Full-stack breadth** — auth, external API, database caching layer, charts, AI, and a friend/social feature

## Resume bullet points

```
LeetCode Analytics Platform — Full-Stack Data Dashboard
• Built a full-stack analytics dashboard integrating LeetCode's public 
  GraphQL API to visualize contest rating trends, submission heatmaps, 
  and topic-wise problem-solving patterns
• Designed a rule-based weak-topic scoring algorithm to flag under-practiced 
  topics, feeding into an AI-generated personalized study plan (Gemini API)
• Implemented JWT authentication, a MongoDB caching layer to minimize 
  external API calls, and a friend-comparison feature
• Tech: React, Chart.js, Node.js, Express, MongoDB, Gemini API
```

## Stretch ideas for later

- Streak tracking and reminders
- Export the resume bullets as a downloadable PDF (there's a whole `pdf` toolkit you already have — ask me to wire it in)
- Replace the in-memory 30-min cache with a scheduled background refresh job
- Add accuracy-per-tag (not just solve count) to make the weak-topic heuristic sharper
