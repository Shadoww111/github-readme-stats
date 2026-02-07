require("dotenv").config();
const { fetchWakaTime } = require("../src/fetchers/wakatime-fetcher");
const { renderWakaTimeCard } = require("../src/cards/wakatime-card");
const { clampValue } = require("../src/common/utils");

module.exports = async (req, res) => {
  const {
    username,
    layout,
    langs_count,
    hide_title,
    hide_border,
    title_color,
    icon_color,
    text_color,
    bg_color,
    border_color,
    theme,
    border_radius,
    disable_animations,
    cache_seconds,
    custom_title,
    hide_progress,
  } = req.query;

  try {
    if (!username) {
      throw new Error('Missing "username" query parameter');
    }

    const wakatimeData = await fetchWakaTime(username);

    const svg = renderWakaTimeCard(wakatimeData, {
      layout,
      langs_count,
      hide_title,
      hide_border,
      title_color,
      icon_color,
      text_color,
      bg_color,
      border_color,
      theme,
      border_radius,
      disable_animations,
      custom_title,
      hide_progress,
    });

    const cacheSeconds = clampValue(
      parseInt(cache_seconds) || 14400,
      1800,
      86400,
    );

    res.setHeader("Content-Type", "image/svg+xml");
    res.setHeader(
      "Cache-Control",
      `public, max-age=${cacheSeconds}, s-maxage=${cacheSeconds}, stale-while-revalidate=${cacheSeconds}`,
    );
    res.send(svg);
  } catch (err) {
    res.setHeader("Content-Type", "image/svg+xml");
    res.send(`
      <svg width="495" height="120" viewBox="0 0 495 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="0.5" y="0.5" rx="4.5" height="99%" stroke="#e4e2e2" width="494" fill="#fffefe"/>
        <text x="25" y="45" fill="#333" font-size="14" font-family="'Segoe UI', Ubuntu, Sans-Serif" font-weight="600">Something went wrong!</text>
        <text x="25" y="70" fill="#666" font-size="12" font-family="'Segoe UI', Ubuntu, Sans-Serif">${err.message}</text>
      </svg>
    `);
  }
};
