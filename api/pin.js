require("dotenv").config();
const fetchRepo = require("../src/fetchers/repo-fetcher");
const renderRepoCard = require("../src/cards/repo-card");
const { parseBoolean, clampValue } = require("../src/common/utils");

module.exports = async (req, res) => {
  const {
    username,
    repo,
    title_color,
    icon_color,
    text_color,
    bg_color,
    border_color,
    theme,
    border_radius,
    hide_border,
    show_owner,
    description_lines_count,
    cache_seconds,
  } = req.query;

  try {
    if (!username || !repo) {
      return res
        .status(400)
        .send("Missing required query parameters: username and repo");
    }

    const repoData = await fetchRepo(username, repo);

    const cacheSeconds = clampValue(
      parseInt(cache_seconds) || 1800,
      1800,
      86400,
    );

    res.setHeader("Content-Type", "image/svg+xml");
    res.setHeader("Cache-Control", `public, max-age=${cacheSeconds}`);

    return res.send(
      renderRepoCard(repoData, {
        title_color,
        icon_color,
        text_color,
        bg_color,
        border_color,
        theme,
        border_radius,
        hide_border: parseBoolean(hide_border),
        show_owner: parseBoolean(show_owner),
        description_lines_count,
      }),
    );
  } catch (err) {
    res.setHeader("Content-Type", "image/svg+xml");
    res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");

    return res.send(`
      <svg width="495" height="120" viewBox="0 0 495 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <style>
          .text { font: 600 16px 'Segoe UI', Ubuntu, Sans-Serif; fill: #d32f2f; }
          .small { font: 400 12px 'Segoe UI', Ubuntu, Sans-Serif; fill: #252525; }
        </style>
        <rect x="0.5" y="0.5" rx="4.5" height="99%" stroke="#e4e2e2" width="494" fill="#fffefe" stroke-opacity="1"/>
        <text x="25" y="45" class="text">Something went wrong!</text>
        <text x="25" y="70" class="small">${encodeError(err.message)}</text>
      </svg>
    `);
  }
};

/**
 * Encode error message for safe SVG embedding
 */
function encodeError(message) {
  if (!message) return "An unexpected error occurred";
  return String(message)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
