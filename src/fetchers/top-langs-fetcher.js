require("dotenv/config");
const { retryer, request } = require("../common/retryer");

/**
 * Default GitHub language colors.
 * Used as fallback when the API does not return a color for a language.
 */
const LANGUAGE_COLORS = {
  JavaScript: "#f1e05a",
  Python: "#3572A5",
  TypeScript: "#2b7489",
  Java: "#b07219",
  "C++": "#f34b7d",
  C: "#555555",
  "C#": "#178600",
  Go: "#00ADD8",
  Rust: "#dea584",
  Ruby: "#701516",
  PHP: "#4F5D95",
  HTML: "#e34c26",
  CSS: "#563d7c",
  Shell: "#89e051",
  Swift: "#ffac45",
  Kotlin: "#A97BFF",
  Dart: "#00B4AB",
  Lua: "#000080",
  R: "#198CE7",
  Scala: "#c22d40",
  Vue: "#41b883",
  SCSS: "#c6538c",
  Haskell: "#5e5086",
  Perl: "#0298c3",
  Elixir: "#6e4a7e",
  Clojure: "#db5855",
  Erlang: "#B83998",
  Jupyter: "#DA5B0B",
  "Jupyter Notebook": "#DA5B0B",
  Objective: "#438eff",
  "Objective-C": "#438eff",
  CoffeeScript: "#244776",
  TeX: "#3D6117",
  Vim: "#199f4b",
  "Vim Script": "#199f4b",
  Emacs: "#c065db",
  "Emacs Lisp": "#c065db",
  PowerShell: "#012456",
  Groovy: "#e69f56",
  Julia: "#a270ba",
  Makefile: "#427819",
  Dockerfile: "#384d54",
  MATLAB: "#e16737",
  Assembly: "#6E4C13",
  Zig: "#ec915c",
  Nix: "#7e7eff",
  OCaml: "#3be133",
  "F#": "#b845fc",
  Fortran: "#4d41b1",
  Svelte: "#ff3e00",
};

/**
 * GraphQL query to fetch a user's repositories with language data.
 */
const QUERY = `
  query userLangs($login: String!) {
    user(login: $login) {
      repositories(
        ownerAffiliations: OWNER
        isFork: false
        first: 100
        orderBy: { field: STARGAZERS, direction: DESC }
      ) {
        nodes {
          name
          languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
            edges {
              size
              node {
                color
                name
              }
            }
          }
        }
      }
    }
  }
`;

/**
 * Fetch a user's top programming languages from GitHub.
 *
 * @param {string} username       - GitHub username
 * @param {string[]} exclude_repo - Repository names to exclude
 * @param {number} size_weight    - Weight multiplier for byte-size ranking (default 1)
 * @param {number} count_weight   - Weight multiplier for repo-count ranking (default 0)
 * @returns {Promise<Array<{name: string, color: string, size: number, count: number, percentage: number}>>}
 */
async function fetchTopLanguages(
  username,
  exclude_repo = [],
  size_weight = 1,
  count_weight = 0,
) {
  const token = process.env.PAT_1;
  if (!token) {
    throw new Error(
      "GitHub personal access token is missing. Set PAT_1 in your environment.",
    );
  }

  const response = await retryer(
    (variables) => request(QUERY, variables, token),
    { login: username },
  );

  if (
    !response ||
    !response.data ||
    !response.data.data ||
    !response.data.data.user
  ) {
    throw new Error("Could not resolve to a GitHub User with that username.");
  }

  const { nodes: repos } = response.data.data.user.repositories;

  // Normalise the exclude list to lowercase for case-insensitive comparison.
  const excludeSet = new Set(
    exclude_repo.map((name) => name.toLowerCase()),
  );

  // Aggregate language bytes and repo-count across all non-excluded repos.
  const langMap = {};

  for (const repo of repos) {
    if (excludeSet.has(repo.name.toLowerCase())) continue;

    for (const { size, node } of repo.languages.edges) {
      const { name, color } = node;
      if (!langMap[name]) {
        langMap[name] = {
          name,
          color: color || LANGUAGE_COLORS[name] || "#858585",
          size: 0,
          count: 0,
        };
      }
      langMap[name].size += size;
      langMap[name].count += 1;
    }
  }

  // Compute a weighted score for sorting.
  const langs = Object.values(langMap);

  // Determine max values so that weights are proportional.
  const maxSize = Math.max(...langs.map((l) => l.size), 1);
  const maxCount = Math.max(...langs.map((l) => l.count), 1);

  langs.forEach((lang) => {
    lang.score =
      (lang.size / maxSize) * size_weight +
      (lang.count / maxCount) * count_weight;
  });

  // Sort descending by score.
  langs.sort((a, b) => b.score - a.score);

  // Compute total bytes for percentage calculation.
  const totalSize = langs.reduce((sum, l) => sum + l.size, 0) || 1;

  langs.forEach((lang) => {
    lang.percentage = parseFloat(((lang.size / totalSize) * 100).toFixed(2));
  });

  return langs;
}

module.exports = { fetchTopLanguages };
