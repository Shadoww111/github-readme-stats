require("dotenv/config");
const { fetchStreak } = require("../src/fetchers/streak-fetcher");
const { renderStreakCard } = require("../src/cards/streak-card");
const { parseBoolean, clampValue } = require("../src/common/utils");

/**
 * Vercel serverless function for the Streak Stats Card.
 *
 * Fetches a GitHub user's contribution streak data and returns an SVG card.
 *
 * Query parameters:
 * - username (required): GitHub username
 * - theme: Theme name (default: "default")
 * - title_color: Custom title/label color (hex without #)
 * - icon_color: Custom icon color (hex without #)
 * - text_color: Custom text color (hex without #)
 * - bg_color: Custom background color (hex without #)
 * - border_color: Custom border color (hex without #)
 * - border_radius: Border radius in pixels
 * - hide_border: Hide card border (true/false)
 * - disable_animations: Disable CSS animations (true/false)
 * - cache_seconds: Cache duration in seconds (min 14400)
 */
module.exports = async (req, res) => {
  const {
    username,
    theme,
    title_color,
    icon_color,
    text_color,
    bg_color,
    border_color,
    border_radius,
    hide_border,
    disable_animations,
    cache_seconds,
  } = req.query;

  try {
    if (!username) {
      return res.status(400).send("Missing required parameter: username");
    }

    const streak = await fetchStreak(username);

    const card = renderStreakCard(streak, {
      title_color,
      icon_color,
      text_color,
      bg_color,
      border_color,
      theme,
      border_radius: border_radius !== undefined
        ? parseInt(border_radius, 10)
        : undefined,
      hide_border: parseBoolean(hide_border),
      disable_animations: parseBoolean(disable_animations),
    });

    // Cache: default 4 hours (14400s), minimum 4 hours, maximum 24 hours
    const cacheMaxAge = clampValue(
      parseInt(cache_seconds || "14400", 10),
      14400,
      86400,
    );

    res.setHeader("Content-Type", "image/svg+xml");
    res.setHeader(
      "Cache-Control",
      `public, max-age=${cacheMaxAge}, s-maxage=${cacheMaxAge}, stale-while-revalidate=${cacheMaxAge}`,
    );
    return res.send(card);
  } catch (err) {
    res.setHeader("Content-Type", "image/svg+xml");
    // Short cache on errors so retries happen sooner
    res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");

    // Return a simple error SVG card
    return res.send(`
      <svg width="495" height="120" viewBox="0 0 495 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="0.5" y="0.5" rx="4.5" height="99%" width="494" fill="#fffefe" stroke="#e4e2e2" stroke-opacity="1"/>
        <text x="25" y="45" fill="#e4534b" font-size="14" font-family="'Segoe UI', Ubuntu, Sans-Serif" font-weight="600">
          Something went wrong:
        </text>
        <text x="25" y="75" fill="#434d58" font-size="12" font-family="'Segoe UI', Ubuntu, Sans-Serif">
          ${encodeHtml(err.message)}
        </text>
      </svg>
    `);
  }
};

/**
 * Minimal HTML entity encoding for error messages in SVG.
 * @param {string} str
 * @returns {string}
 */
function encodeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
