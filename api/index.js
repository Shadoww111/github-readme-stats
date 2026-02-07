require("dotenv").config();
const { fetchStats } = require("../src/fetchers/stats-fetcher");
const { renderStatsCard } = require("../src/cards/stats-card");
const { clampValue, parseBoolean, parseArray } = require("../src/common/utils");

/**
 * Vercel serverless function handler for the GitHub Stats Card API.
 *
 * Renders an SVG stats card for a given GitHub user based on query parameters.
 *
 * Query Parameters:
 *   username       - (required) GitHub username
 *   hide           - Comma-separated list of stats to hide (stars,commits,prs,issues,contribs)
 *   show_icons     - Show icons next to stat labels (true/false)
 *   hide_title     - Hide the card title (true/false)
 *   hide_border    - Hide the card border (true/false)
 *   hide_rank      - Hide the rank circle (true/false)
 *   include_all_commits - Include all-time commits, not just current year (true/false)
 *   line_height    - Line height between stat rows (default: 25)
 *   title_color    - Custom title color (hex without #)
 *   icon_color     - Custom icon color (hex without #)
 *   text_color     - Custom text color (hex without #)
 *   bg_color       - Custom background color (hex without #)
 *   border_color   - Custom border color (hex without #)
 *   theme          - Theme name (e.g., "dark", "radical", "tokyonight")
 *   border_radius  - Border radius in pixels
 *   locale         - Locale for number formatting
 *   disable_animations - Disable animations (true/false)
 *   rank_icon      - Rank icon style
 *   custom_title   - Custom card title
 *   cache_seconds  - Cache duration in seconds (min: 1800, max: 86400, default: 14400)
 */
module.exports = async (req, res) => {
  const {
    username,
    hide,
    show_icons,
    hide_title,
    hide_border,
    hide_rank,
    include_all_commits,
    line_height,
    title_color,
    icon_color,
    text_color,
    bg_color,
    border_color,
    theme,
    border_radius,
    locale,
    disable_animations,
    rank_icon,
    custom_title,
    cache_seconds,
  } = req.query;

  try {
    if (!username) {
      return res
        .status(400)
        .send("Missing required query parameter: username");
    }

    const stats = await fetchStats(username);

    const cacheSeconds = clampValue(
      parseInt(cache_seconds, 10) || 14400,
      1800,
      86400,
    );

    res.setHeader("Content-Type", "image/svg+xml");
    res.setHeader(
      "Cache-Control",
      `public, max-age=${cacheSeconds}, s-maxage=${cacheSeconds}, stale-while-revalidate=${cacheSeconds}`,
    );

    return res.send(
      renderStatsCard(stats, {
        hide: parseArray(hide),
        show_icons,
        hide_title,
        hide_border,
        hide_rank,
        include_all_commits: parseBoolean(include_all_commits),
        line_height,
        title_color,
        icon_color,
        text_color,
        bg_color,
        border_color,
        theme,
        border_radius,
        locale,
        disable_animations,
        rank_icon,
        custom_title,
        cache_seconds: cacheSeconds,
      }),
    );
  } catch (err) {
    console.error("Error rendering stats card:", err.message);

    res.setHeader("Content-Type", "image/svg+xml");
    res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");

    const errorMessage =
      err.message || "Something went wrong. Please try again later.";

    // Return a minimal error SVG card
    return res.send(`
      <svg
        width="495"
        height="120"
        viewBox="0 0 495 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect
          x="0.5"
          y="0.5"
          rx="4.5"
          height="99%"
          stroke="#e4e2e2"
          width="494"
          fill="#fffefe"
          stroke-opacity="1"
        />
        <g transform="translate(25, 35)">
          <text
            x="0" y="0"
            style="font: 600 16px 'Segoe UI', Ubuntu, Sans-Serif; fill: #e74c3c;"
          >
            Error fetching stats
          </text>
        </g>
        <g transform="translate(25, 65)">
          <text
            x="0" y="0"
            style="font: 400 14px 'Segoe UI', Ubuntu, Sans-Serif; fill: #434d58;"
          >
            ${errorMessage.length > 70 ? errorMessage.substring(0, 70) + "..." : errorMessage}
          </text>
        </g>
        <g transform="translate(25, 90)">
          <text
            x="0" y="0"
            style="font: 400 12px 'Segoe UI', Ubuntu, Sans-Serif; fill: #9f9f9f;"
          >
            Make sure the username is correct and the PAT_1 token is set.
          </text>
        </g>
      </svg>
    `);
  }
};
