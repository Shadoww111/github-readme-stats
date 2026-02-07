/**
 * Utility functions for github-readme-stats
 */

/**
 * Format a number to a compact representation (e.g., 5234 → "5.2k")
 */
function kFormatter(num) {
  return Math.abs(num) > 999
    ? Math.sign(num) * (Math.abs(num) / 1000).toFixed(1) + "k"
    : Math.sign(num) * Math.abs(num);
}

/**
 * Clamp a value between min and max
 */
function clampValue(number, min, max) {
  if (Number.isNaN(parseInt(number))) return min;
  return Math.max(min, Math.min(number, max));
}

/**
 * Check if a string is a valid hex color
 */
function isValidHexColor(hexColor) {
  return new RegExp(
    /^([A-Fa-f0-9]{8}|[A-Fa-f0-9]{6}|[A-Fa-f0-9]{3}|[A-Fa-f0-9]{4})$/,
  ).test(hexColor);
}

/**
 * Parse a boolean from string
 */
function parseBoolean(value) {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    if (value.toLowerCase() === "true") return true;
    if (value.toLowerCase() === "false") return false;
  }
  return undefined;
}

/**
 * Parse an array from a comma-separated string
 */
function parseArray(str) {
  if (!str) return [];
  return str.split(",").map((s) => s.trim()).filter(Boolean);
}

/**
 * Flex layout: arrange items horizontally or vertically with gaps
 */
function flexLayout({ items, gap, direction = "column", sizes = [] }) {
  let lastSize = 0;
  return items
    .filter(Boolean)
    .map((item, i) => {
      const size = sizes[i] || 0;
      let transform = "";
      if (direction === "column") {
        transform = `translate(0, ${lastSize})`;
      } else {
        transform = `translate(${lastSize}, 0)`;
      }
      lastSize += size + gap;
      return `<g transform="${transform}">${item}</g>`;
    })
    .join("\n");
}

/**
 * Encode HTML entities
 */
function encodeHTML(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/**
 * Get a fallback color if none provided
 */
function fallbackColor(color, fallback) {
  if (color && isValidHexColor(color)) return `#${color}`;
  return fallback;
}

/**
 * Measure text width (approximation for SVG)
 */
function measureText(text, fontSize = 12) {
  return text.length * fontSize * 0.6;
}

/**
 * Get animation style for card elements
 */
function getAnimations() {
  return `
    /* Animations */
    @keyframes fadeInAnimation {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    @keyframes growWidthAnimation {
      from { width: 0; }
      to { width: 100%; }
    }
    @keyframes scaleInAnimation {
      from { transform: translate(-5px, 5px) scale(0); }
      to { transform: translate(-5px, 5px) scale(1); }
    }
    @keyframes rankAnimation {
      from { stroke-dashoffset: 251.32; }
    }
  `;
}

module.exports = {
  kFormatter,
  clampValue,
  isValidHexColor,
  parseBoolean,
  parseArray,
  flexLayout,
  encodeHTML,
  fallbackColor,
  measureText,
  getAnimations,
};
