# GitHub Readme Stats

Dynamically generated GitHub stats for your README. Deploy your own instance on Vercel and embed SVG cards in your profile.

## Features

- **Stats Card** - Stars, commits, PRs, issues, contributions and rank
- **Top Languages Card** - Most used programming languages (normal & compact layouts)
- **Repo Pin Card** - Individual repository stats
- **Streak Stats Card** - Current streak, longest streak, total contributions
- **WakaTime Card** - Coding time stats from WakaTime
- **40+ Themes** - dark, radical, tokyonight, dracula, gruvbox, and many more
- **Customization** - Colors, border radius, icons, hide/show elements

---

## Quick Setup

### 1. Fork & Deploy

1. Fork this repository
2. Go to [vercel.com](https://vercel.com) and create a new project from the fork
3. Add environment variable `PAT_1` with your [GitHub Personal Access Token](https://github.com/settings/tokens) (scopes: `read:user`, `repo`)
4. Deploy

### 2. Use in your README

Replace `YOUR_VERCEL_URL` with your Vercel deployment URL and `YOUR_USERNAME` with your GitHub username.

---

## Stats Card

Shows your GitHub stats including stars, commits, PRs, issues, and rank.

```md
![GitHub Stats](https://YOUR_VERCEL_URL/api?username=YOUR_USERNAME)
```

### Parameters

| Parameter | Description | Default |
|-----------|-------------|---------|
| `username` | GitHub username **(required)** | - |
| `theme` | Theme name | `default` |
| `hide` | Comma-separated stats to hide (`stars,commits,prs,issues,contribs`) | - |
| `show_icons` | Show icons next to stats | `false` |
| `hide_title` | Hide card title | `false` |
| `hide_border` | Hide card border | `false` |
| `hide_rank` | Hide rank circle | `false` |
| `custom_title` | Custom card title | `{name}'s GitHub Stats` |
| `line_height` | Line height between rows | `25` |
| `disable_animations` | Disable CSS animations | `false` |
| `cache_seconds` | Cache duration (1800-86400) | `14400` |
| `title_color` | Title color (hex without #) | theme default |
| `text_color` | Text color (hex without #) | theme default |
| `icon_color` | Icon color (hex without #) | theme default |
| `bg_color` | Background color (hex without #) | theme default |
| `border_color` | Border color (hex without #) | theme default |
| `border_radius` | Border radius in pixels | `4.5` |

### Examples

```md
<!-- With icons and dark theme -->
![Stats](https://YOUR_VERCEL_URL/api?username=YOUR_USERNAME&show_icons=true&theme=dark)

<!-- Hide specific stats -->
![Stats](https://YOUR_VERCEL_URL/api?username=YOUR_USERNAME&hide=contribs,prs)

<!-- Custom colors -->
![Stats](https://YOUR_VERCEL_URL/api?username=YOUR_USERNAME&title_color=fff&icon_color=79ff97&text_color=9f9f9f&bg_color=151515)
```

---

## Top Languages Card

Shows your most used programming languages.

```md
![Top Languages](https://YOUR_VERCEL_URL/api/top-langs?username=YOUR_USERNAME)
```

### Parameters

| Parameter | Description | Default |
|-----------|-------------|---------|
| `username` | GitHub username **(required)** | - |
| `layout` | `normal` or `compact` | `normal` |
| `langs_count` | Number of languages (1-10) | `5` |
| `hide` | Comma-separated languages to hide | - |
| `exclude_repo` | Comma-separated repos to exclude | - |
| `theme` | Theme name | `default` |
| `custom_title` | Custom card title | `Most Used Languages` |

### Examples

```md
<!-- Compact layout -->
![Top Langs](https://YOUR_VERCEL_URL/api/top-langs?username=YOUR_USERNAME&layout=compact)

<!-- Show 8 languages, hide HTML -->
![Top Langs](https://YOUR_VERCEL_URL/api/top-langs?username=YOUR_USERNAME&langs_count=8&hide=html)

<!-- Exclude specific repos -->
![Top Langs](https://YOUR_VERCEL_URL/api/top-langs?username=YOUR_USERNAME&exclude_repo=repo1,repo2)
```

---

## Repo Pin Card

Pin specific repositories on your profile.

```md
![Repo Card](https://YOUR_VERCEL_URL/api/pin?username=YOUR_USERNAME&repo=REPO_NAME)
```

### Parameters

| Parameter | Description | Default |
|-----------|-------------|---------|
| `username` | Repository owner **(required)** | - |
| `repo` | Repository name **(required)** | - |
| `show_owner` | Show repository owner | `false` |
| `description_lines_count` | Number of description lines | `2` |
| `theme` | Theme name | `default_repocard` |

### Example

```md
![Repo](https://YOUR_VERCEL_URL/api/pin?username=YOUR_USERNAME&repo=my-project&theme=dark&show_owner=true)
```

---

## Streak Stats Card

Shows your contribution streak stats.

```md
![Streak](https://YOUR_VERCEL_URL/api/streak?username=YOUR_USERNAME)
```

### Parameters

| Parameter | Description | Default |
|-----------|-------------|---------|
| `username` | GitHub username **(required)** | - |
| `theme` | Theme name | `default` |
| `hide_border` | Hide card border | `false` |
| `disable_animations` | Disable animations | `false` |
| `cache_seconds` | Cache duration (14400-86400) | `14400` |

### Example

```md
![Streak](https://YOUR_VERCEL_URL/api/streak?username=YOUR_USERNAME&theme=tokyonight)
```

---

## WakaTime Card

Shows your coding stats from WakaTime. Requires a public WakaTime profile.

```md
![WakaTime](https://YOUR_VERCEL_URL/api/wakatime?username=YOUR_WAKATIME_USERNAME)
```

### Parameters

| Parameter | Description | Default |
|-----------|-------------|---------|
| `username` | WakaTime username **(required)** | - |
| `layout` | `default` or `compact` | `default` |
| `langs_count` | Number of languages (1-10) | `5` |
| `hide_progress` | Hide progress bars | `false` |
| `theme` | Theme name | `default` |
| `custom_title` | Custom card title | `WakaTime Stats` |

---

## Themes

Use `&theme=THEME_NAME` on any card.

| Theme | | Theme | |
|-------|---|-------|---|
| `default` | Light theme | `dark` | Dark background |
| `radical` | Pink & cyan | `merko` | Green tones |
| `gruvbox` | Warm retro | `gruvbox_light` | Light gruvbox |
| `tokyonight` | Blue & purple | `onedark` | One Dark |
| `cobalt` | Blue & pink | `synthwave` | Synthwave |
| `highcontrast` | Black & yellow | `dracula` | Dracula |
| `prussian` | Dark blue | `monokai` | Monokai |
| `vue` | Vue.js green | `vue-dark` | Vue.js dark |
| `shades-of-purple` | Purple | `nightowl` | Night Owl |
| `buefy` | Purple & red | `blue-green` | Blue & green |
| `algolia` | Dark blue | `great-gatsby` | Gold & black |
| `darcula` | IntelliJ dark | `bear` | Dark multi |
| `solarized-dark` | Solarized | `solarized-light` | Solarized light |
| `github-dark` | GitHub dark | `github-dark-dimmed` | GitHub dimmed |
| `material-palenight` | Material | `chartreuse_dark` | Green on black |
| `nord` | Nord theme | `catppuccin_latte` | Catppuccin light |
| `catppuccin_mocha` | Catppuccin dark | `rose-pine` | Rose Pine |
| `aura_dark` | Aura dark | `noctis-minimus` | Noctis |
| `ocean_dark` | Ocean dark | `city_lights` | City Lights |
| `github_light` | GitHub light | `transparent` | Transparent bg |

### Custom Colors

Override any theme color with hex values (without `#`):

```md
![Stats](https://YOUR_VERCEL_URL/api?username=YOUR_USERNAME&title_color=ff6e96&icon_color=79dafa&text_color=f8f8f2&bg_color=282a36&border_color=6272a4)
```

### Gradient Background

Use a comma-separated format: `angle,color1,color2,...`

```md
![Stats](https://YOUR_VERCEL_URL/api?username=YOUR_USERNAME&bg_color=35,2dd4bf,784BA0,2B86C5)
```

---

## Deploy Your Own

### Vercel (Recommended)

1. Fork this repository
2. Sign in to [Vercel](https://vercel.com)
3. Click **New Project** and import your fork
4. Add environment variable:
   - Name: `PAT_1`
   - Value: Your [GitHub Personal Access Token](https://github.com/settings/tokens/new?scopes=read:user,repo)
5. Click **Deploy**

Your cards will be available at:
- `https://your-project.vercel.app/api?username=YOUR_USERNAME`
- `https://your-project.vercel.app/api/top-langs?username=YOUR_USERNAME`
- `https://your-project.vercel.app/api/pin?username=YOUR_USERNAME&repo=REPO`
- `https://your-project.vercel.app/api/streak?username=YOUR_USERNAME`
- `https://your-project.vercel.app/api/wakatime?username=WAKATIME_USERNAME`

---

## License

MIT
