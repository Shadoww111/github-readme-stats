const Card = require("../common/Card");
const { clampValue, flexLayout, parseArray } = require("../common/utils");
const themes = require("../themes");

/**
 * Create a single language progress-bar row for the **normal** layout.
 *
 * @param {object}  lang        - { name, color, percentage }
 * @param {number}  width       - available bar width
 * @param {string}  textColor   - CSS color for text
 * @param {number}  index       - animation ordering index
 * @param {boolean} animate     - whether to apply entrance animations
 * @returns {string} SVG markup
 */
function createLanguageBarRow(lang, width, textColor, index, animate) {
  const barWidth = (lang.percentage / 100) * width;
  const delay = index * 150;
  const animStyle = animate
    ? `opacity: 0; animation: fadeInAnimation 0.6s ease-in-out ${delay}ms forwards;`
    : "";
  const barAnimStyle = animate
    ? `animation: growWidthAnimation 0.6s ease-in-out ${delay}ms forwards;`
    : "";

  return `
    <g transform="translate(0, 0)" style="${animStyle}">
      <text data-testid="lang-name" x="2" y="15" class="lang-name" fill="${textColor}">
        ${lang.name} - ${lang.percentage}%
      </text>
      <rect x="0" y="25" width="${width}" height="8" rx="5" fill="#ddd" opacity="0.3" />
      <rect
        x="0"
        y="25"
        width="${barWidth}"
        height="8"
        rx="5"
        fill="${lang.color}"
        style="${barAnimStyle}"
      />
    </g>
  `;
}

/**
 * Create a compact stacked progress bar showing all languages.
 *
 * @param {Array}   langs       - sorted language objects
 * @param {number}  width       - total bar width
 * @param {boolean} animate     - whether to apply entrance animations
 * @returns {string} SVG markup for the stacked bar
 */
function createCompactBar(langs, width, animate) {
  let offset = 0;
  const animStyle = animate
    ? `opacity: 0; animation: fadeInAnimation 0.6s ease-in-out forwards;`
    : "";

  const segments = langs
    .map((lang) => {
      const segWidth = (lang.percentage / 100) * width;
      const segment = `
        <rect
          x="${offset}"
          y="0"
          width="${segWidth}"
          height="8"
          fill="${lang.color}"
          data-testid="lang-progress"
        />
      `;
      offset += segWidth;
      return segment;
    })
    .join("");

  return `
    <g transform="translate(0, 0)" style="${animStyle}">
      <mask id="lang-bar-mask">
        <rect x="0" y="0" width="${width}" height="8" rx="5" fill="white" />
      </mask>
      <rect x="0" y="0" width="${width}" height="8" rx="5" fill="#ddd" opacity="0.3" />
      <g mask="url(#lang-bar-mask)">
        ${segments}
      </g>
    </g>
  `;
}

/**
 * Create the legend grid below the compact bar.
 *
 * @param {Array}   langs       - sorted language objects
 * @param {string}  textColor   - CSS color for text
 * @param {number}  totalWidth  - available width for the grid
 * @param {boolean} animate     - whether to apply entrance animations
 * @returns {{ legendSVG: string, legendHeight: number }}
 */
function createCompactLegend(langs, textColor, totalWidth, animate) {
  const COL_WIDTH = 140;
  const ROW_HEIGHT = 24;
  const cols = Math.max(1, Math.floor(totalWidth / COL_WIDTH));

  const items = langs.map((lang, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = col * COL_WIDTH;
    const y = row * ROW_HEIGHT;
    const delay = i * 100;
    const animStyle = animate
      ? `opacity: 0; animation: fadeInAnimation 0.5s ease-in-out ${delay}ms forwards;`
      : "";

    return `
      <g transform="translate(${x}, ${y})" style="${animStyle}">
        <rect x="0" y="4" width="10" height="10" rx="2" fill="${lang.color}" />
        <text x="16" y="14" class="lang-name" fill="${textColor}">
          ${lang.name} ${lang.percentage}%
        </text>
      </g>
    `;
  });

  const rows = Math.ceil(langs.length / cols);
  const legendHeight = rows * ROW_HEIGHT;

  return { legendSVG: items.join(""), legendHeight };
}

/**
 * Render the Top Languages card SVG.
 *
 * @param {Array}  topLangs  - Array of { name, color, size, percentage }
 * @param {object} options   - Rendering options
 * @returns {string} Complete SVG string
 */
function renderTopLanguages(topLangs, options = {}) {
  const {
    hide = [],
    layout = "normal",
    langs_count = 5,
    title_color,
    icon_color,
    text_color,
    bg_color,
    border_color,
    theme: themeName = "default",
    border_radius,
    hide_title,
    hide_border,
    disable_animations,
    custom_title,
  } = options;

  const theme = themes[themeName] || themes.default;

  // Languages to hide (case-insensitive).
  const hideSet = new Set(
    (typeof hide === "string" ? parseArray(hide) : hide).map((l) =>
      l.toLowerCase(),
    ),
  );

  // Filter & limit.
  const count = clampValue(parseInt(langs_count) || 5, 1, 10);
  const filteredLangs = topLangs
    .filter((lang) => !hideSet.has(lang.name.toLowerCase()))
    .slice(0, count);

  if (filteredLangs.length === 0) {
    filteredLangs.push({
      name: "No languages found",
      color: "#858585",
      size: 1,
      percentage: 100,
    });
  }

  // Recalculate percentages so they sum to 100 after filtering.
  const totalSize = filteredLangs.reduce((s, l) => s + l.size, 0) || 1;
  filteredLangs.forEach((lang) => {
    lang.percentage = parseFloat(((lang.size / totalSize) * 100).toFixed(2));
  });

  const animate = disable_animations !== true && disable_animations !== "true";
  const cardWidth = 300;

  // ----- Build body depending on layout -----
  let body = "";
  let cardHeight;

  if (layout === "compact") {
    const barWidth = cardWidth - 50;

    const barSVG = createCompactBar(filteredLangs, barWidth, animate);
    const { legendSVG, legendHeight } = createCompactLegend(
      filteredLangs,
      theme.text_color,
      barWidth,
      animate,
    );

    const bodyHeight = 8 + 16 + legendHeight;
    cardHeight = (hide_title ? 45 : 90) + bodyHeight;

    body = `
      <g transform="translate(25, ${hide_title ? 20 : 55})">
        ${barSVG}
        <g transform="translate(0, 24)">
          ${legendSVG}
        </g>
      </g>
    `;
  } else {
    // Normal layout: one row per language.
    const ROW_HEIGHT = 40;
    const barWidth = cardWidth - 50;

    const rows = filteredLangs.map((lang, i) =>
      createLanguageBarRow(lang, barWidth, theme.text_color, i, animate),
    );

    const layoutBody = flexLayout({
      items: rows,
      gap: ROW_HEIGHT,
      direction: "column",
      sizes: rows.map(() => 0),
    });

    const bodyHeight = filteredLangs.length * ROW_HEIGHT + 10;
    cardHeight = (hide_title ? 30 : 75) + bodyHeight;

    body = `
      <g transform="translate(25, ${hide_title ? 15 : 55})">
        ${layoutBody}
      </g>
    `;
  }

  // ----- Create Card -----
  const card = new Card({
    width: cardWidth,
    height: cardHeight,
    border_radius: border_radius !== undefined ? border_radius : 4.5,
    theme,
    title: custom_title || "Most Used Languages",
    colors: {
      title_color,
      icon_color,
      text_color,
      bg_color,
      border_color,
      hide_title,
      hide_border,
      disable_animations,
    },
  });

  card.setCSS(`
    .lang-name {
      font: 400 11px 'Segoe UI', Ubuntu, Sans-Serif;
    }
  `);

  card.setAccessibility({
    title: `${custom_title || "Most Used Languages"}`,
    desc: `Languages: ${filteredLangs.map((l) => l.name).join(", ")}`,
  });

  card.setBody(body);

  return card.render();
}

module.exports = { renderTopLanguages };
