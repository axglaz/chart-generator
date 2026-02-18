# Chart Generator

A professional chart generator built as a single-page web app. No build step, no dependencies to install — just open `index.html` in a browser.

![Chart Generator](https://img.shields.io/badge/status-active-success)
![License](https://img.shields.io/badge/license-MIT-blue)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)

## Features

- **📊 Multiple Chart Types** — Line, Scatter, Bar, Pie, and Donut charts
- **📥 Flexible Data Input** — Paste CSV/TSV, upload files, drag-drop, or fetch from Google Sheets
- **🎨 Full Customization** — Colors, line styles, dot sizes, bar corners, donut hole size
- **📐 Precise Control** — Axis labels, tick frequency, time axes, legends
- **📝 Titles & Attribution** — Chart title, subtitle, and source citation
- **🎯 Smart Recommendations** — AI-powered chart type suggestions based on your data
- **⚠️ Data Validation** — Automatic detection of missing values, non-numeric data, and structural issues
- **📏 Row Filtering** — Chart subsets of your data with start/end row controls
- **🔍 Zoom Controls** — Zoom in/out, fit to view, or scroll-zoom for large charts
- **🌓 Dark/Light Mode** — Toggle UI theme to match your preference
- **💾 PNG Export with Metadata** — Chart config is embedded as JSON in exported PNGs
- **♻️ Round-trip Editing** — Drag exported PNGs back to restore all settings and data
- **📱 Mobile Responsive** — Tab-based navigation optimized for mobile devices

## Quick Start

1. **Clone or download** this repository
2. **Open `index.html`** in any modern browser (Chrome, Firefox, Safari, Edge)
3. **Paste your data** into the Data panel (CSV or tab-separated)
4. **Configure** chart type, styling, and colors
5. **Export** as PNG (with embedded config) or SVG

That's it! No installation, no build process, no server required.

## Usage Guide

### Data Input Methods

1. **Paste Data** — Copy from Excel/Sheets and paste into the text area
2. **Upload CSV** — Click "📂 Upload CSV" button
3. **Drag & Drop** — Drag a `.csv` file onto the data text area
4. **Google Sheets** — Paste a published Google Sheets URL and click "Fetch"

**Data Format:**
- First row = column headers
- Comma, tab, or semicolon delimiters supported
- Handles quoted fields with commas inside

### Chart Configuration

- **Chart Types**: Line, Scatter, Bar, Pie, Donut
- **Y Format**: Auto, Number, Percent, Currency
- **Dimensions**: Customize width/height in pixels
- **Line Styling**: Width, dot size, line cap (round/butt/square)
- **Bar Styling**: Corner radius
- **Donut**: Adjustable hole size (0-90%)

### Smart Features

- **Chart Recommendation**: Analyzes your data structure and suggests optimal chart types
- **Data Validation**: Flags issues like missing values, non-numeric data, ragged rows
- **Row Range Filter**: Chart only rows X through Y of your dataset

### Color Customization

- **Background & Text**: Chart background and text colors
- **Grid & Axis**: Grid lines and axis colors
- **Data Palette**: 8 customizable colors (loops for 9+ series)
- **Hex Editing**: Click hex fields to type colors directly
- **Reset Button**: Restore individual colors to defaults

### Export & Re-import

1. Click **PNG** to export at exact pixel dimensions
2. The PNG contains your full config as metadata
3. Drag the PNG back onto the drop zone to restore everything
4. Click **SVG** for vector export (no metadata)

## Tech Stack

- **Zero Dependencies** — Pure vanilla HTML/CSS/JavaScript
- **Chart.js 4.x** — Loaded via CDN for chart rendering
- **Luxon** — Time axis support (CDN)
- **PNG Metadata** — Custom tEXt chunk injection (pure JS implementation)
- **Google Fonts** — Inter & JetBrains Mono

## Browser Support

Works in all modern browsers:
- ✅ Chrome/Edge 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Mobile browsers (iOS Safari, Chrome Android)

## Project Structure

```
chart-generator/
├── index.html       # Main app structure
├── styles.css       # UI styling (dark/light themes)
├── app.js           # Application logic & chart rendering
├── README.md        # This file
├── LICENSE          # MIT License
└── .gitignore       # Git ignore rules
```

## Development

No build step required! Just edit the files and refresh the browser.

### Key Files

- **`app.js`** — Core logic: data parsing, chart config, export/import, metadata handling
- **`styles.css`** — CSS variables for theming, responsive breakpoints
- **`index.html`** — Layout, controls, color pickers

### Adding Features

The codebase is organized into clear sections:
- Data parsing & validation
- Chart type recommendation engine
- Chart.js configuration builder
- PNG metadata injection/extraction
- UI state management

## Known Limitations

- SVG export doesn't include metadata (PNG only)
- Google Sheets must be published to web (not private)
- Very large datasets (10k+ rows) may slow rendering

## Contributing

Contributions welcome! Please open an issue first to discuss proposed changes.

## License

MIT License - see [LICENSE](LICENSE) file for details.

## Credits

Built by [Glazier Design](https://glazierdesign.com) for rapid chart generation workflows.
