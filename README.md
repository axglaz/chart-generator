# Chart Generator — Proof of Concept

A branded chart generator built as a single-page web app. No build step — just open `index.html` in a browser.

## Features

- **Data input** — Paste CSV or tab-separated data (from Excel, Sheets, etc.)
- **Chart types** — Line, Scatter, Bar
- **Full styling** — Line width, dot size, line cap, bar corner radius
- **Axis controls** — Label every Nth tick, axis labels, time axis toggle
- **Titles & source** — Chart title, subtitle, source attribution
- **Brand theming** — Background, text, grid, axis colors + 8-color palette
- **Watermark** — Company name with optional bar overlay
- **PNG export with metadata** — Chart config is embedded as JSON in the PNG's tEXt chunk
- **Round-trip editing** — Drag a previously exported PNG back onto the drop zone to restore all settings

## Usage

1. Open `index.html` in any modern browser
2. Paste your data into the Data panel
3. Configure chart type, styling, titles, and colors
4. Click **PNG** to export — the file contains your config as metadata
5. To resume editing later, drag the PNG onto the drop zone

## Tech Stack

- Vanilla HTML / CSS / JavaScript
- [Chart.js 4.x](https://www.chartjs.org/) via CDN
- PNG metadata injection using tEXt chunks (pure JS, no dependencies)

## File Structure

```
index.html    — Layout & structure
styles.css    — Dark-themed UI styling
app.js        — Application logic, chart rendering, export/import
```
