const axios = require("axios");
const { retryer, request } = require("../common/retryer");

/**
 * GraphQL query to fetch user stats from GitHub API.
 * Retrieves stars (via repositories), PRs, issues, and contribution data.
 */
const GRAPHQL_STATS_QUERY = `
  query userInfo($login: String!, $after: String) {
    user(login: $login) {
      name
      login
      repositories(
        first: 100
        ownerAffiliations: OWNER
        orderBy: { direction: DESC, field: STARGAZERS }
        after: $after
      ) {
        totalCount
        nodes {
          stargazers {
            totalCount
          }
        }
        pageInfo {
          hasNextPage
          endCursor
        }
      }
      pullRequests(first: 1) {
        totalCount
      }
      issues(first: 1) {
        totalCount
      }
      contributionsCollection {
        totalCommitContributions
        restrictedContributionsCount
        contributionCalendar {
          totalContributions
        }
      }
    }
  }
`;

/**
 * Calculate a rank based on user stats using an exponential CDF.
 *
 * The score is computed as a weighted percentile across multiple metrics,
 * compared against known median values for active GitHub users. The result
 * is mapped to a letter grade from S+ (highest) to C (lowest).
 *
 * @param {object} params
 * @param {number} params.totalStars
 * @param {number} params.totalCommits
 * @param {number} params.totalPRs
 * @param {number} params.totalIssues
 * @param {number} params.totalContributions
 * @returns {{ level: string, score: number }}
 */
function calculateRank({
  totalStars,
  totalCommits,
  totalPRs,
  totalIssues,
  totalContributions,
}) {
  // Exponential CDF: probability that a value is <= x given rate parameter lambda.
  // Returns a percentile between 0 and 1.
  const exponentialCdf = (x, lambda) => 1 - Math.exp(-lambda * x);

  // Median values (lambda = ln(2) / median) for typical active GitHub users
  const STARS_MEDIAN = 50;
  const COMMITS_MEDIAN = 250;
  const PRS_MEDIAN = 50;
  const ISSUES_MEDIAN = 25;
  const CONTRIBS_MEDIAN = 500;

  const STARS_WEIGHT = 2;
  const COMMITS_WEIGHT = 3;
  const PRS_WEIGHT = 3;
  const ISSUES_WEIGHT = 1;
  const CONTRIBS_WEIGHT = 1;

  const totalWeight =
    STARS_WEIGHT + COMMITS_WEIGHT + PRS_WEIGHT + ISSUES_WEIGHT + CONTRIBS_WEIGHT;

  const ln2 = Math.log(2);

  const starsPercentile = exponentialCdf(totalStars, ln2 / STARS_MEDIAN);
  const commitsPercentile = exponentialCdf(totalCommits, ln2 / COMMITS_MEDIAN);
  const prsPercentile = exponentialCdf(totalPRs, ln2 / PRS_MEDIAN);
  const issuesPercentile = exponentialCdf(totalIssues, ln2 / ISSUES_MEDIAN);
  const contribsPercentile = exponentialCdf(
    totalContributions,
    ln2 / CONTRIBS_MEDIAN,
  );

  const score =
    (STARS_WEIGHT * starsPercentile +
      COMMITS_WEIGHT * commitsPercentile +
      PRS_WEIGHT * prsPercentile +
      ISSUES_WEIGHT * issuesPercentile +
      CONTRIBS_WEIGHT * contribsPercentile) /
    totalWeight;

  // Map score (0..1) to rank levels.
  // Higher score = better rank.
  const RANK_LEVELS = [
    { threshold: 0.99, level: "S+" },
    { threshold: 0.95, level: "S" },
    { threshold: 0.9, level: "A++" },
    { threshold: 0.8, level: "A+" },
    { threshold: 0.7, level: "A" },
    { threshold: 0.5, level: "B+" },
    { threshold: 0.3, level: "B" },
  ];

  let level = "C";
  for (const rank of RANK_LEVELS) {
    if (score >= rank.threshold) {
      level = rank.level;
      break;
    }
  }

  return { level, score: Math.round(score * 100) };
}

/**
 * Fetch all stars across user repositories, paginating through all pages.
 *
 * @param {string} username - GitHub username
 * @param {object} initialData - Initial GraphQL response data for the user
 * @param {string} token - GitHub PAT
 * @returns {Promise<number>} Total star count
 */
async function fetchTotalStars(username, initialData, token) {
  let totalStars = 0;
  let hasNextPage = true;
  let endCursor = null;
  let repoNodes = initialData.repositories.nodes;

  // Count stars from initial response
  totalStars += repoNodes.reduce(
    (sum, repo) => sum + repo.stargazers.totalCount,
    0,
  );
  hasNextPage = initialData.repositories.pageInfo.hasNextPage;
  endCursor = initialData.repositories.pageInfo.endCursor;

  // Paginate to fetch remaining repos
  while (hasNextPage) {
    const response = await retryer(
      (variables) => request(GRAPHQL_STATS_QUERY, variables, token),
      { login: username, after: endCursor },
    );

    const userData = response.data.data.user;
    const repos = userData.repositories;

    totalStars += repos.nodes.reduce(
      (sum, repo) => sum + repo.stargazers.totalCount,
      0,
    );

    hasNextPage = repos.pageInfo.hasNextPage;
    endCursor = repos.pageInfo.endCursor;
  }

  return totalStars;
}

/**
 * Fetch total commits via GitHub REST API (search endpoint).
 * This captures commits across all repositories, including those not owned
 * by the user, providing a more accurate total than the GraphQL API alone.
 *
 * @param {string} username - GitHub username
 * @param {string} token - GitHub PAT
 * @returns {Promise<number>} Total commit count from search API
 */
async function fetchTotalCommitsREST(username, token) {
  try {
    const response = await axios({
      method: "get",
      url: `https://api.github.com/search/commits?q=author:${username}`,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/vnd.github.cloak-preview",
        Authorization: `bearer ${token}`,
      },
    });
    return response.data.total_count || 0;
  } catch (err) {
    console.log("Failed to fetch total commits via REST API:", err.message);
    return 0;
  }
}

/**
 * Fetch GitHub user stats including stars, commits, PRs, issues,
 * and contributions. Combines data from both GraphQL and REST APIs.
 *
 * @param {string} username - GitHub username to fetch stats for
 * @returns {Promise<object>} Stats object with name, totalStars, totalCommits,
 *   totalPRs, totalIssues, totalContributions, and rank
 * @throws {Error} If the user is not found or API requests fail
 */
async function fetchStats(username) {
  if (!username) {
    throw new Error("Username is required");
  }

  const token = process.env.PAT_1;
  if (!token) {
    throw new Error(
      "GitHub PAT is required. Set the PAT_1 environment variable.",
    );
  }

  // Fetch initial data via GraphQL
  const response = await retryer(
    (variables) => request(GRAPHQL_STATS_QUERY, variables, token),
    { login: username },
  );

  const data = response.data.data;

  if (!data || !data.user) {
    throw new Error(`Could not resolve to a User with the login of '${username}'`);
  }

  const user = data.user;

  // Fetch total stars across all repos (with pagination)
  const totalStars = await fetchTotalStars(username, user, token);

  // Fetch total commits via REST for a comprehensive count
  const totalCommitsREST = await fetchTotalCommitsREST(username, token);

  // Use the higher value between GraphQL and REST commit counts
  const graphqlCommits =
    user.contributionsCollection.totalCommitContributions +
    user.contributionsCollection.restrictedContributionsCount;

  const totalCommits = Math.max(totalCommitsREST, graphqlCommits);
  const totalPRs = user.pullRequests.totalCount;
  const totalIssues = user.issues.totalCount;
  const totalContributions =
    user.contributionsCollection.contributionCalendar.totalContributions;

  const rank = calculateRank({
    totalStars,
    totalCommits,
    totalPRs,
    totalIssues,
    totalContributions,
  });

  return {
    name: user.name || user.login,
    totalStars,
    totalCommits,
    totalPRs,
    totalIssues,
    totalContributions,
    rank,
  };
}

module.exports = { fetchStats, calculateRank };
