const Card = require("../common/Card");
const icons = require("../common/icons");
const themes = require("../themes");
const {
  kFormatter,
  flexLayout,
  clampValue,
  parseBoolean,
  parseArray,
  encodeHTML,
  getAnimations,
} = require("../common/utils");

/**
 * Create a single stat item row with optional icon, label, and value.
 *
 * @param {object} params
 * @param {string} params.icon - SVG path for the icon
 * @param {string} params.label - Display label
 * @param {number|string} params.value - Stat value
 * @param {string} params.id - Unique identifier for animations
 * @param {number} params.index - Item index (for stagger animation)
 * @param {boolean} params.showIcons - Whether to display the icon
 * @param {string} params.iconColor - Color for the icon
 * @param {string} params.textColor - Color for the label and value text
 * @returns {string} SVG markup for the stat item
 */
function createStatItem({
  icon,
  label,
  value,
  id,
  index,
  showIcons,
  iconColor,
  textColor,
}) {
  const staggerDelay = (index + 3) * 150;
  const formattedValue = kFormatter(value);
  const labelWidth = showIcons ? 25 : 0;

  return `
    <g class="stagger" style="animation-delay: ${staggerDelay}ms" transform="translate(25, 0)">
      ${
        showIcons
          ? `<svg data-testid="icon" class="icon" viewBox="0 0 16 16" version="1.1" width="16" height="16" fill="${iconColor}">
              ${icon}
            </svg>`
          : ""
      }
      <text class="stat bold" x="${labelWidth}" y="12.5" data-testid="${id}">
        ${encodeHTML(label)}:
      </text>
      <text
        class="stat"
        x="${showIcons ? 190 : 170}"
        y="12.5"
        data-testid="${id}-value"
      >
        ${formattedValue}
      </text>
    </g>
  `;
}

/**
 * Create the rank circle SVG element showing the user's rank grade
 * with an animated circular progress indicator.
 *
 * @param {object} params
 * @param {string} params.level - Rank level (e.g., "S+", "A", "B")
 * @param {number} params.score - Rank score (0-100)
 * @param {string} params.textColor - Color for the rank text
 * @param {boolean} params.animations - Whether to animate
 * @returns {string} SVG markup for the rank circle
 */
function createRankCircle({ level, score, textColor, animations }) {
  // Circle parameters
  const radius = 40;
  const circumference = 2 * Math.PI * radius; // ~251.32
  const progress = circumference - (score / 100) * circumference;

  const rankAnimationStyle = animations
    ? `animation: rankAnimation 1s forwards ease-in-out;`
    : "";

  const scaleAnimationStyle = animations
    ? `animation: scaleInAnimation 0.35s ease-in-out forwards;`
    : "";

  return `
    <g data-testid="rank-circle"
       transform="translate(400, 47.5)">
      <circle class="rank-circle-rim" cx="0" cy="0" r="${radius}"
        fill="none" stroke="${textColor}" stroke-width="6" opacity="0.2"
      />
      <circle class="rank-circle" cx="0" cy="0" r="${radius}"
        fill="none"
        stroke="${textColor}"
        stroke-width="6"
        stroke-linecap="round"
        stroke-dasharray="${circumference}"
        stroke-dashoffset="${progress}"
        transform="rotate(-90)"
        style="${rankAnimationStyle}"
        data-testid="rank-circle-progress"
      />
      <g class="rank-text" style="${scaleAnimationStyle}">
        <text
          x="0" y="0"
          alignment-baseline="central"
          dominant-baseline="central"
          text-anchor="middle"
          fill="${textColor}"
          style="font: 800 24px 'Segoe UI', Ubuntu, Sans-Serif;"
          data-testid="rank-level"
        >
          ${level}
        </text>
      </g>
    </g>
  `;
}

/**
 * Render a GitHub Stats Card as an SVG string.
 *
 * @param {object} stats - User stats from fetchStats
 * @param {string} stats.name - Display name
 * @param {number} stats.totalStars - Total star count
 * @param {number} stats.totalCommits - Total commit count
 * @param {number} stats.totalPRs - Total PR count
 * @param {number} stats.totalIssues - Total issue count
 * @param {number} stats.totalContributions - Total contribution count
 * @param {object} stats.rank - Rank object with level and score
 * @param {object} options - Rendering options
 * @returns {string} SVG markup for the stats card
 */
function renderStatsCard(stats, options = {}) {
  const {
    hide = [],
    show_icons = false,
    hide_title = false,
    hide_border = false,
    hide_rank = false,
    include_all_commits = false,
    line_height = 25,
    title_color,
    icon_color,
    text_color,
    bg_color,
    border_color,
    theme = "default",
    border_radius,
    locale,
    disable_animations = false,
    rank_icon = "default",
    custom_title,
  } = options;

  const showIcons = parseBoolean(show_icons);
  const hideTitle = parseBoolean(hide_title);
  const hideBorder = parseBoolean(hide_border);
  const hideRank = parseBoolean(hide_rank);
  const disableAnimations = parseBoolean(disable_animations);
  const lineHeight = parseInt(line_height, 10) || 25;

  // Parse the hide parameter
  const hiddenStats = parseArray(typeof hide === "string" ? hide : "");
  const hiddenStatsSet = new Set(
    Array.isArray(hide) ? hide.map((s) => s.toLowerCase()) : hiddenStats.map((s) => s.toLowerCase()),
  );

  // Resolve theme
  const selectedTheme = themes[theme] || themes.default;

  // Define the stat items
  const STAT_ITEMS = [
    {
      id: "stars",
      icon: icons.star,
      label: "Total Stars Earned",
      value: stats.totalStars,
    },
    {
      id: "commits",
      icon: icons.commits,
      label: "Total Commits" + (include_all_commits ? "" : " (this year)"),
      value: stats.totalCommits,
    },
    {
      id: "prs",
      icon: icons.prs,
      label: "Total PRs",
      value: stats.totalPRs,
    },
    {
      id: "issues",
      icon: icons.issues,
      label: "Total Issues",
      value: stats.totalIssues,
    },
    {
      id: "contribs",
      icon: icons.contribs,
      label: "Contributed to",
      value: stats.totalContributions,
    },
  ];

  // Filter out hidden stats
  const visibleStats = STAT_ITEMS.filter(
    (item) => !hiddenStatsSet.has(item.id),
  );

  // Create stat rows
  const statItems = visibleStats.map((item, index) =>
    createStatItem({
      icon: item.icon,
      label: item.label,
      value: item.value,
      id: item.id,
      index,
      showIcons,
      iconColor: selectedTheme.icon_color,
      textColor: selectedTheme.text_color,
    }),
  );

  // Layout the stat items vertically
  const statItemsLayout = flexLayout({
    items: statItems,
    gap: lineHeight,
    direction: "column",
    sizes: statItems.map(() => 0),
  });

  // Calculate card height based on visible stats
  const numStats = visibleStats.length;
  const titleOffset = hideTitle ? 0 : 30;
  const cardHeight = Math.max(
    45 + titleOffset + numStats * lineHeight,
    hideRank ? 0 : 150,
  );

  // Width adjusts based on rank visibility
  const cardWidth = 495;

  // Build rank circle
  const rankCircle = hideRank
    ? ""
    : createRankCircle({
        level: stats.rank.level,
        score: stats.rank.score,
        textColor: selectedTheme.text_color,
        animations: !disableAnimations,
      });

  // Card title
  const cardTitle = custom_title
    ? encodeHTML(custom_title)
    : `${encodeHTML(stats.name)}'s GitHub Stats`;

  // CSS for the card
  const cssStyles = `
    .stat {
      font: 600 14px 'Segoe UI', Ubuntu, "Helvetica Neue", Sans-Serif;
      fill: ${selectedTheme.text_color};
    }
    .stat.bold {
      font-weight: 700;
    }
    .stagger {
      opacity: 0;
      animation: fadeInAnimation 0.3s ease-in-out forwards;
    }
    .icon {
      fill: ${selectedTheme.icon_color};
      display: ${showIcons ? "block" : "none"};
    }
    .rank-circle-rim {
      stroke: ${selectedTheme.text_color};
      fill: none;
      opacity: 0.2;
    }
    .rank-circle {
      stroke: ${selectedTheme.text_color};
      stroke-dasharray: 251.32;
      fill: none;
      stroke-linecap: round;
      opacity: 0.8;
    }
    ${
      disableAnimations
        ? `.stagger { opacity: 1; }`
        : ""
    }
  `;

  // Create the card instance
  const card = new Card({
    width: cardWidth,
    height: cardHeight,
    border_radius: border_radius !== undefined ? border_radius : 4.5,
    theme: selectedTheme,
    title: cardTitle,
    colors: {
      title_color,
      icon_color,
      text_color,
      bg_color,
      border_color,
      hide_border: hideBorder,
      hide_title: hideTitle,
      disable_animations: disableAnimations,
    },
  });

  card.setAccessibility({
    title: `${stats.name}'s GitHub Stats`,
    desc: `Total Stars Earned: ${stats.totalStars}, Total Commits: ${stats.totalCommits}, Total PRs: ${stats.totalPRs}, Total Issues: ${stats.totalIssues}, Contributed to: ${stats.totalContributions}`,
  });

  card.setCSS(cssStyles);

  card.setBody(`
    <g data-testid="card-body-content" transform="translate(0, ${hideTitle ? -15 : 20})">
      <g data-testid="main-card-body" transform="translate(0, 35)">
        ${statItemsLayout}
      </g>
      ${rankCircle}
    </g>
  `);

  return card.render();
}

module.exports = { renderStatsCard };
