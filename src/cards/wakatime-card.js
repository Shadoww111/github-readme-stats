const Card = require("../common/Card");
const { flexLayout, clampValue } = require("../common/utils");
const themes = require("../themes");

/**
 * Render WakaTime stats card
 */
function renderWakaTimeCard(wakatime, options = {}) {
  const {
    layout = "default",
    langs_count = 5,
    hide_title = false,
    hide_border = false,
    title_color,
    icon_color,
    text_color,
    bg_color,
    border_color,
    theme = "default",
    border_radius,
    disable_animations = false,
    custom_title,
    hide_progress,
  } = options;

  const selectedTheme = themes[theme] || themes.default;
  const langsCount = clampValue(parseInt(langs_count) || 5, 1, 10);

  const languages = wakatime.languages.slice(0, langsCount);

  if (layout === "compact") {
    return renderCompactLayout(languages, wakatime, {
      hide_title,
      hide_border,
      title_color,
      icon_color,
      text_color,
      bg_color,
      border_color,
      selectedTheme,
      border_radius,
      disable_animations,
      custom_title,
      hide_progress,
    });
  }

  return renderDefaultLayout(languages, wakatime, {
    hide_title,
    hide_border,
    title_color,
    icon_color,
    text_color,
    bg_color,
    border_color,
    selectedTheme,
    border_radius,
    disable_animations,
    custom_title,
    hide_progress,
  });
}

function renderDefaultLayout(languages, wakatime, opts) {
  const {
    hide_title,
    hide_border,
    title_color,
    icon_color,
    text_color,
    bg_color,
    border_color,
    selectedTheme,
    border_radius,
    disable_animations,
    custom_title,
    hide_progress,
  } = opts;

  const statItems = languages.map((lang, i) => {
    const delay = i * 150;
    const langColor = lang.color || "#858585";
    const barWidth = hide_progress ? 0 : (lang.percent / 100) * 220;

    return `
      <g class="stagger" style="animation-delay: ${delay}ms" transform="translate(25, ${i * 40 + 0})">
        <text class="stat bold" y="12.5">${lang.name}</text>
        <text class="stat" x="170" y="12.5">${lang.text} - ${lang.percent.toFixed(1)}%</text>
        ${
          !hide_progress
            ? `
          <rect x="0" y="22" width="220" height="8" rx="4" fill="#ddd" opacity="0.3"/>
          <rect x="0" y="22" width="${barWidth}" height="8" rx="4" fill="${langColor}">
            ${!disable_animations ? `<animate attributeName="width" from="0" to="${barWidth}" dur="0.6s" fill="freeze" begin="${delay}ms"/>` : ""}
          </rect>
        `
            : ""
        }
      </g>
    `;
  });

  const height = Math.max(languages.length * 40 + 90, 195);

  const card = new Card({
    width: 495,
    height,
    border_radius: parseInt(border_radius) || 4.5,
    theme: selectedTheme,
    title: custom_title || `WakaTime Stats`,
    colors: {
      title_color,
      icon_color,
      text_color,
      bg_color,
      border_color,
      hide_border,
      hide_title,
      disable_animations: disable_animations ? "true" : "false",
    },
  });

  card.setCSS(`
    .stat {
      font: 400 14px 'Segoe UI', Ubuntu, "Helvetica Neue", Sans-Serif;
      fill: ${card.textColor};
    }
    .bold { font-weight: 700; }
    .stagger {
      opacity: 0;
      animation: fadeInAnimation 0.3s ease-in-out forwards;
    }
  `);

  // Summary line
  const summary = `
    <g transform="translate(25, ${languages.length * 40 + 10})">
      <text class="stat" style="font-size: 12px; opacity: 0.7">
        Total: ${wakatime.humanReadableTotal} | Daily avg: ${wakatime.humanReadableDailyAverage}
      </text>
    </g>
  `;

  card.setBody(`
    <g transform="translate(0, 55)">
      ${statItems.join("")}
      ${summary}
    </g>
  `);

  return card.render();
}

function renderCompactLayout(languages, wakatime, opts) {
  const {
    hide_title,
    hide_border,
    title_color,
    icon_color,
    text_color,
    bg_color,
    border_color,
    selectedTheme,
    border_radius,
    disable_animations,
    custom_title,
    hide_progress,
  } = opts;

  // Compact progress bar
  let progressOffset = 0;
  const barSegments = languages
    .map((lang) => {
      const width = (lang.percent / 100) * 440;
      const segment = `<rect x="${progressOffset}" y="0" width="${width}" height="8" fill="${lang.color || "#858585"}"/>`;
      progressOffset += width;
      return segment;
    })
    .join("");

  // Legend items (2 columns)
  const legendItems = languages.map((lang, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = col * 220;
    const y = row * 24;
    return `
      <g transform="translate(${x}, ${y})">
        <circle cx="5" cy="6" r="5" fill="${lang.color || "#858585"}"/>
        <text x="16" y="10" class="lang-name">${lang.name} ${lang.percent.toFixed(1)}%</text>
      </g>
    `;
  });

  const legendHeight = Math.ceil(languages.length / 2) * 24;
  const height = legendHeight + 120;

  const card = new Card({
    width: 495,
    height,
    border_radius: parseInt(border_radius) || 4.5,
    theme: selectedTheme,
    title: custom_title || `WakaTime Stats`,
    colors: {
      title_color,
      icon_color,
      text_color,
      bg_color,
      border_color,
      hide_border,
      hide_title,
      disable_animations: disable_animations ? "true" : "false",
    },
  });

  card.setCSS(`
    .lang-name {
      font: 400 12px 'Segoe UI', Ubuntu, "Helvetica Neue", Sans-Serif;
      fill: ${card.textColor};
    }
  `);

  card.setBody(`
    <g transform="translate(25, 55)">
      ${
        !hide_progress
          ? `
        <svg width="440" height="8">
          <rect x="0" y="0" width="440" height="8" rx="4" fill="#ddd" opacity="0.3"/>
          <clipPath id="waka-bar">
            <rect x="0" y="0" width="440" height="8" rx="4"/>
          </clipPath>
          <g clip-path="url(#waka-bar)">
            ${barSegments}
          </g>
        </svg>
      `
          : ""
      }
      <g transform="translate(0, ${hide_progress ? 0 : 25})">
        ${legendItems.join("")}
      </g>
      <text class="lang-name" style="opacity: 0.7" transform="translate(0, ${(hide_progress ? 0 : 25) + legendHeight + 10})">
        Total: ${wakatime.humanReadableTotal} | Daily avg: ${wakatime.humanReadableDailyAverage}
      </text>
    </g>
  `);

  return card.render();
}

module.exports = { renderWakaTimeCard };
