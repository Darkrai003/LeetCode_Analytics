import axios from "axios";
import StatsCache from "../models/StatsCache.js";

// LeetCode's public GraphQL endpoint. These queries mirror the shape used by
// LeetCode's own profile pages, and are the same fields widely relied on by
// open-source LeetCode stats trackers. LeetCode does not officially document
// or guarantee this schema, so if a field ever comes back empty, check
// https://leetcode.com/graphql (via browser devtools network tab on a profile
// page) to see if a field name changed, and adjust the query string below.
const LEETCODE_GQL = "https://leetcode.com/graphql";
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes

const gqlRequest = async (query, variables) => {
  const res = await axios.post(
    LEETCODE_GQL,
    { query, variables },
    {
      headers: {
        "Content-Type": "application/json",
        Referer: "https://leetcode.com",
      },
      timeout: 10000,
    }
  );
  if (res.data.errors) {
    throw new Error(res.data.errors.map((e) => e.message).join("; "));
  }
  return res.data.data;
};

const PROFILE_QUERY = `
  query getUserProfile($username: String!) {
    matchedUser(username: $username) {
      username
      profile {
        ranking
        reputation
        realName
        userAvatar
      }
      submitStats {
        acSubmissionNum { difficulty count }
        totalSubmissionNum { difficulty count }
      }
      submissionCalendar
      tagProblemCounts {
        advanced { tagName tagSlug problemsSolved }
        intermediate { tagName tagSlug problemsSolved }
        fundamental { tagName tagSlug problemsSolved }
      }
    }
    userContestRanking(username: $username) {
      attendedContestsCount
      rating
      globalRanking
      totalParticipants
      topPercentage
    }
    userContestRankingHistory(username: $username) {
      attended
      rating
      ranking
      problemsSolved
      totalProblems
      contest { title startTime }
    }
    recentAcSubmissionList(username: $username, limit: 15) {
      id
      title
      titleSlug
      timestamp
    }
  }
`;

const DAILY_QUERY = `
  query questionOfToday {
    activeDailyCodingChallengeQuestion {
      date
      link
      question {
        questionId
        title
        titleSlug
        difficulty
        acRate
      }
    }
  }
`;

export const fetchDailyChallenge = async () => {
  const data = await gqlRequest(DAILY_QUERY, {});
  return data.activeDailyCodingChallengeQuestion;
};

const shapeStats = (username, raw) => {
  const matched = raw.matchedUser;
  if (!matched) return null;

  const solvedByDifficulty = {};
  for (const entry of matched.submitStats?.acSubmissionNum || []) {
    solvedByDifficulty[entry.difficulty] = entry.count;
  }

  const tagBuckets = matched.tagProblemCounts || {};
  const tagStats = [
    ...(tagBuckets.fundamental || []),
    ...(tagBuckets.intermediate || []),
    ...(tagBuckets.advanced || []),
  ].map((t) => ({
    tagName: t.tagName,
    tagSlug: t.tagSlug,
    problemsSolved: t.problemsSolved,
  }));

  return {
    leetcodeUsername: username,
    profile: {
      ranking: matched.profile?.ranking ?? null,
      realName: matched.profile?.realName ?? null,
      contestRating: raw.userContestRanking?.rating ?? null,
      contestGlobalRanking: raw.userContestRanking?.globalRanking ?? null,
      contestTopPercentage: raw.userContestRanking?.topPercentage ?? null,
      attendedContests: raw.userContestRanking?.attendedContestsCount ?? 0,
    },
    solvedByDifficulty,
    submissionCalendar: JSON.parse(matched.submissionCalendar || "{}"),
    tagStats,
    contestHistory: (raw.userContestRankingHistory || [])
      .filter((c) => c.attended)
      .map((c) => ({
        title: c.contest.title,
        date: c.contest.startTime,
        rating: Math.round(c.rating),
        ranking: c.ranking,
        problemsSolved: c.problemsSolved,
        totalProblems: c.totalProblems,
      })),
    recentSubmissions: raw.recentAcSubmissionList || [],
  };
};

export const getStatsForUsername = async (username, forceRefresh = false) => {
  const existing = await StatsCache.findOne({ leetcodeUsername: username });
  const isFresh = existing && Date.now() - new Date(existing.fetchedAt).getTime() < CACHE_TTL_MS;

  if (existing && isFresh && !forceRefresh) {
    return existing;
  }

  const raw = await gqlRequest(PROFILE_QUERY, { username });
  const shaped = shapeStats(username, raw);
  if (!shaped) {
    if (existing) return existing; // fall back to stale cache rather than fail
    throw new Error("LeetCode user not found");
  }

  const updated = await StatsCache.findOneAndUpdate(
    { leetcodeUsername: username },
    { ...shaped, fetchedAt: new Date() },
    { upsert: true, new: true }
  );
  return updated;
};
