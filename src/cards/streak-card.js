const Card = require("../common/Card");
const icons = require("../common/icons");
const { kFormatter, getAnimations } = require("../common/utils");
const themes = require("../themes");

/**
 * Render the streak statistics card.
 *
 * Creates an SVG card with three columns displaying:
 * 1. Total Contributions (left) - overall count and calendar date range
 * 2. Current Streak (center) - emphasized with fire icon
 * 3. Longest Streak (right) - historical best streak
 *
 * @param {object} streak - Streak data from fetchStreak
 * @param {number} streak.totalContributions - Total contributions in calendar
 * @param {number} streak.currentStreak - Current consecutive days
 * @param {number} streak.longestStreak - Longest consecutive days
 * @param {string} streak.currentStreakStart - Current streak start date
 * @param {string} streak.currentStreakEnd - Current streak end date
 * @param {string} streak.longestStreakStart - Longest streak start date
 * @param {string} streak.longestStreakEnd - Longest streak end date
 * @param {string} streak.calendarStart - Calendar range start date
 * @param {string} streak.calendarEnd - Calendar range end date
 * @param {object} options - Rendering options
 * @param {string} [options.title_color] - Color for titles/labels
 * @param {string} [options.icon_color] - Color for the fire icon
 * @param {string} [options.text_color] - Color for numbers and dates
 * @param {string} [options.bg_color] - Card background color
 * @param {string} [options.border_color] - Card border color
 * @param {string} [options.theme] - Theme name from themes.js
 * @param {number} [options.border_radius] - Border radius in pixels
 * @param {boolean} [options.hide_border] - Whether to hide the border
 * @param {boolean} [options.disable_animations] - Whether to disable animations
 * @returns {string} SVG markup string
 */
function renderStreakCard(streak, options = {}) {
  const {
    title_color,
    icon_color,
    text_color,
    bg_color,
    border_color,
    theme = "default",
    border_radius,
    hide_border = false,
    disable_animations = false,
  } = options;

  const selectedTheme = themes[theme] || themes.default;

  const card = new Card({
    width: 495,
    height: 195,
    border_radius: border_radius !== undefined ? border_radius : 4.5,
    theme: selectedTheme,
    colors: {
      title_color,
      icon_color,
      text_color,
      bg_color,
      border_color,
      hide_border,
      hide_title: true,
      disable_animations: disable_animations ? "true" : undefined,
    },
  });

  const titleColor = card.titleColor;
  const iconColor = card.iconColor;
  const textColor = card.textColor;

  // Column layout constants
  const cardWidth = 495;
  const colWidth = cardWidth / 3; // 165px per column
  const col1Center = colWidth / 2; // 82.5
  const col2Center = colWidth + colWidth / 2; // 247.5
  const col3Center = colWidth * 2 + colWidth / 2; // 412.5

  // Vertical positions
  const numberY = 72;
  const labelY = 98;
  const dateY = 118;
  const iconSize = 22;

  // Divider line positions
  const dividerTop = 28;
  const dividerBottom = 170;
  const divider1X = colWidth;
  const divider2X = colWidth * 2;

  // Format streak numbers - use kFormatter for large totals
  const totalDisplay = kFormatter(streak.totalContributions);
  const currentDisplay = streak.currentStreak.toString();
  const longestDisplay = streak.longestStreak.toString();

  // Date range strings
  const totalDateRange = `${streak.calendarStart} - ${streak.calendarEnd}`;
  const currentDateRange = streak.currentStreak > 0
    ? `${streak.currentStreakStart} - ${streak.currentStreakEnd}`
    : "No current streak";
  const longestDateRange = streak.longestStreak > 0
    ? `${streak.longestStreakStart} - ${streak.longestStreakEnd}`
    : "No streaks yet";

  const animationDelay = disable_animations ? "" : "animation: fadeInAnimation 0.8s ease-in-out forwards;";
  const animationInitial = disable_animations ? "" : "opacity: 0;";

  const body = `
    <!-- Divider lines -->
    <line
      x1="${divider1X}" y1="${dividerTop}"
      x2="${divider1X}" y2="${dividerBottom}"
      stroke="${textColor}" stroke-width="1" stroke-opacity="0.2"
    />
    <line
      x1="${divider2X}" y1="${dividerTop}"
      x2="${divider2X}" y2="${dividerBottom}"
      stroke="${textColor}" stroke-width="1" stroke-opacity="0.2"
    />

    <!-- Column 1: Total Contributions -->
    <g style="${animationInitial} ${animationDelay}">
      <text
        x="${col1Center}" y="${numberY}"
        text-anchor="middle"
        class="stat-value"
        fill="${textColor}"
      >${totalDisplay}</text>
      <text
        x="${col1Center}" y="${labelY}"
        text-anchor="middle"
        class="stat-label"
        fill="${titleColor}"
      >Total Contributions</text>
      <text
        x="${col1Center}" y="${dateY}"
        text-anchor="middle"
        class="stat-date"
        fill="${textColor}"
      >${totalDateRange}</text>
    </g>

    <!-- Column 2: Current Streak (emphasized) -->
    <g style="${animationInitial} ${animationDelay ? animationDelay.replace("0.8s", "1s") : ""}">
      <text
        x="${col2Center}" y="${numberY - 8}"
        text-anchor="middle"
        class="stat-value-large"
        fill="${textColor}"
      >${currentDisplay}</text>
      <g transform="translate(${col2Center - iconSize / 2}, ${numberY + 2})">
        <svg
          width="${iconSize}" height="${iconSize}"
          viewBox="0 0 16 16"
          fill="${iconColor}"
        >
          ${icons.fire}
        </svg>
      </g>
      <text
        x="${col2Center}" y="${labelY + 8}"
        text-anchor="middle"
        class="stat-label-large"
        fill="${titleColor}"
      >Current Streak</text>
      <text
        x="${col2Center}" y="${dateY + 12}"
        text-anchor="middle"
        class="stat-date"
        fill="${textColor}"
      >${currentDateRange}</text>
    </g>

    <!-- Column 3: Longest Streak -->
    <g style="${animationInitial} ${animationDelay ? animationDelay.replace("0.8s", "1.2s") : ""}">
      <text
        x="${col3Center}" y="${numberY}"
        text-anchor="middle"
        class="stat-value"
        fill="${textColor}"
      >${longestDisplay}</text>
      <text
        x="${col3Center}" y="${labelY}"
        text-anchor="middle"
        class="stat-label"
        fill="${titleColor}"
      >Longest Streak</text>
      <text
        x="${col3Center}" y="${dateY}"
        text-anchor="middle"
        class="stat-date"
        fill="${textColor}"
      >${longestDateRange}</text>
    </g>
  `;

  const css = `
    .stat-value {
      font: 700 28px 'Segoe UI', Ubuntu, Sans-Serif;
    }
    .stat-value-large {
      font: 700 34px 'Segoe UI', Ubuntu, Sans-Serif;
    }
    .stat-label {
      font: 400 14px 'Segoe UI', Ubuntu, Sans-Serif;
    }
    .stat-label-large {
      font: 600 15px 'Segoe UI', Ubuntu, Sans-Serif;
    }
    .stat-date {
      font: 400 10px 'Segoe UI', Ubuntu, Sans-Serif;
      opacity: 0.7;
    }
  `;

  card.setCSS(css);
  card.setBody(body);
  card.setAccessibility({
    title: "GitHub Streak Stats",
    desc: `Total Contributions: ${streak.totalContributions}, Current Streak: ${streak.currentStreak} days, Longest Streak: ${streak.longestStreak} days`,
  });

  return card.render();
}

module.exports = { renderStreakCard };
