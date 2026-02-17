/* ───────────────────────────────────────────────
   Chart Generator — main application logic
   ─────────────────────────────────────────────── */

// ── Default palette & theme ────────────────────
const DEFAULT_PALETTE = ['#3EA780','#1B3C8D','#7857CA','#D77B35','#B3E1C3','#93B3DA','#B09EDE','#DFB881'];
const DEFAULT_THEME = {
  seriesBg:    '#E8EDEB',
  seriesText:  '#021F15',
  grid:        '#CED9D5',
  axis:        '#021F15',
};

// ── State ──────────────────────────────────────
const state = {
  rawData: '',
  columns: [],
  rows: [],
  filteredRows: [],
  xCol: null,
  yCols: [],
  chartType: 'line',
  width: 800,
  height: 550,
  lineWidth: 2,
  dotSize: 5,
  lineCap: 'round',
  barCorners: 4,
  donutHole: 50,
  timeXAxis: false,
  hideLegend: false,
  labelEveryNth: 1,
  xAxisLabel: '',
  yAxisLabel: '',
  yFormat: 'auto',
  title: '',
  subtitle: '',
  source: '',
  rowStart: 1,
  rowEnd: null,
  suggestedType: null,
  colors: {
    seriesBg:    DEFAULT_THEME.seriesBg,
    seriesText:  DEFAULT_THEME.seriesText,
    grid:        DEFAULT_THEME.grid,
    axis:        DEFAULT_THEME.axis,
    palette: [...DEFAULT_PALETTE]
  },
  warnings: [],
};

let chartInstance = null;
let zoomScale = 1;

// ── DOM refs ───────────────────────────────────
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

const dom = {
  dataInput:      $('#dataInput'),
  xColumn:        $('#xColumn'),
  yColumns:       $('#yColumns'),
  chartType:      $('#chartType'),
  yFormat:        $('#yFormat'),
  chartWidth:     $('#chartWidth'),
  chartHeight:    $('#chartHeight'),
  lineWidth:      $('#lineWidth'),
  dotSize:        $('#dotSize'),
  lineCap:        $('#lineCap'),
  barCorners:     $('#barCorners'),
  donutHole:      $('#donutHole'),
  donutHoleValue: $('#donutHoleValue'),
  donutHoleRow:   $('#donutHoleRow'),
  timeXAxis:      $('#timeXAxis'),
  hideLegend:     $('#hideLegend'),
  labelEveryNth:  $('#labelEveryNth'),
  xAxisLabel:     $('#xAxisLabel'),
  yAxisLabel:     $('#yAxisLabel'),
  chartTitle:     $('#chartTitle'),
  chartSubtitle:  $('#chartSubtitle'),
  chartSource:    $('#chartSource'),
  exportSVG:      $('#exportSVG'),
  exportPNG:      $('#exportPNG'),
  dropZone:       $('#dropZone'),
  chartCanvas:    $('#chartCanvas'),
  chartContainer: $('#chartContainer'),
  chartError:     $('#chartError'),
  chartErrorMsg:  $('#chartErrorMsg'),
  uploadCSV:      $('#uploadCSV'),
  csvFileInput:   $('#csvFileInput'),
  csvDropZone:    $('#csvDropZone'),
  fileName:       $('#fileName'),
  sheetsURL:      $('#sheetsURL'),
  fetchSheets:    $('#fetchSheets'),
  rowStart:       $('#rowStart'),
  rowEnd:         $('#rowEnd'),
  rowRangeHint:   $('#rowRangeHint'),

  // chart suggestion
  chartSuggestion: $('#chartSuggestion'),
  suggestionText:  $('#suggestionText'),
  applySuggestion: $('#applySuggestion'),

  // warnings
  dataWarnings:   $('#dataWarnings'),
  warningsCount:  $('#warningsCount'),
  warningsList:   $('#warningsList'),
  warningsToggle: $('#warningsToggle'),

  // zoom
  zoomIn:         $('#zoomIn'),
  zoomOut:        $('#zoomOut'),
  zoomFit:        $('#zoomFit'),
  zoomLevel:      $('#zoomLevel'),

  // theme colors (picker + hex)
  colorSeriesBg:      $('#colorSeriesBg'),
  hexSeriesBg:        $('#hexSeriesBg'),
  colorSeriesText:    $('#colorSeriesText'),
  hexSeriesText:      $('#hexSeriesText'),
  colorGrid:          $('#colorGrid'),
  hexGrid:            $('#hexGrid'),
  colorAxis:          $('#colorAxis'),
  hexAxis:            $('#hexAxis'),
  themeToggle:        $('#themeToggle'),
};

// ── Panel toggle ───────────────────────────────
$$('.panel-header').forEach(h => {
  h.addEventListener('click', () => {
    h.closest('.panel').classList.toggle('open');
  });
});
$$('.panel').forEach(p => {
  const key = p.dataset.panel;
  if (['data','chart','export'].includes(key)) p.classList.add('open');
});

// ── Dark / Light mode toggle ───────────────────
function applyUITheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('chart-tool-theme', theme);
  dom.themeToggle.textContent = theme === 'dark' ? '☀' : '◑';
  dom.themeToggle.title = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
}

// Init from saved preference or system
const savedTheme = localStorage.getItem('chart-tool-theme')
  || (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
applyUITheme(savedTheme);

dom.themeToggle.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme') || 'dark';
  applyUITheme(current === 'dark' ? 'light' : 'dark');
});

// ── Warnings toggle ───────────────────────────
dom.warningsToggle.addEventListener('click', () => {
  dom.dataWarnings.classList.toggle('open');
});

// ═══════════════════════════════════════════════
//  MOBILE NAV
// ═══════════════════════════════════════════════

const mobileTabs = $$('.mobile-tab');
mobileTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    mobileTabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    const target = tab.dataset.target;
    ['sidebar','preview','colorbar'].forEach(id => {
      const el = document.getElementById(id);
      if (id === target) {
        el.classList.remove('mobile-hidden');
      } else {
        el.classList.add('mobile-hidden');
      }
    });
  });
});

// ═══════════════════════════════════════════════
//  DATA INPUT
// ═══════════════════════════════════════════════

dom.uploadCSV.addEventListener('click', () => dom.csvFileInput.click());

dom.csvFileInput.addEventListener('change', () => {
  const file = dom.csvFileInput.files[0];
  if (!file) return;
  dom.fileName.textContent = file.name;
  readCSVFile(file);
});

function readCSVFile(file) {
  const reader = new FileReader();
  reader.onload = () => {
    dom.dataInput.value = reader.result;
    syncFromUI();
  };
  reader.readAsText(file);
}

// ── Drag-and-drop CSV onto textarea ────────────
const csvDropZone = dom.csvDropZone;

['dragenter','dragover'].forEach(evt => {
  csvDropZone.addEventListener(evt, e => {
    e.preventDefault();
    e.stopPropagation();
    csvDropZone.classList.add('drag-over');
  });
});

['dragleave','drop'].forEach(evt => {
  csvDropZone.addEventListener(evt, e => {
    e.stopPropagation();
    csvDropZone.classList.remove('drag-over');
  });
});

csvDropZone.addEventListener('drop', e => {
  e.preventDefault();
  const file = e.dataTransfer.files[0];
  if (!file) return;
  const ext = file.name.split('.').pop().toLowerCase();
  if (['csv','tsv','txt'].includes(ext)) {
    dom.fileName.textContent = file.name;
    readCSVFile(file);
  }
});

// ── Google Sheets fetch ────────────────────────
dom.fetchSheets.addEventListener('click', fetchGoogleSheet);
dom.sheetsURL.addEventListener('keydown', e => {
  if (e.key === 'Enter') fetchGoogleSheet();
});

function fetchGoogleSheet() {
  const url = dom.sheetsURL.value.trim();
  if (!url) return;

  let spreadsheetId = null;
  let gid = '0';

  const idMatch = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
  if (idMatch) spreadsheetId = idMatch[1];

  const gidMatch = url.match(/gid=(\d+)/);
  if (gidMatch) gid = gidMatch[1];

  if (!spreadsheetId) {
    showWarnings([{ type: 'error', msg: 'Could not parse Google Sheets URL. Make sure it\'s a valid spreadsheet link.' }]);
    return;
  }

  const csvURL = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/export?format=csv&gid=${gid}`;

  dom.fetchSheets.textContent = '…';
  dom.fetchSheets.disabled = true;

  fetch(csvURL)
    .then(res => {
      if (!res.ok) throw new Error(`HTTP ${res.status} — Is the sheet published or shared as "Anyone with link"?`);
      return res.text();
    })
    .then(csv => {
      dom.dataInput.value = csv;
      dom.fileName.textContent = 'Google Sheet';
      syncFromUI();
    })
    .catch(err => {
      showWarnings([{ type: 'error', msg: 'Failed to fetch sheet: ' + err.message }]);
    })
    .finally(() => {
      dom.fetchSheets.textContent = 'Fetch';
      dom.fetchSheets.disabled = false;
    });
}

// ═══════════════════════════════════════════════
//  DATA PARSING & VALIDATION
// ═══════════════════════════════════════════════

function parseData(raw) {
  if (!raw.trim()) {
    state.columns = [];
    state.rows = [];
    return;
  }
  const lines = raw.trim().split('\n').map(l => l.trim()).filter(Boolean);
  const firstLine = lines[0];
  let delim = ',';
  if (firstLine.includes('\t')) delim = '\t';
  else if (firstLine.includes(';')) delim = ';';

  const parseLine = (line) => {
    const result = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i+1] === '"') { current += '"'; i++; }
        else { inQuotes = !inQuotes; }
      } else if (ch === delim && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    result.push(current.trim());
    return result;
  };

  const parsed = lines.map(parseLine);
  state.columns = parsed[0];
  state.rows = parsed.slice(1);
}

function validateData() {
  const warnings = [];
  const { columns, rows, xCol, yCols } = state;

  if (!columns.length) return warnings;
  if (!rows.length) {
    warnings.push({ type: 'empty', msg: 'No data rows found — only a header row was detected.' });
    return warnings;
  }

  const expectedCols = columns.length;

  const raggedRows = [];
  rows.forEach((row, i) => {
    if (row.length !== expectedCols) raggedRows.push(i + 1);
  });
  if (raggedRows.length > 0) {
    const preview = raggedRows.length > 5
      ? raggedRows.slice(0, 5).join(', ') + ` … (${raggedRows.length} total)`
      : raggedRows.join(', ');
    warnings.push({ type: 'ragged', msg: `${raggedRows.length} row(s) have a different number of columns than the header (rows: ${preview}).` });
  }

  const isRadialType = ['pie','doughnut'].includes(state.chartType);
  const yColsToCheck = isRadialType ? [yCols[0] ?? 1] : yCols;

  yColsToCheck.forEach(colIdx => {
    if (colIdx === undefined || colIdx >= expectedCols) return;
    const colName = columns[colIdx] || `Column ${colIdx}`;
    let emptyCount = 0;
    let nonNumCount = 0;
    rows.forEach((row) => {
      const val = row[colIdx];
      if (val === undefined || val === '') { emptyCount++; }
      else if (isNaN(parseFloat(val))) { nonNumCount++; }
    });
    if (emptyCount > 0) warnings.push({ type: 'missing', msg: `"${colName}" has ${emptyCount} empty cell(s).` });
    if (nonNumCount > 0) warnings.push({ type: 'non-numeric', msg: `"${colName}" has ${nonNumCount} non-numeric value(s).` });
  });

  if (xCol !== null && xCol < expectedCols) {
    const xVals = rows.map(r => r[xCol]);
    const seen = new Map();
    xVals.forEach((v, i) => {
      if (seen.has(v)) seen.get(v).push(i + 1);
      else seen.set(v, [i + 1]);
    });
    const dupes = [...seen.entries()].filter(([_, indices]) => indices.length > 1);
    if (dupes.length > 0) {
      const preview = dupes.slice(0, 3).map(([val, idx]) => `"${val}" (×${idx.length})`).join(', ');
      const extra = dupes.length > 3 ? ` … and ${dupes.length - 3} more` : '';
      warnings.push({ type: 'duplicates', msg: `Duplicate X values: ${preview}${extra}.` });
    }
  }

  yColsToCheck.forEach(colIdx => {
    if (colIdx === undefined || colIdx >= expectedCols) return;
    const colName = columns[colIdx] || `Column ${colIdx}`;
    const allEmpty = rows.every(row => {
      const v = row[colIdx];
      return v === undefined || v === '' || isNaN(parseFloat(v));
    });
    if (allEmpty) warnings.push({ type: 'all-empty', msg: `"${colName}" contains no plottable numeric data.` });
  });

  return warnings;
}

function showWarnings(warnings) {
  state.warnings = warnings;
  if (warnings.length === 0) {
    dom.dataWarnings.style.display = 'none';
    return;
  }
  dom.dataWarnings.style.display = 'block';
  dom.warningsCount.textContent = warnings.length;
  dom.warningsList.innerHTML = warnings.map(w =>
    `<li><span class="warn-type">${escapeHtml(w.type)}:</span> ${escapeHtml(w.msg)}</li>`
  ).join('');
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function populateColumnSelectors() {
  dom.xColumn.innerHTML = '';
  dom.yColumns.innerHTML = '';
  state.columns.forEach((col, i) => {
    dom.xColumn.appendChild(new Option(col, i));
    dom.yColumns.appendChild(new Option(col, i));
  });
  if (state.columns.length > 0) {
    dom.xColumn.value = 0;
    state.xCol = 0;
    state.yCols = state.columns.length > 1
      ? Array.from({length: state.columns.length - 1}, (_, i) => i + 1)
      : [0];
    Array.from(dom.yColumns.options).forEach(o => {
      o.selected = state.yCols.includes(Number(o.value));
    });
  }
}

function applyRowFilter() {
  const total = state.rows.length;
  const start = Math.max(0, (state.rowStart || 1) - 1);
  const end = state.rowEnd ? Math.min(state.rowEnd, total) : total;
  state.filteredRows = state.rows.slice(start, end);

  const showing = state.filteredRows.length;
  if (showing === total) {
    dom.rowRangeHint.textContent = `Showing all ${total} rows`;
  } else {
    dom.rowRangeHint.textContent = `Showing rows ${start + 1}–${start + showing} of ${total}`;
  }
}

// ═══════════════════════════════════════════════
//  CHART TYPE RECOMMENDATION
// ═══════════════════════════════════════════════

function recommendChartType() {
  const { columns, filteredRows: rows, xCol, yCols } = state;

  if (!columns.length || !rows.length || yCols.length === 0) {
    hideSuggestion();
    return;
  }

  const numRows = rows.length;
  const numYCols = yCols.length;

  const xValues = rows.map(r => r[xCol] ?? '');
  const xNumeric = xValues.filter(v => !isNaN(parseFloat(v))).length;
  const xIsNumeric = xNumeric / xValues.length > 0.8;

  const datePatterns = /^\d{4}$|^\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}$|^\d{4}[\/\-]\d{1,2}[\/\-]\d{1,2}$|^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i;
  const xDateCount = xValues.filter(v => datePatterns.test(v.toString().trim())).length;
  const xIsTimeLike = xDateCount / xValues.length > 0.7;

  const yColIdx = yCols[0] ?? 1;
  const yValues = rows.map(r => parseFloat(r[yColIdx])).filter(v => !isNaN(v));
  const allPositive = yValues.length > 0 && yValues.every(v => v >= 0);
  const ySum = yValues.reduce((s, v) => s + v, 0);

  const looksLikeProportions = allPositive && (
    (Math.abs(ySum - 100) < 5) ||
    (yValues.every(v => v <= 1) && Math.abs(ySum - 1) < 0.05)
  );

  const xIsCategorical = !xIsNumeric && !xIsTimeLike;

  let suggested = null;
  let reason = '';

  if (numYCols === 1 && numRows <= 10 && xIsCategorical && allPositive) {
    suggested = 'pie';
    reason = `${numRows} categories with positive values — pie chart works well for part-to-whole comparisons`;
  } else if (numYCols === 1 && looksLikeProportions && numRows <= 12) {
    suggested = 'pie';
    reason = 'Values appear to represent proportions — a pie chart shows the composition clearly';
  } else if (xIsTimeLike || (xIsNumeric && numRows > 5 && isMonotonic(xValues))) {
    suggested = 'line';
    reason = xIsTimeLike
      ? 'X column looks like dates/time — line chart is ideal for trends over time'
      : 'X values are ordered and numeric — line chart shows the progression clearly';
  } else if (xIsCategorical && numRows <= 25) {
    suggested = 'bar';
    reason = `${numRows} categorical items — bar chart is effective for comparing values across categories`;
  } else if (xIsNumeric && !isMonotonic(xValues)) {
    suggested = 'scatter';
    reason = 'X values are numeric but unordered — scatter plot reveals correlations and distributions';
  } else if (numRows > 25) {
    suggested = 'line';
    reason = `${numRows} data points — line chart handles large datasets cleanly`;
  } else {
    suggested = 'bar';
    reason = 'Bar chart is a solid default for this data shape';
  }

  if (suggested === state.chartType) {
    hideSuggestion();
    state.suggestedType = null;
    return;
  }

  state.suggestedType = suggested;
  showSuggestion(suggested, reason);
}

function isMonotonic(values) {
  const nums = values.map(v => parseFloat(v)).filter(v => !isNaN(v));
  if (nums.length < 3) return false;
  let increasing = true;
  let decreasing = true;
  for (let i = 1; i < nums.length; i++) {
    if (nums[i] < nums[i - 1]) increasing = false;
    if (nums[i] > nums[i - 1]) decreasing = false;
  }
  return increasing || decreasing;
}

function showSuggestion(type, reason) {
  const typeLabel = { line: 'Line', bar: 'Bar', scatter: 'Scatter', pie: 'Pie', doughnut: 'Donut' };
  dom.suggestionText.textContent = `Try ${typeLabel[type] || type}: ${reason}`;
  dom.chartSuggestion.style.display = 'flex';
}

function hideSuggestion() {
  dom.chartSuggestion.style.display = 'none';
}

dom.applySuggestion.addEventListener('click', () => {
  if (state.suggestedType) {
    dom.chartType.value = state.suggestedType;
    hideSuggestion();
    syncControlsOnly();
  }
});

// ═══════════════════════════════════════════════
//  CHART RENDERING
// ═══════════════════════════════════════════════

function isRadial() {
  return ['pie','doughnut'].includes(state.chartType);
}

function showChartError(msg) {
  dom.chartError.style.display = 'flex';
  dom.chartErrorMsg.textContent = msg;
}

function hideChartError() {
  dom.chartError.style.display = 'none';
}

function buildChart() {
  const {columns, filteredRows: rows, xCol, yCols, colors} = state;

  hideChartError();

  if (!columns.length || !rows.length) {
    if (chartInstance) { chartInstance.destroy(); chartInstance = null; }
    showChartError(columns.length ? 'No data rows to display. Check your row range filter.' : 'Paste or upload data to get started.');
    return;
  }

  if (!yCols.length) {
    if (chartInstance) { chartInstance.destroy(); chartInstance = null; }
    showChartError('No Y column selected. Choose at least one column to plot.');
    return;
  }

  const labels = rows.map(r => r[xCol] ?? '');

  try {
    // --- Radial chart (pie/donut) ---
    if (isRadial()) {
      const yColIdx = yCols[0] ?? (columns.length > 1 ? 1 : 0);
      const data = rows.map(r => {
        const v = parseFloat(r[yColIdx]);
        return isNaN(v) ? 0 : v;
      });

      if (data.every(v => v === 0)) {
        if (chartInstance) { chartInstance.destroy(); chartInstance = null; }
        showChartError('All values are zero or non-numeric — nothing to display in a pie/donut chart.');
        return;
      }

      const bgColors = data.map((_, i) => colors.palette[i % colors.palette.length]);

      const datasets = [{
        data,
        backgroundColor: bgColors,
        borderColor: colors.seriesBg,
        borderWidth: 2,
      }];

      dom.chartContainer.style.width = state.width + 'px';
      dom.chartContainer.style.backgroundColor = colors.seriesBg;

      if (chartInstance) chartInstance.destroy();

      const cutout = state.chartType === 'doughnut' ? state.donutHole + '%' : '0%';

      const config = {
        type: state.chartType === 'pie' ? 'pie' : 'doughnut',
        data: { labels, datasets },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout,
          layout: { padding: { top: 10, right: 16, bottom: 40, left: 8 } },
          plugins: {
            title: {
              display: !!state.title,
              text: state.title,
              color: colors.seriesText,
              font: { size: 16, weight: '700' },
              align: 'start',
              padding: { bottom: 2 }
            },
            subtitle: {
              display: !!state.subtitle,
              text: state.subtitle,
              color: colors.seriesText + 'AA',
              font: { size: 12, weight: '400' },
              align: 'start',
              padding: { bottom: 16 }
            },
            legend: {
              display: !state.hideLegend,
              position: 'right',
              labels: { color: colors.seriesText, usePointStyle: true, pointStyle: 'circle', padding: 12 }
            },
            tooltip: { enabled: true }
          }
        },
        plugins: [sourcePlugin]
      };

      dom.chartCanvas.style.height = state.height + 'px';
      chartInstance = new Chart(dom.chartCanvas, config);
      return;
    }

    // --- Cartesian charts (line, bar, scatter) ---
    const datasets = yCols.map((colIdx, si) => {
      const data = rows.map((r, ri) => {
        const raw = r[colIdx];
        const yVal = parseFloat(raw);
        if (state.chartType === 'scatter') {
          const xVal = parseFloat(r[xCol]);
          return { x: isNaN(xVal) ? ri : xVal, y: isNaN(yVal) ? null : yVal };
        }
        return isNaN(yVal) ? null : yVal;
      });

      const color = colors.palette[si % colors.palette.length];

      return {
        label: columns[colIdx],
        data,
        borderColor: color,
        backgroundColor: state.chartType === 'bar' ? color : color + '33',
        borderWidth: state.lineWidth,
        pointRadius: state.dotSize,
        pointBackgroundColor: color,
        pointBorderColor: color,
        borderCapStyle: state.lineCap,
        fill: false,
        tension: 0,
        borderRadius: state.barCorners,
        spanGaps: true,
      };
    });

    const hasAnyData = datasets.some(ds =>
      ds.data.some(v => v !== null && (typeof v === 'number' || (v && v.y !== null)))
    );
    if (!hasAnyData) {
      if (chartInstance) { chartInstance.destroy(); chartInstance = null; }
      showChartError('Selected Y columns contain no plottable numeric data.');
      return;
    }

    dom.chartContainer.style.width = state.width + 'px';
    dom.chartContainer.style.backgroundColor = colors.seriesBg;

    const formatY = (value) => {
      if (state.yFormat === 'percent') return value + '%';
      if (state.yFormat === 'currency') return '$' + value.toLocaleString();
      return value;
    };

    if (chartInstance) chartInstance.destroy();

    const config = {
      type: state.chartType === 'scatter' ? 'scatter' : state.chartType,
      data: {
        labels: state.chartType !== 'scatter' ? labels : undefined,
        datasets
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: {
          padding: { top: 10, right: 16, bottom: 40, left: 8 }
        },
        plugins: {
          title: {
            display: !!state.title,
            text: state.title,
            color: colors.seriesText,
            font: { size: 16, weight: '700' },
            align: 'start',
            padding: { bottom: 2 }
          },
          subtitle: {
            display: !!state.subtitle,
            text: state.subtitle,
            color: colors.seriesText + 'AA',
            font: { size: 12, weight: '400' },
            align: 'start',
            padding: { bottom: 16 }
          },
          legend: {
            display: !state.hideLegend && yCols.length > 1,
            labels: { color: colors.seriesText, usePointStyle: true, pointStyle: 'circle' }
          },
          tooltip: { mode: 'index', intersect: false }
        },
        scales: {
          x: {
            title: { display: !!state.xAxisLabel, text: state.xAxisLabel, color: colors.seriesText },
            ticks: {
              color: colors.axis,
              maxRotation: 0,
              callback: function(value, index) {
                if (state.labelEveryNth > 1 && index % state.labelEveryNth !== 0) return '';
                return this.getLabelForValue(value);
              }
            },
            grid: { color: colors.grid + '44', drawBorder: false },
            border: { color: colors.axis }
          },
          y: {
            title: { display: !!state.yAxisLabel, text: state.yAxisLabel, color: colors.seriesText },
            ticks: {
              color: colors.axis,
              callback: (v) => formatY(v)
            },
            grid: { color: colors.grid + '44', drawBorder: false },
            border: { color: colors.axis }
          }
        }
      },
      plugins: [sourcePlugin]
    };

    dom.chartCanvas.style.height = state.height + 'px';
    chartInstance = new Chart(dom.chartCanvas, config);

  } catch (err) {
    console.error('Chart render error:', err);
    if (chartInstance) { chartInstance.destroy(); chartInstance = null; }
    showChartError('Chart failed to render: ' + err.message);
  }
}

// ── Custom plugin: source text ─────────────────
const sourcePlugin = {
  id: 'source',
  afterDraw(chart) {
    if (!state.source) return;
    const ctx = chart.ctx;
    const {width, height} = chart;
    ctx.save();
    ctx.font = '11px ' + getComputedStyle(document.body).fontFamily;
    ctx.fillStyle = state.colors.seriesText + '88';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText(state.source, width - 16, height - 8);
    ctx.restore();
  }
};

// ═══════════════════════════════════════════════
//  UI CONTROLS
// ═══════════════════════════════════════════════

// ── Donut hole slider ──────────────────────────
dom.donutHole.addEventListener('input', () => {
  dom.donutHoleValue.textContent = dom.donutHole.value + '%';
  syncControlsOnly();
});

function updateDonutHoleVisibility() {
  dom.donutHoleRow.style.display = ['pie','doughnut'].includes(dom.chartType.value) ? 'flex' : 'none';
}
dom.chartType.addEventListener('change', updateDonutHoleVisibility);

// ── Zoom ───────────────────────────────────────
function applyZoom() {
  dom.chartContainer.style.transform = `scale(${zoomScale})`;
  dom.zoomLevel.textContent = Math.round(zoomScale * 100) + '%';
}

dom.zoomIn.addEventListener('click', () => {
  zoomScale = Math.min(3, +(zoomScale + 0.1).toFixed(2));
  applyZoom();
});

dom.zoomOut.addEventListener('click', () => {
  zoomScale = Math.max(0.1, +(zoomScale - 0.1).toFixed(2));
  applyZoom();
});

dom.zoomFit.addEventListener('click', () => {
  const preview = $('#preview');
  const availW = preview.clientWidth - 64;
  const availH = preview.clientHeight - 64;
  const fitScale = Math.min(availW / state.width, availH / state.height, 1);
  zoomScale = Math.round(fitScale * 20) / 20;
  applyZoom();
});

$('#preview').addEventListener('wheel', (e) => {
  if (e.ctrlKey || e.metaKey) {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.05 : 0.05;
    zoomScale = Math.min(3, Math.max(0.1, +(zoomScale + delta).toFixed(2)));
    applyZoom();
  }
}, { passive: false });

// ═══════════════════════════════════════════════
//  COLOR SIDEBAR — THEME HEX SYNC
// ═══════════════════════════════════════════════

// Map theme color pickers ↔ hex text fields
const themeColorPairs = [
  { picker: dom.colorSeriesBg,   hex: dom.hexSeriesBg   },
  { picker: dom.colorSeriesText, hex: dom.hexSeriesText  },
  { picker: dom.colorGrid,      hex: dom.hexGrid        },
  { picker: dom.colorAxis,      hex: dom.hexAxis        },
];

themeColorPairs.forEach(({ picker, hex }) => {
  // picker → hex
  picker.addEventListener('input', () => {
    hex.value = picker.value.toUpperCase();
    syncControlsOnly();
  });

  // hex → picker (live as you type)
  hex.addEventListener('input', () => {
    let val = hex.value.trim();
    if (val && !val.startsWith('#')) val = '#' + val;
    if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
      picker.value = val;
      hex.style.borderColor = '';
      syncControlsOnly();
    } else if (val.length >= 7) {
      hex.style.borderColor = '#ff4444';
    }
  });

  // hex → normalize on blur
  hex.addEventListener('change', () => {
    let val = hex.value.trim();
    if (val && !val.startsWith('#')) val = '#' + val;
    if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
      hex.value = val.toUpperCase();
      hex.style.borderColor = '';
    } else {
      hex.value = picker.value.toUpperCase();
      hex.style.borderColor = '';
    }
    syncControlsOnly();
  });
});

// ═══════════════════════════════════════════════
//  COLOR SIDEBAR — PALETTE HEX SYNC + RESET
// ═══════════════════════════════════════════════

// Sync palette color picker → hex text field
$$('.palette-color').forEach(el => {
  el.addEventListener('input', () => {
    const idx = el.dataset.idx;
    const hexField = $(`.palette-hex[data-idx="${idx}"]`);
    if (hexField) hexField.value = el.value.toUpperCase();
    updateResetButton(idx);
    syncControlsOnly();
  });
});

// Sync palette hex text field → color picker
$$('.palette-hex').forEach(el => {
  el.addEventListener('input', () => {
    let val = el.value.trim();
    if (val && !val.startsWith('#')) val = '#' + val;
    if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
      const idx = el.dataset.idx;
      const colorPicker = $(`.palette-color[data-idx="${idx}"]`);
      if (colorPicker) colorPicker.value = val;
      el.style.borderColor = '';
      updateResetButton(idx);
      syncControlsOnly();
    } else if (val.length >= 7) {
      el.style.borderColor = '#ff4444';
    }
  });

  el.addEventListener('change', () => {
    let val = el.value.trim();
    if (val && !val.startsWith('#')) val = '#' + val;
    if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
      el.value = val.toUpperCase();
      el.style.borderColor = '';
    } else {
      const idx = el.dataset.idx;
      const colorPicker = $(`.palette-color[data-idx="${idx}"]`);
      if (colorPicker) el.value = colorPicker.value.toUpperCase();
      el.style.borderColor = '';
    }
    syncControlsOnly();
  });
});

// Reset buttons
$$('.btn-reset').forEach(btn => {
  btn.addEventListener('click', () => {
    const idx = Number(btn.dataset.idx);
    const defaultColor = DEFAULT_PALETTE[idx];
    const colorPicker = $(`.palette-color[data-idx="${idx}"]`);
    const hexField = $(`.palette-hex[data-idx="${idx}"]`);
    if (colorPicker) colorPicker.value = defaultColor;
    if (hexField) hexField.value = defaultColor;
    btn.style.display = 'none';
    syncControlsOnly();
  });
});

function updateResetButton(idx) {
  const btn = $(`.btn-reset[data-idx="${idx}"]`);
  if (!btn) return;
  const colorPicker = $(`.palette-color[data-idx="${idx}"]`);
  if (!colorPicker) return;
  const current = colorPicker.value.toUpperCase();
  const defaultVal = DEFAULT_PALETTE[idx].toUpperCase();
  btn.style.display = current !== defaultVal ? 'flex' : 'none';
}

function updateAllResetButtons() {
  for (let i = 0; i < 8; i++) {
    updateResetButton(String(i));
  }
}

// ═══════════════════════════════════════════════
//  STATE SYNC
// ═══════════════════════════════════════════════

function syncFromUI() {
  state.rawData = dom.dataInput.value;
  parseData(state.rawData);
  populateColumnSelectors();
  state.xCol = Number(dom.xColumn.value) || 0;
  state.yCols = Array.from(dom.yColumns.selectedOptions).map(o => Number(o.value));
  if (state.yCols.length === 0 && state.columns.length > 1) state.yCols = [1];

  dom.rowEnd.placeholder = state.rows.length || 'Last';

  readControlsIntoState();
  applyRowFilter();

  const warnings = validateData();
  showWarnings(warnings);

  recommendChartType();

  buildChart();
}

function syncControlsOnly() {
  readControlsIntoState();
  state.xCol = Number(dom.xColumn.value) || 0;
  state.yCols = Array.from(dom.yColumns.selectedOptions).map(o => Number(o.value));
  applyRowFilter();

  const warnings = validateData();
  showWarnings(warnings);

  recommendChartType();

  buildChart();
}

function readControlsIntoState() {
  state.chartType = dom.chartType.value;
  state.yFormat = dom.yFormat.value;
  state.width = Number(dom.chartWidth.value);
  state.height = Number(dom.chartHeight.value);
  state.lineWidth = Number(dom.lineWidth.value);
  state.dotSize = Number(dom.dotSize.value);
  state.lineCap = dom.lineCap.value;
  state.barCorners = Number(dom.barCorners.value);
  state.donutHole = Number(dom.donutHole.value);
  state.timeXAxis = dom.timeXAxis.checked;
  state.hideLegend = dom.hideLegend.checked;
  state.labelEveryNth = Number(dom.labelEveryNth.value);
  state.xAxisLabel = dom.xAxisLabel.value;
  state.yAxisLabel = dom.yAxisLabel.value;
  state.title = dom.chartTitle.value;
  state.subtitle = dom.chartSubtitle.value;
  state.source = dom.chartSource.value;
  state.rowStart = Number(dom.rowStart.value) || 1;
  state.rowEnd = dom.rowEnd.value ? Number(dom.rowEnd.value) : null;

  // Read theme colors from pickers
  state.colors.seriesBg = dom.colorSeriesBg.value;
  state.colors.seriesText = dom.colorSeriesText.value;
  state.colors.grid = dom.colorGrid.value;
  state.colors.axis = dom.colorAxis.value;

  // Read palette from pickers
  $$('.palette-color').forEach(el => {
    state.colors.palette[Number(el.dataset.idx)] = el.value;
  });

  updateDonutHoleVisibility();
}

// ── Bind events ────────────────────────────────
dom.dataInput.addEventListener('input', syncFromUI);
dom.xColumn.addEventListener('change', syncControlsOnly);
dom.yColumns.addEventListener('change', syncControlsOnly);

[
  dom.chartType, dom.yFormat, dom.chartWidth, dom.chartHeight,
  dom.lineWidth, dom.dotSize, dom.lineCap, dom.barCorners,
  dom.timeXAxis, dom.hideLegend, dom.labelEveryNth,
  dom.xAxisLabel, dom.yAxisLabel,
  dom.chartTitle, dom.chartSubtitle, dom.chartSource,
  dom.rowStart, dom.rowEnd,
].forEach(el => {
  el.addEventListener('input', syncControlsOnly);
  el.addEventListener('change', syncControlsOnly);
});

// ═══════════════════════════════════════════════
//  EXPORT
// ═══════════════════════════════════════════════

dom.exportPNG.addEventListener('click', () => {
  if (!chartInstance) return;

  const sourceCanvas = dom.chartCanvas;
  const offscreen = document.createElement('canvas');
  offscreen.width = sourceCanvas.width;
  offscreen.height = sourceCanvas.height;
  const ctx = offscreen.getContext('2d');

  ctx.fillStyle = state.colors.seriesBg;
  ctx.fillRect(0, 0, offscreen.width, offscreen.height);
  ctx.drawImage(sourceCanvas, 0, 0);

  offscreen.toBlob(blob => {
    const reader = new FileReader();
    reader.onload = () => {
      const pngBytes = new Uint8Array(reader.result);
      const configJSON = JSON.stringify(getExportState());
      const withMeta = injectPNGTextChunk(pngBytes, 'chartConfig', configJSON);

      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([withMeta], {type: 'image/png'}));
      a.download = (state.title || 'chart').replace(/[^a-zA-Z0-9]/g, '_') + '.png';
      a.click();
      URL.revokeObjectURL(a.href);
    };
    reader.readAsArrayBuffer(blob);
  }, 'image/png');
});

dom.exportSVG.addEventListener('click', () => {
  if (!chartInstance) return;
  alert('SVG export requires a vector rendering backend. For this PoC, use PNG export.');
});

function getExportState() {
  return {
    rawData: state.rawData,
    chartType: state.chartType,
    yFormat: state.yFormat,
    width: state.width,
    height: state.height,
    lineWidth: state.lineWidth,
    dotSize: state.dotSize,
    lineCap: state.lineCap,
    barCorners: state.barCorners,
    donutHole: state.donutHole,
    timeXAxis: state.timeXAxis,
    hideLegend: state.hideLegend,
    labelEveryNth: state.labelEveryNth,
    xAxisLabel: state.xAxisLabel,
    yAxisLabel: state.yAxisLabel,
    title: state.title,
    subtitle: state.subtitle,
    source: state.source,
    rowStart: state.rowStart,
    rowEnd: state.rowEnd,
    colors: state.colors,
    xCol: state.xCol,
    yCols: state.yCols,
  };
}

function restoreState(saved) {
  dom.dataInput.value = saved.rawData || '';
  dom.chartType.value = saved.chartType || 'line';
  dom.yFormat.value = saved.yFormat || 'auto';
  dom.chartWidth.value = saved.width || 800;
  dom.chartHeight.value = saved.height || 550;
  dom.lineWidth.value = saved.lineWidth ?? 2;
  dom.dotSize.value = saved.dotSize ?? 5;
  dom.lineCap.value = saved.lineCap || 'round';
  dom.barCorners.value = saved.barCorners ?? 4;
  dom.donutHole.value = saved.donutHole ?? 50;
  dom.donutHoleValue.textContent = (saved.donutHole ?? 50) + '%';
  dom.timeXAxis.checked = !!saved.timeXAxis;
  dom.hideLegend.checked = !!saved.hideLegend;
  dom.labelEveryNth.value = saved.labelEveryNth || 1;
  dom.xAxisLabel.value = saved.xAxisLabel || '';
  dom.yAxisLabel.value = saved.yAxisLabel || '';
  dom.chartTitle.value = saved.title || '';
  dom.chartSubtitle.value = saved.subtitle || '';
  dom.chartSource.value = saved.source || '';
  dom.rowStart.value = saved.rowStart || 1;
  dom.rowEnd.value = saved.rowEnd || '';

  if (saved.colors) {
    // Theme colors
    dom.colorSeriesBg.value = saved.colors.seriesBg || DEFAULT_THEME.seriesBg;
    dom.hexSeriesBg.value = (saved.colors.seriesBg || DEFAULT_THEME.seriesBg).toUpperCase();
    dom.colorSeriesText.value = saved.colors.seriesText || DEFAULT_THEME.seriesText;
    dom.hexSeriesText.value = (saved.colors.seriesText || DEFAULT_THEME.seriesText).toUpperCase();
    dom.colorGrid.value = saved.colors.grid || DEFAULT_THEME.grid;
    dom.hexGrid.value = (saved.colors.grid || DEFAULT_THEME.grid).toUpperCase();
    dom.colorAxis.value = saved.colors.axis || DEFAULT_THEME.axis;
    dom.hexAxis.value = (saved.colors.axis || DEFAULT_THEME.axis).toUpperCase();

    // Palette colors
    if (saved.colors.palette) {
      $$('.palette-color').forEach(el => {
        const idx = Number(el.dataset.idx);
        if (saved.colors.palette[idx]) {
          el.value = saved.colors.palette[idx];
          const hexField = $(`.palette-hex[data-idx="${idx}"]`);
          if (hexField) hexField.value = saved.colors.palette[idx].toUpperCase();
        }
      });
    }
  }

  parseData(saved.rawData || '');
  populateColumnSelectors();

  if (saved.xCol !== undefined) dom.xColumn.value = saved.xCol;
  if (saved.yCols) {
    Array.from(dom.yColumns.options).forEach(o => {
      o.selected = saved.yCols.includes(Number(o.value));
    });
  }

  updateAllResetButtons();
  syncControlsOnly();
}

// ═══════════════════════════════════════════════
//  PNG METADATA (tEXt chunk)
// ═══════════════════════════════════════════════

function injectPNGTextChunk(pngBytes, keyword, text) {
  const iendPos = findChunk(pngBytes, 'IEND');
  if (iendPos === -1) return pngBytes;

  const keyBytes = new TextEncoder().encode(keyword);
  const textBytes = new TextEncoder().encode(text);
  const dataLen = keyBytes.length + 1 + textBytes.length;
  const chunk = new Uint8Array(12 + dataLen);
  const view = new DataView(chunk.buffer);

  view.setUint32(0, dataLen);
  chunk[4] = 0x74; chunk[5] = 0x45; chunk[6] = 0x58; chunk[7] = 0x74;
  chunk.set(keyBytes, 8);
  chunk[8 + keyBytes.length] = 0;
  chunk.set(textBytes, 8 + keyBytes.length + 1);
  const crcData = chunk.slice(4, 8 + dataLen);
  view.setUint32(8 + dataLen, crc32(crcData));

  const before = pngBytes.slice(0, iendPos);
  const after = pngBytes.slice(iendPos);
  const result = new Uint8Array(before.length + chunk.length + after.length);
  result.set(before, 0);
  result.set(chunk, before.length);
  result.set(after, before.length + chunk.length);
  return result;
}

function extractPNGTextChunk(pngBytes, keyword) {
  let offset = 8;
  while (offset < pngBytes.length) {
    const view = new DataView(pngBytes.buffer, pngBytes.byteOffset + offset);
    const len = view.getUint32(0);
    const type = String.fromCharCode(pngBytes[offset+4], pngBytes[offset+5], pngBytes[offset+6], pngBytes[offset+7]);
    if (type === 'tEXt') {
      const data = pngBytes.slice(offset + 8, offset + 8 + len);
      const nullIdx = data.indexOf(0);
      const key = new TextDecoder().decode(data.slice(0, nullIdx));
      if (key === keyword) return new TextDecoder().decode(data.slice(nullIdx + 1));
    }
    if (type === 'IEND') break;
    offset += 12 + len;
  }
  return null;
}

function findChunk(pngBytes, chunkType) {
  let offset = 8;
  while (offset < pngBytes.length) {
    const view = new DataView(pngBytes.buffer, pngBytes.byteOffset + offset);
    const len = view.getUint32(0);
    const type = String.fromCharCode(pngBytes[offset+4], pngBytes[offset+5], pngBytes[offset+6], pngBytes[offset+7]);
    if (type === chunkType) return offset;
    offset += 12 + len;
  }
  return -1;
}

const crc32Table = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c;
  }
  return table;
})();

function crc32(bytes) {
  let crc = 0xFFFFFFFF;
  for (let i = 0; i < bytes.length; i++) crc = crc32Table[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

// ═══════════════════════════════════════════════
//  PNG DRAG & DROP RESTORE
// ═══════════════════════════════════════════════

const dropZone = dom.dropZone;

['dragenter','dragover'].forEach(evt => {
  dropZone.addEventListener(evt, e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
});
['dragleave','drop'].forEach(evt => {
  dropZone.addEventListener(evt, () => dropZone.classList.remove('drag-over'));
});

function handlePNGFile(file) {
  if (!file || !file.type.includes('png')) return;
  const reader = new FileReader();
  reader.onload = () => {
    const bytes = new Uint8Array(reader.result);
    const configStr = extractPNGTextChunk(bytes, 'chartConfig');
    if (configStr) {
      try { restoreState(JSON.parse(configStr)); }
      catch (err) { console.error('Failed to parse chart config from PNG:', err); }
    } else {
      alert('No chart config found in this PNG.');
    }
  };
  reader.readAsArrayBuffer(file);
}

dropZone.addEventListener('drop', e => {
  e.preventDefault();
  handlePNGFile(e.dataTransfer.files[0]);
});

dropZone.addEventListener('click', () => {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/png';
  input.onchange = () => { if (input.files[0]) handlePNGFile(input.files[0]); };
  input.click();
});

// ═══════════════════════════════════════════════
//  INIT — demo data
// ═══════════════════════════════════════════════

const demoData = `Year,Active_Correspondents
2011,100
2012,96
2013,94
2014,92
2015,88
2016,85
2017,80
2018,78
2019,75
2020,70
2021,63
2022,60`;

dom.dataInput.value = demoData;
dom.chartTitle.value = 'Number of active USD correspondent banks';
dom.chartSubtitle.value = 'Index, 2011 = 100';
dom.chartSource.value = '';
dom.hideLegend.checked = true;

syncFromUI();
updateDonutHoleVisibility();
updateAllResetButtons();
