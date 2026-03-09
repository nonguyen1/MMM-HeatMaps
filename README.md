# MMM-HeatMaps

A [MagicMirror²](https://magicmirror.builders/) module that displays habit tracking data as heatmaps using [Heat.js](https://github.com/williamtroup/Heat.js/).

![preview](img/preview.png)

## Installation

```bash
cd ~/MagicMirror/modules
git clone https://github.com/your-username/MMM-HeatMaps.git
```

No `npm install` needed — zero dependencies.

## Quick Start

1. Add the module to your `config.js`:

```js
{
  module: "MMM-HeatMaps",
  position: "bottom_left",
  header: "Exercise",
  config: {
    dataFile: "habits/exercise.json",
  },
},
```

2. Create a JSON file at `modules/MMM-HeatMaps/habits/exercise.json`:

```json
{
  "2026-01-15": 3,
  "2026-01-16": 1,
  "2026-01-18": 4
}
```

Keys are dates (`YYYY-MM-DD`), values are counts. Days with 0 or missing entries stay blank. Edits to the file are picked up automatically — no restart needed.

## Tracking Multiple Habits

Add a separate module entry for each habit. Place them in the same position to stack them vertically:

```js
{
  module: "MMM-HeatMaps",
  position: "bottom_left",
  header: "Exercise",
  config: {
    dataFile: "habits/exercise.json",
  },
},
{
  module: "MMM-HeatMaps",
  position: "bottom_left",
  header: "Putting Practice",
  config: {
    dataFile: "habits/putting.json",
  },
},
```

## Config Options

| Option          | Type                | Default                  | Description                                                                                                                                                              |
| --------------- | ------------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `dataFile`      | `string` or `array` | `"habits/exercise.json"` | Path to the JSON data file. Relative paths resolve from the module directory. Pass an array of paths to use the first one found (see [Fallback Paths](#fallback-paths)). |
| `lastNMonths`   | `number`            | `0`                      | Only show the last N months. `0` shows the full year. Handles year boundaries correctly.                                                                                 |
| `heatJsOptions` | `object`            | `{}`                     | Any [Heat.js binding options](https://www.heatjs.com/docs/binding/basic). Deep-merged with defaults.                                                                     |

## Customization

All customization goes in `heatJsOptions`. Here are the most common tweaks:

### Show only the map view (disable view switching)

```js
heatJsOptions: {
  views: {
    chart: { enabled: false },
    line: { enabled: false },
    days: { enabled: false },
    months: { enabled: false },
    colorRanges: { enabled: false },
  },
},
```

### Hide the legend

```js
heatJsOptions: {
  guide: { enabled: false },
},
```

### Hide the title bar dropdown

```js
heatJsOptions: {
  title: {
    showTitleDropDownButton: false,
    showSectionText: false,
  },
},
```

### Custom color ranges

By default, counts of 1-4 map to four green intensity levels. Customize the thresholds and colors:

```js
heatJsOptions: {
  colorRanges: [
    { id: "1", name: "Light",  minimum: 1, cssClassName: "day-color-1" },
    { id: "2", name: "Medium", minimum: 2, cssClassName: "day-color-2" },
    { id: "3", name: "Strong", minimum: 3, cssClassName: "day-color-3" },
    { id: "4", name: "Max",    minimum: 4, cssClassName: "day-color-4" },
  ],
},
```

### Built-in color themes

The module includes baby blue, pink, and purple themes in addition to the default green. Each has 4 tiers:

| Theme           | Classes                                           |
| --------------- | ------------------------------------------------- |
| Green (default) | `day-color-1` through `day-color-4`               |
| Baby Blue       | `day-color-blue-1` through `day-color-blue-4`     |
| Pink            | `day-color-pink-1` through `day-color-pink-4`     |
| Purple          | `day-color-purple-1` through `day-color-purple-4` |

Example using a single blue tier for simple completion tracking:

```js
colorRanges: [
  { id: "1", name: "Done", minimum: 1, cssClassName: "day-color-blue-3" },
],
```

### Use Heat.js title instead of MagicMirror header

```js
heatJsOptions: {
  title: {
    showText: true,
    text: "My Habit",
  },
},
```

### Fallback Paths

If you run the same config on multiple machines (e.g., local dev and a Raspberry Pi), pass an array of paths. The module uses the first file that exists:

```js
dataFile: [
  "/home/admin/Documents/MM/modules/MMM-HeatMaps/habits/exercise.json",
  "habits/exercise.json",
],
```

## Full Example

Map-only view with a custom title, no legend, last 4 months, and a blue color theme:

```js
{
  module: "MMM-HeatMaps",
  position: "bottom_left",
  config: {
    dataFile: "habits/putting.json",
    lastNMonths: 4,
    heatJsOptions: {
      guide: { enabled: false },
      title: {
        showText: true,
        text: "Putting",
        showYearSelector: false,
        showTitleDropDownButton: false,
        showSectionText: false,
      },
      views: {
        map: {
          highlightCurrentDay: true,
          showMonthDayGaps: false,
        },
        chart: { enabled: false },
        line: { enabled: false },
        days: { enabled: false },
        months: { enabled: false },
        colorRanges: { enabled: false },
      },
      defaultView: "map",
      colorRanges: [
        { id: "1", name: "Practiced", minimum: 1, cssClassName: "day-color-blue-4" },
      ],
    },
  },
},
```

## License

MIT
