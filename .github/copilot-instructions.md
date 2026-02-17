# Chart Generator — Copilot Instructions

- This is a vanilla HTML/CSS/JS single-page web app
- Uses Chart.js (loaded via CDN) for chart rendering
- No build step required — just open `index.html` in a browser
- PNG export embeds chart config as JSON metadata for round-trip editing
- Supports Line, Scatter, Bar, Pie, and Donut chart types
- Donut chart hole size is adjustable via slider
- Data input: paste CSV/TSV, upload file, drag-drop CSV onto textarea, or fetch from Google Sheets URL
- CSV parser handles quoted fields, tab/comma/semicolon delimiters
- Data validation flags: missing values, non-numeric Y data, duplicate X values, ragged rows, empty columns
- Chart error overlay shows when data can't be rendered (no data, all zeros, etc.)
- Row range filter (Start Row / End Row) lets users chart a subset of their data
- Color palettes are editable hex text fields synced with color pickers; default is neutral grayscale
- Chart type recommendation engine analyzes data shape (time series → line, categorical → bar, proportions → pie, unordered numeric → scatter) and offers a one-click Apply suggestion
- Mobile responsive with bottom tab navigation (Controls / Preview / Colors) at ≤900px breakpoint
- Chart container renders at exact pixel dimensions and can overflow the viewport; zoom controls (±, fit, Ctrl+scroll) scale the preview
- No branding/watermark features — charts are designed to drop into pre-branded slide templates

