const Card = require("../common/Card");
const icons = require("../common/icons");
const {
  kFormatter,
  encodeHTML,
  fallbackColor,
  flexLayout,
  measureText,
  clampValue,
} = require("../common/utils");
const themes = require("../themes");

/**
 * Truncate a string to a maximum length, adding ellipsis if needed
 */
function truncate(str, maxLength) {
  if (!str) return "";
  return str.length > maxLength ? str.slice(0, maxLength) + "..." : str;
}

/**
 * Split description text into multiple lines based on max width
 * Each line is capped at roughly `charsPerLine` characters, breaking at word boundaries
 */
function wrapText(text, charsPerLine = 50) {
  if (!text) return [];

  const words = text.split(" ");
  const lines = [];
  let currentLine = "";

  for (const word of words) {
    if (currentLine.length + word.length + 1 <= charsPerLine) {
      currentLine += (currentLine ? " " : "") + word;
    } else {
      if (currentLine) lines.push(currentLine);
      currentLine = word;
    }
  }

  if (currentLine) lines.push(currentLine);
  return lines;
}

/**
 * Render the bottom stats row (language, stars, forks)
 */
function renderStatsRow(repo, iconColor, textColor) {
  const items = [];
  let xOffset = 0;

  // Language dot + name
  if (repo.primaryLanguage) {
    const langColor = repo.primaryLanguage.color || "#333";
    const langName = encodeHTML(repo.primaryLanguage.name);
    items.push(`
      <g transform="translate(${xOffset}, 0)">
        <circle cx="5" cy="6" r="6" fill="${langColor}" />
        <text
          class="gray"
          x="16"
          y="10"
        >${langName}</text>
      </g>
    `);
    xOffset += measureText(langName, 12) + 30;
  }

  // Star count
  items.push(`
    <g transform="translate(${xOffset}, 0)">
      <svg class="icon" y="-2" viewBox="0 0 16 16" width="16" height="16" fill="${iconColor}">
        ${icons.star}
      </svg>
      <text class="gray" x="20" y="10">${kFormatter(repo.stargazerCount)}</text>
    </g>
  `);
  xOffset +=
    measureText(String(kFormatter(repo.stargazerCount)), 12) + 40;

  // Fork count
  items.push(`
    <g transform="translate(${xOffset}, 0)">
      <svg class="icon" y="-2" viewBox="0 0 16 16" width="16" height="16" fill="${iconColor}">
        ${icons.fork}
      </svg>
      <text class="gray" x="20" y="10">${kFormatter(repo.forkCount)}</text>
    </g>
  `);

  return items.join("");
}

/**
 * Render a GitHub repository pin card
 * @param {object} repo - Repository data from fetchRepo
 * @param {object} options - Rendering options
 */
function renderRepoCard(repo, options = {}) {
  const {
    title_color,
    icon_color,
    text_color,
    bg_color,
    border_color,
    theme = "default_repocard",
    border_radius,
    hide_border,
    show_owner = false,
    description_lines_count,
  } = options;

  const resolvedTheme = themes[theme] || themes.default_repocard;

  // Resolve colors: user-provided overrides > theme > defaults
  const titleColor = fallbackColor(title_color, resolvedTheme.title_color);
  const iconColor = fallbackColor(icon_color, resolvedTheme.icon_color);
  const textColor = fallbackColor(text_color, resolvedTheme.text_color);

  // Display name
  const displayName = show_owner
    ? encodeHTML(repo.nameWithOwner)
    : encodeHTML(repo.name);

  // Description processing
  const maxDescLines = clampValue(
    parseInt(description_lines_count) || 2,
    1,
    4,
  );
  const description = repo.description
    ? encodeHTML(repo.description)
    : "No description provided";

  const descLines = wrapText(description, 50).slice(0, maxDescLines);

  // If the last visible line needs truncation (there are more lines)
  const allDescLines = wrapText(description, 50);
  if (allDescLines.length > maxDescLines) {
    const lastIdx = maxDescLines - 1;
    descLines[lastIdx] = truncate(descLines[lastIdx], 47);
  }

  // Dynamic height based on description lines
  const baseHeight = 90;
  const descHeight = descLines.length * 18;
  const cardHeight = baseHeight + descHeight + 20;

  // Build description SVG
  const descriptionSVG = descLines
    .map(
      (line, i) =>
        `<text class="description" x="25" y="${
          45 + i * 18
        }">${line}</text>`,
    )
    .join("\n");

  // Build stats row
  const statsY = 45 + descLines.length * 18 + 12;
  const statsRow = renderStatsRow(repo, iconColor, textColor);

  // Card body
  const body = `
    <g transform="translate(0, 0)">
      <!-- Repo icon + name -->
      <g transform="translate(25, 20)">
        <svg class="icon" x="0" y="-13" viewBox="0 0 16 16" width="16" height="16" fill="${iconColor}">
          ${icons.repo}
        </svg>
        <text x="22" y="0" class="repo-name">${displayName}</text>
      </g>

      <!-- Description -->
      ${descriptionSVG}

      <!-- Stats row -->
      <g transform="translate(25, ${statsY})">
        ${statsRow}
      </g>
    </g>
  `;

  // CSS styles
  const css = `
    .repo-name {
      font: 600 14px 'Segoe UI', Ubuntu, Sans-Serif;
      fill: ${titleColor};
    }
    .description {
      font: 400 12px 'Segoe UI', Ubuntu, Sans-Serif;
      fill: ${textColor};
    }
    .gray {
      font: 400 12px 'Segoe UI', Ubuntu, Sans-Serif;
      fill: ${textColor};
    }
    .icon {
      fill: ${iconColor};
    }
  `;

  const card = new Card({
    width: 400,
    height: cardHeight,
    border_radius:
      border_radius !== undefined ? parseInt(border_radius) : undefined,
    theme: resolvedTheme,
    colors: {
      title_color,
      icon_color,
      text_color,
      bg_color,
      border_color,
      hide_border,
    },
  });

  card.setCSS(css);
  card.setBody(body);
  card.setAccessibility({
    title: `${repo.nameWithOwner}`,
    desc: description,
  });

  // We don't use Card's built-in title rendering since we have a custom header
  card.hideTitle = true;

  return card.render();
}

module.exports = renderRepoCard;
