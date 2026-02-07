const { getAnimations, fallbackColor } = require("./utils");

/**
 * Base Card class for generating SVG cards
 */
class Card {
  constructor({
    width = 495,
    height = 195,
    border_radius = 4.5,
    theme = {},
    title = "",
    colors = {},
  }) {
    this.width = width;
    this.height = height;
    this.border_radius = border_radius;
    this.title = title;
    this.css = "";
    this.body = "";
    this.a11yTitle = "";
    this.a11yDesc = "";

    // Resolve colors: user-provided > theme > defaults
    this.titleColor = fallbackColor(
      colors.title_color,
      theme.title_color || "#2f80ed",
    );
    this.iconColor = fallbackColor(
      colors.icon_color,
      theme.icon_color || "#4c71f2",
    );
    this.textColor = fallbackColor(
      colors.text_color,
      theme.text_color || "#434d58",
    );
    this.bgColor = fallbackColor(
      colors.bg_color,
      theme.bg_color || "#fffefe",
    );
    this.borderColor = fallbackColor(
      colors.border_color,
      theme.border_color || "#e4e2e2",
    );

    this.hideBorder = colors.hide_border === "true" || colors.hide_border === true;
    this.hideTitle = colors.hide_title === "true" || colors.hide_title === true;
    this.animations = colors.disable_animations !== "true";
  }

  setTitle(title) {
    this.title = title;
    return this;
  }

  setCSS(css) {
    this.css = css;
    return this;
  }

  setBody(body) {
    this.body = body;
    return this;
  }

  setAccessibility({ title, desc }) {
    this.a11yTitle = title;
    this.a11yDesc = desc;
    return this;
  }

  renderTitle() {
    if (this.hideTitle) return "";

    return `
      <g transform="translate(25, 35)">
        <text x="0" y="0" class="header">${this.title}</text>
      </g>
    `;
  }

  renderGradient() {
    if (!this.bgColor.includes(",")) return "";

    const gradients = this.bgColor.split(",");
    const angle = parseInt(gradients[0]) || 0;
    const colors = gradients.slice(1);

    const x1 = Math.round(50 + 50 * Math.cos(((angle - 90) * Math.PI) / 180));
    const y1 = Math.round(50 + 50 * Math.sin(((angle - 90) * Math.PI) / 180));
    const x2 = Math.round(50 + 50 * Math.cos(((angle + 90) * Math.PI) / 180));
    const y2 = Math.round(50 + 50 * Math.sin(((angle + 90) * Math.PI) / 180));

    const stops = colors
      .map((color, i) => {
        const offset = (i * 100) / (colors.length - 1);
        return `<stop offset="${offset}%" stop-color="#${color.trim()}" />`;
      })
      .join("");

    return `
      <defs>
        <linearGradient id="gradient" x1="${x1}%" y1="${y1}%" x2="${x2}%" y2="${y2}%">
          ${stops}
        </linearGradient>
      </defs>
    `;
  }

  render() {
    const bgFill = this.bgColor.includes(",")
      ? "url(#gradient)"
      : this.bgColor;

    const borderStroke = this.hideBorder
      ? "none"
      : this.borderColor;

    const animationStyle = this.animations ? getAnimations() : "";

    return `
      <svg
        width="${this.width}"
        height="${this.height}"
        viewBox="0 0 ${this.width} ${this.height}"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-labelledby="descId"
      >
        <title id="descId">${this.a11yTitle || this.title}</title>
        <desc>${this.a11yDesc || ""}</desc>
        <style>
          .header {
            font: 600 18px 'Segoe UI', Ubuntu, Sans-Serif;
            fill: ${this.titleColor};
            animation: fadeInAnimation 0.8s ease-in-out forwards;
          }
          ${animationStyle}
          ${this.css}
        </style>

        ${this.renderGradient()}

        <rect
          x="0.5"
          y="0.5"
          rx="${this.border_radius}"
          height="99%"
          stroke="${borderStroke}"
          width="${this.width - 1}"
          fill="${bgFill}"
          stroke-opacity="1"
        />

        ${this.renderTitle()}

        <g transform="translate(0, ${this.hideTitle ? -30 : 0})">
          ${this.body}
        </g>
      </svg>
    `;
  }
}

module.exports = Card;
