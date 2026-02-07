require("dotenv/config");
const { fetchTopLanguages } = require("../src/fetchers/top-langs-fetcher");
const { renderTopLanguages } = require("../src/cards/top-langs-card");
const { parseArray, parseBoolean, clampValue } = require("../src/common/utils");

/**
 * Vercel serverless function for the Top Languages card.
 *
 * Query parameters:
 *   username       (required) - GitHub username
 *   layout         - "normal" (default) or "compact"
 *   langs_count    - number of languages to show (1-10, default 5)
 *   hide           - comma-separated language names to exclude
 *   exclude_repo   - comma-separated repo names to exclude
 *   size_weight    - weight for byte-size ranking (default 1)
 *   count_weight   - weight for repo-count ranking (default 0)
 *   theme          - theme name (see src/themes.js)
 *   title_color    - hex color override
 *   icon_color     - hex color override
 *   text_color     - hex color override
 *   bg_color       - hex color override
 *   border_color   - hex color override
 *   border_radius  - card border radius
 *   hide_title     - boolean
 *   hide_border    - boolean
 *   disable_animations - boolean
 *   custom_title   - custom card title
 *   cache_seconds  - cache duration in seconds (min 1800, default 14400)
 */
module.exports = async (req, res) => {
  const {
    username,
    layout,
    langs_count,
    hide,
    exclude_repo,
    size_weight,
    count_weight,
    theme,
    title_color,
    icon_color,
    text_color,
    bg_color,
    border_color,
    border_radius,
    hide_title,
    hide_border,
    disable_animations,
    custom_title,
    cache_seconds,
  } = req.query;

  try {
    if (!username) {
      return res.status(400).send("Missing required parameter: username");
    }

    const topLangs = await fetchTopLanguages(
      username,
      parseArray(exclude_repo),
      parseFloat(size_weight) || 1,
      parseFloat(count_weight) || 0,
    );

    const cacheAge = clampValue(
      parseInt(cache_seconds) || 14400,
      1800,
      86400,
    );

    res.setHeader("Content-Type", "image/svg+xml");
    res.setHeader(
      "Cache-Control",
      `public, max-age=${cacheAge}, s-maxage=${cacheAge}, stale-while-revalidate=${cacheAge}`,
    );

    const svg = renderTopLanguages(topLangs, {
      hide: parseArray(hide),
      layout,
      langs_count: parseInt(langs_count) || 5,
      title_color,
      icon_color,
      text_color,
      bg_color,
      border_color,
      theme,
      border_radius: border_radius !== undefined ? parseFloat(border_radius) : undefined,
      hide_title: parseBoolean(hide_title),
      hide_border: parseBoolean(hide_border),
      disable_animations: parseBoolean(disable_animations),
      custom_title,
    });

    return res.send(svg);
  } catch (err) {
    res.setHeader("Content-Type", "image/svg+xml");
    res.setHeader(
      "Cache-Control",
      "no-cache, no-store, must-revalidate",
    );

    // Return a minimal error SVG so the image embed does not break.
    return res.send(`
      <svg width="495" height="120" viewBox="0 0 495 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <style>
          .text { font: 600 16px 'Segoe UI', Ubuntu, Sans-Serif; fill: #e74c3c; }
          .small { font: 400 12px 'Segoe UI', Ubuntu, Sans-Serif; fill: #666; }
        </style>
        <rect x="0.5" y="0.5" rx="4.5" height="99%" stroke="#e4e2e2" width="494" fill="#fffefe" stroke-opacity="1" />
        <text x="25" y="45" class="text">Something went wrong!</text>
        <text x="25" y="75" class="small">${encodeError(err.message)}</text>
      </svg>
    `);
  }
};

/**
 * Encode error messages for safe inclusion in SVG text elements.
 */
function encodeError(message) {
  if (!message) return "An unknown error occurred.";
  return String(message)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;")
    .substring(0, 200);
}
