const axios = require("axios");

/**
 * Retry a request with exponential backoff
 * @param {Function} fetcher - async function that makes the request
 * @param {object} variables - variables to pass to the fetcher
 * @param {number} retries - max number of retries
 */
async function retryer(fetcher, variables, retries = 3) {
  if (retries === 0) {
    throw new Error("Maximum retries exceeded");
  }

  try {
    const response = await fetcher(variables);

    if (response.data.errors) {
      const isRateLimit = response.data.errors.some(
        (err) =>
          err.type === "RATE_LIMITED" ||
          (err.message && err.message.includes("rate limit")),
      );

      if (isRateLimit) {
        console.log(`Rate limited. Retries left: ${retries - 1}`);
        const wait = 1000 * (4 - retries);
        await new Promise((r) => setTimeout(r, wait));
        return retryer(fetcher, variables, retries - 1);
      }

      throw new Error(
        response.data.errors.map((e) => e.message).join(", "),
      );
    }

    return response;
  } catch (err) {
    if (err.response && err.response.status === 403) {
      console.log(`Forbidden (rate limit). Retries left: ${retries - 1}`);
      const wait = 1000 * (4 - retries);
      await new Promise((r) => setTimeout(r, wait));
      return retryer(fetcher, variables, retries - 1);
    }
    throw err;
  }
}

/**
 * Make a GraphQL request to GitHub API
 */
async function request(query, variables, token) {
  return axios({
    url: "https://api.github.com/graphql",
    method: "post",
    headers: {
      Authorization: `bearer ${token}`,
    },
    data: {
      query,
      variables,
    },
  });
}

module.exports = { retryer, request };
