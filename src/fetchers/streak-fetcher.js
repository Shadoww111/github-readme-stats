const { retryer, request } = require("../common/retryer");

/**
 * GraphQL query to fetch user contribution calendar from GitHub API.
 * Returns the full contribution calendar with daily contribution counts.
 */
const GRAPHQL_STREAK_QUERY = `
  query($login: String!) {
    user(login: $login) {
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              contributionCount
              date
            }
          }
        }
      }
    }
  }
`;

/**
 * Format a Date object to "Mon DD, YYYY" format.
 *
 * @param {Date} date
 * @returns {string} Formatted date string
 */
function formatDate(date) {
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  return `${months[date.getUTCMonth()]} ${date.getUTCDate()}, ${date.getUTCFullYear()}`;
}

/**
 * Calculate streak statistics from contribution calendar data.
 *
 * Computes:
 * - totalContributions: total contributions across the entire calendar
 * - currentStreak: consecutive days with contributions ending today or yesterday
 * - longestStreak: the longest consecutive run of contribution days
 * - Start and end dates for both current and longest streaks
 *
 * @param {Array} weeks - Array of week objects from the contribution calendar
 * @returns {object} Streak statistics
 */
function calculateStreakStats(weeks) {
  // Flatten all contribution days into a sorted array
  const days = [];
  for (const week of weeks) {
    for (const day of week.contributionDays) {
      days.push({
        date: day.date,
        count: day.contributionCount,
      });
    }
  }

  // Sort by date ascending
  days.sort((a, b) => a.date.localeCompare(b.date));

  if (days.length === 0) {
    return {
      totalContributions: 0,
      currentStreak: 0,
      longestStreak: 0,
      currentStreakStart: null,
      currentStreakEnd: null,
      longestStreakStart: null,
      longestStreakEnd: null,
    };
  }

  // Total contributions
  const totalContributions = days.reduce((sum, day) => sum + day.count, 0);

  // Date range of the calendar
  const firstDate = days[0].date;
  const lastDate = days[days.length - 1].date;

  // Calculate longest streak
  let longestStreak = 0;
  let longestStreakStart = null;
  let longestStreakEnd = null;
  let tempStreak = 0;
  let tempStart = null;

  for (const day of days) {
    if (day.count > 0) {
      if (tempStreak === 0) {
        tempStart = day.date;
      }
      tempStreak++;
      if (tempStreak > longestStreak) {
        longestStreak = tempStreak;
        longestStreakStart = tempStart;
        longestStreakEnd = day.date;
      }
    } else {
      tempStreak = 0;
      tempStart = null;
    }
  }

  // Calculate current streak
  // Walk backwards from the most recent day
  let currentStreak = 0;
  let currentStreakStart = null;
  let currentStreakEnd = null;

  // Determine the starting index for current streak calculation.
  // If today (the last entry) has 0 contributions, we allow starting
  // from yesterday since today may not be over yet.
  let startIdx = days.length - 1;
  if (days[startIdx].count === 0 && days.length >= 2) {
    startIdx = days.length - 2;
    // If yesterday also has 0, then the current streak is 0
    if (days[startIdx].count === 0) {
      startIdx = -1;
    }
  }

  if (startIdx >= 0) {
    for (let i = startIdx; i >= 0; i--) {
      if (days[i].count > 0) {
        currentStreak++;
        currentStreakStart = days[i].date;
        if (currentStreakEnd === null) {
          currentStreakEnd = days[i].date;
        }
      } else {
        break;
      }
    }
  }

  return {
    totalContributions,
    currentStreak,
    longestStreak,
    currentStreakStart: currentStreakStart
      ? formatDate(new Date(currentStreakStart + "T00:00:00Z"))
      : formatDate(new Date(firstDate + "T00:00:00Z")),
    currentStreakEnd: currentStreakEnd
      ? formatDate(new Date(currentStreakEnd + "T00:00:00Z"))
      : formatDate(new Date(lastDate + "T00:00:00Z")),
    longestStreakStart: longestStreakStart
      ? formatDate(new Date(longestStreakStart + "T00:00:00Z"))
      : formatDate(new Date(firstDate + "T00:00:00Z")),
    longestStreakEnd: longestStreakEnd
      ? formatDate(new Date(longestStreakEnd + "T00:00:00Z"))
      : formatDate(new Date(lastDate + "T00:00:00Z")),
    calendarStart: formatDate(new Date(firstDate + "T00:00:00Z")),
    calendarEnd: formatDate(new Date(lastDate + "T00:00:00Z")),
  };
}

/**
 * Fetch GitHub contribution streak data for a user.
 *
 * Makes a GraphQL request to GitHub's API to retrieve the user's contribution
 * calendar, then calculates streak statistics including the current streak,
 * longest streak, and total contributions.
 *
 * @param {string} username - GitHub username to fetch streak data for
 * @returns {Promise<object>} Streak data with totalContributions, currentStreak,
 *   longestStreak, and associated start/end dates
 * @throws {Error} If the username is missing, token is not set, or user not found
 */
async function fetchStreak(username) {
  if (!username) {
    throw new Error("Username is required");
  }

  const token = process.env.PAT_1;
  if (!token) {
    throw new Error(
      "GitHub PAT is required. Set the PAT_1 environment variable.",
    );
  }

  const response = await retryer(
    (variables) => request(GRAPHQL_STREAK_QUERY, variables, token),
    { login: username },
  );

  const data = response.data.data;

  if (!data || !data.user) {
    throw new Error(
      `Could not resolve to a User with the login of '${username}'`,
    );
  }

  const calendar =
    data.user.contributionsCollection.contributionCalendar;

  const stats = calculateStreakStats(calendar.weeks);

  return stats;
}

module.exports = { fetchStreak };
