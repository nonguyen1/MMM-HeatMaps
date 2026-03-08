# MMM-HeatMaps

A [MagicMirror²](https://magicmirror.builders/) module for visualizing habit tracking data as interactive heatmaps, powered by [Heat.js](https://github.com/williamtroup/Heat.js/).

![Heat.js](https://img.shields.io/badge/Heat.js-v5.0.1-orange)

## Features

- 📊 6 visualization views: Map, Chart (bar graph), Line, Days, Months, Color Ranges
- 📁 Reads habit data from a JSON file — edits are reflected live
- 🔧 Full Heat.js configuration passthrough via `heatJsOptions`
- 🎨 Dark theme styling for MagicMirror
- 📅 Displays a full year of data

## Installation

```bash
cd ~/MagicMirror/modules
git clone https://github.com/your-username/MMM-HeatMaps.git
```

No `npm install` needed — Heat.js is bundled with zero dependencies.

## Data Format

Create a JSON file with dates as keys (`YYYY-MM-DD`) and counts as values:

```json
{
  "2026-01-15": 3,
  "2026-01-16": 1,
  "2026-01-18": 4,
  "2026-02-01": 2
}
```

A sample file is included at `habits/exercise.json`.

## Configuration

Add to your `config.js`:

### Single Habit

```js
{
  module: "MMM-HeatMaps",
  position: "bottom_bar",
  header: "Exercise",
  config: {
    dataFile: "habits/exercise.json",
  },
},
```

### Multiple Habits

```js
{
  module: "MMM-HeatMaps",
  position: "bottom_left",
  header: "Exercise",
  config: {
    dataFile: "habits/exercise.json",
    heatJsOptions: {
      defaultView: "map",
    },
  },
},
{
  module: "MMM-HeatMaps",
  position: "bottom_right",
  header: "Reading",
  config: {
    dataFile: "habits/reading.json",
    heatJsOptions: {
      defaultView: "chart",
    },
  },
},
```

### Config Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `dataFile` | `string` | `"habits/exercise.json"` | Path to the JSON data file (relative to module folder, or absolute) |
| `heatJsOptions` | `object` | `{}` | Heat.js binding options passed directly to Heat.js. See below. |

### Heat.js Options

The `heatJsOptions` object is passed directly to Heat.js as binding options. You can use any option from the [Heat.js documentation](https://www.heatjs.com/docs/binding/basic). Some useful ones:

```js
heatJsOptions: {
  // Which view to show by default: "map", "chart", "line", "days", "months", "color-ranges"
  defaultView: "map",

  // View-specific options
  views: {
    map: {
      showDayNames: true,
      showMonthNames: true,
      showDayCounts: false,
    },
    chart: {
      showMonthNames: true,
      showChartYLabels: true,
    },
  },

  // Description area
  description: {
    text: "My daily exercise log",
  },
}
```

### Color Ranges

The module defaults to color ranges with minimums of 1, 2, 3, and 4 — suitable for simple daily habit counts. If your habit uses higher values, customize the thresholds via `heatJsOptions`:

```js
heatJsOptions: {
  colorRanges: [
    { id: "1", name: "Light",   minimum: 1,  cssClassName: "day-color-1" },
    { id: "2", name: "Medium",  minimum: 5,  cssClassName: "day-color-2" },
    { id: "3", name: "Heavy",   minimum: 10, cssClassName: "day-color-3" },
    { id: "4", name: "Extreme", minimum: 20, cssClassName: "day-color-4" },
  ],
}
```

The `minimum` value is the threshold — any day with a count at or above that value will be colored with that range. Days with a count of 0 remain uncolored.

### Title

The module uses MagicMirror's built-in `header` for the title (recommended):

```js
{
  module: "MMM-HeatMaps",
  position: "bottom_bar",
  header: "Exercise",  // <-- displayed above the heatmap
  config: {
    dataFile: "habits/exercise.json",
  },
},
```

To use Heat.js's own title bar instead, enable it via `heatJsOptions`:

```js
heatJsOptions: {
  title: {
    showText: true,
    text: "My Exercise Tracker",
    showYearSelector: true,       // show year navigation arrows
    showTitleDropDownButton: true, // show view switcher dropdown
  },
}
```

For the full list of options, see:
- [Basic Options](https://www.heatjs.com/docs/binding/basic)
- [Map View](https://www.heatjs.com/docs/binding/view/map)
- [Chart View](https://www.heatjs.com/docs/binding/view/chart)
- [Line View](https://www.heatjs.com/docs/binding/view/line)
- [Color Ranges](https://www.heatjs.com/docs/binding/colorrange)

## Live Updates

The module watches your JSON file for changes. Simply edit the file and the heatmap updates automatically — no restart needed.

## License

MIT
