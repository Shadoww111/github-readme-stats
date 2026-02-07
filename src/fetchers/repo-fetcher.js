const { retryer, request } = require("../common/retryer");

/**
 * Fetch repository data from GitHub GraphQL API
 * @param {string} username - GitHub username or organization
 * @param {string} reponame - Repository name
 * @returns {Promise<object>} Repository data
 */
async function fetchRepo(username, reponame) {
  if (!username || !reponame) {
    throw new Error(
      "Missing required parameters: username and reponame are both required",
    );
  }

  const query = `
    query repoQuery($owner: String!, $name: String!) {
      repository(owner: $owner, name: $name) {
        name
        nameWithOwner
        isPrivate
        isFork
        description
        primaryLanguage {
          name
          color
        }
        stargazerCount
        forkCount
      }
    }
  `;

  const variables = {
    owner: username,
    name: reponame,
  };

  const token = process.env.PAT_1;

  const response = await retryer(
    (vars) => request(query, vars, token),
    variables,
  );

  const repo = response.data.data.repository;

  if (!repo) {
    throw new Error(`Repository "${username}/${reponame}" not found`);
  }

  if (repo.isPrivate) {
    throw new Error(`Repository "${username}/${reponame}" is private`);
  }

  return repo;
}

module.exports = fetchRepo;
