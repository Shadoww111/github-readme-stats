const axios = require("axios");

/**
 * Fetch WakaTime stats for a user
 * Requires the user to have a public WakaTime profile
 * @param {string} username - WakaTime username
 */
async function fetchWakaTime(username) {
  try {
    const response = await axios.get(
      `https://wakatime.com/api/v1/users/${username}/stats/last_7_days`,
    );

    const data = response.data.data;

    return {
      languages: (data.languages || []).map((lang) => ({
        name: lang.name,
        text: lang.text,
        percent: lang.percent,
        hours: lang.hours,
        minutes: lang.minutes,
        color: getWakaLangColor(lang.name),
      })),
      editors: (data.editors || []).map((editor) => ({
        name: editor.name,
        text: editor.text,
        percent: editor.percent,
      })),
      totalSeconds: data.total_seconds || 0,
      dailyAverage: data.daily_average || 0,
      humanReadableTotal: data.human_readable_total || "0 hrs 0 mins",
      humanReadableDailyAverage:
        data.human_readable_daily_average || "0 hrs 0 mins",
    };
  } catch (err) {
    if (err.response && err.response.status === 404) {
      throw new Error(
        `WakaTime user "${username}" not found. Make sure your profile is public.`,
      );
    }
    throw err;
  }
}

/**
 * Map language names to colors for WakaTime
 */
function getWakaLangColor(name) {
  const colors = {
    JavaScript: "#f1e05a",
    TypeScript: "#2b7489",
    Python: "#3572A5",
    Java: "#b07219",
    "C++": "#f34b7d",
    C: "#555555",
    "C#": "#178600",
    Go: "#00ADD8",
    Rust: "#dea584",
    Ruby: "#701516",
    PHP: "#4F5D95",
    HTML: "#e34c26",
    CSS: "#563d7c",
    Shell: "#89e051",
    Swift: "#ffac45",
    Kotlin: "#A97BFF",
    Dart: "#00B4AB",
    Lua: "#000080",
    R: "#198CE7",
    Scala: "#c22d40",
    Vue: "#41b883",
    SCSS: "#c6538c",
    JSON: "#292929",
    YAML: "#cb171e",
    Markdown: "#083fa1",
    Bash: "#89e051",
    Docker: "#384d54",
    SQL: "#e38c00",
    GraphQL: "#e10098",
    Elixir: "#6e4a7e",
    Haskell: "#5e5086",
    Perl: "#0298c3",
    Objective_C: "#438eff",
    React: "#61dafb",
    Angular: "#dd0031",
    Svelte: "#ff3e00",
  };
  return colors[name] || "#858585";
}

module.exports = { fetchWakaTime };
