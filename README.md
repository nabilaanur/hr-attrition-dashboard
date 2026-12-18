<div align="center">
  <img src="assets/logo.svg" alt="HR Attrition Dashboard Logo" width="68" height="68" />
  <h1>HR Attrition &amp; Employee Performance Dashboard</h1>
  <p>Interactive Bilingual (ID/EN) Workforce Retention &amp; Attrition Analytics Web App</p>
  <p><code>https://hr-attrition-dashboard-three.vercel.app/</code></p>
  <p>
    <a href="https://hr-attrition-dashboard-three.vercel.app/">Live Demo</a> &middot;
    <a href="#preview">Preview</a> &middot;
    <a href="#project-description">Project Description</a> &middot;
    <a href="#documentation">Documentation</a> &middot;
    <a href="#project-structure">Project Structure</a> &middot;
    <a href="#local-setup">Local Setup</a> &middot;
    <a href="#faq">FAQ</a>
  </p>
  <p>
    <img src="https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white" alt="HTML5" />
    <img src="https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white" alt="CSS3" />
    <img src="https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=flat-square&logo=javascript&logoColor=black" alt="JavaScript ES6+" />
    <img src="https://img.shields.io/badge/Charts-Custom_SVG-1F5B42?style=flat-square" alt="Custom SVG Charts" />
    <img src="https://img.shields.io/badge/Deploy-Vercel-000000?style=flat-square&logo=vercel&logoColor=white" alt="Vercel" />
  </p>
</div>

---

A static, browser-based HR analytics dashboard that parses `hr_attrition_clean.csv` directly on the client and recalculates every KPI, table, heatmap, and SVG chart in real time as filters change. It supports Indonesian and English interface switching without translating raw CSV values, pairs a warm cream light mode with a soft dark mode, and links operational HR recommendations straight to their supporting charts. Because it runs on a static 1,470-row IBM HR dataset rather than a live HRIS feed, all metrics represent a fixed historical snapshot for exploratory and portfolio analysis.

<br>

## Preview

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="assets/previews/01-overview-kpi.png">
        <img src="assets/previews/01-overview-kpi.png" alt="Executive Overview KPIs and Global Filters" width="100%" />
      </a>
      <p><strong>1. Overview &amp; Global Filters:</strong> Four top-level KPI cards (16.12% attrition, 1,233 active staff, $6,503 average income, and overtime comparison) with real-time pill filters.</p>
    </td>
    <td width="50%" valign="top">
      <a href="assets/previews/02-jobrole-age-risk.png">
        <img src="assets/previews/02-jobrole-age-risk.png" alt="Attrition by Job Role table and Age Risk Profile" width="100%" />
      </a>
      <p><strong>2. Job Role Risk &amp; Age Profile:</strong> Click-to-filter job role table sorted by attrition rate (led by Sales Representative at 39.76%) paired with age-group progress bars.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="assets/previews/03-attrition-drivers.png">
        <img src="assets/previews/03-attrition-drivers.png" alt="Attrition Drivers tab showing overtime and WLB risk" width="100%" />
      </a>
      <p><strong>3. Attrition Drivers:</strong> Overtime comparison (30.53% vs 10.44%) and the OverTime Yes + Work-Life Balance Score 1 hotspot (45.45%, n=22), followed by heatmap, lollipop, and bar charts.</p>
    </td>
    <td width="50%" valign="top">
      <a href="assets/previews/04-sql-methodology-dark.png">
        <img src="assets/previews/04-sql-methodology-dark.png" alt="SQL and Methodology tab in Soft Dark Mode" width="100%" />
      </a>
      <p><strong>4. SQL &amp; Method (Dark Mode):</strong> Three-stage data audit ledger referencing the DataCare web tool, data source and license notes, and six copyable SQL verification queries.</p>
    </td>
  </tr>
</table>

<br>

## Project Description

### How it works

1. **Data cleaning:** The raw 1,470-row IBM HR dataset (35 columns) is audited through the [DataCare web tool](https://data-care.vercel.app) to verify zero missing values and remove three constant columns (`EmployeeCount`, `Over18`, `StandardHours`), producing `hr_attrition_clean.csv`.
2. **SQL verification:** Core KPI formulas, department and job-role rankings, overtime-by-WLB matrices, tenure/age cohorts, and pay-band aggregations are cross-checked with SQL queries documented in `hr_attrition_sql_analysis.ipynb` and Tab 5.
3. **Client-side filtering and charting:** On load, `js/data.js` parses `hr_attrition_clean.csv` via `fetch()` (with a verbatim fallback in `data/hr_attrition_fallback.js` for `file://` opens) and updates all five tabs whenever Department, JobRole, Gender, or OverTime filters change.
4. **Interactive evidence linking:** Clicking any recommendation card in Tab 4 switches to the relevant tab (Tab 1 or Tab 2), applies the matching filter or chart view, scrolls to the target card or bar with a 2.5-second highlight ring, and shows a toast with a one-click Reset action.

### Tech stack

| Layer | Technology | Role |
| --- | --- | --- |
| Markup | Semantic HTML5 | Accessible 5-tab navigation (`focusgroup` + ARIA roles), landmark regions, and responsive table markup |
| Styling | Vanilla CSS3 (`light-dark()`, CSS Grid, `@container`) | Warm cream light theme, soft dark theme, zero-FOUC `color-scheme` sync, and container-query table stacking |
| Logic & State | Vanilla JavaScript (ES6+ IIFE modules) | RFC-4180 CSV parser, NaN-safe aggregations, global filter state, bilingual i18n, and clipboard SQL copy |
| Visualizations | Custom SVG & HTML Matrix (`js/charts.js`) | Rounded-top vertical bars, horizontal comparison bars, lollipop charts, 2x4 heatmap matrix, and tenure sparkline |
| Data & Audit | `hr_attrition_clean.csv`, DataCare Web, SQL | Cleaned 1,470-row dataset, external data-cleaning audit, and 6 documented SQL reference queries |
| Hosting | Vercel (Static) | Zero-build static deployment directly from the `main` branch |

<br>

## Documentation

### Core features

| Area | What it does |
| --- | --- |
| Overview (Tab 1) | Displays 4 aligned KPI cards (16.12% global attrition, 1,233 active employees, $6,503 average monthly income, 30.53% vs 10.44% overtime), a 3-mode bar chart (Department, Tenure, Age), a tenure trend curve (<2 years at 34.88%), a 9-role risk table (Sales Representative at 39.76%), and an age risk profile (<25 at 39.18%). |
| Attrition Drivers (Tab 2) | Compares OverTime Yes vs No with a horizontal bar chart, maps OverTime x Work-Life Balance (1-4) in a 2x4 heatmap highlighting the 45.45% WLB 1 + OverTime hotspot, and plots JobSatisfaction (lollipop) and MaritalStatus (horizontal bar) against the overall average. |
| Compensation (Tab 3) | Contrasts active vs resigning average pay ($6,833 vs $4,787, ~30% gap), Performance Rating 3 vs 4 (highlighting R&D Rating 4 at 16.67% vs Rating 3 at 13.29%), 4 monthly income bands, switchable Job Level / Stock Option lollipop charts, PercentSalaryHike brackets, and Rating 3 vs 4 by department. |
| Recommendations (Tab 4) | Presents 5 operational HR actions in a 2-column grid; each card jumps to its supporting chart, table row, or KPI card with automatic filter application and a Reset toast. |
| SQL & Method (Tab 5) | Documents the 3-stage audit workflow (Data Cleaning via DataCare web, SQL Validation, HR Reporting), dataset source and license terms, and 6 switchable SQL queries with copy-to-clipboard feedback. |
| Global Controls & Themes | Applies Department, JobRole, Gender, and OverTime filters across all tabs with active filter chips and Reset, toggles ID/EN UI labels without altering raw CSV values, and switches between warm cream light mode and soft dark mode. |

### Key optimizations

- **Zero runtime dependencies:** No chart frameworks, CSS preprocessors, or bundlers are required; all SVG charts and CSV parsing run natively in the browser.
- **Offline `file://` resilience:** Fetches `hr_attrition_clean.csv` over HTTP when hosted and falls back automatically to `data/hr_attrition_fallback.js` when `index.html` is opened directly from disk.
- **FOUC-free theming:** Reads persisted `color-scheme` inline in `<head>` before first paint and uses native CSS `light-dark()` tokens mapped to `<meta name="color-scheme">` with cross-tab `storage` sync.
- **NaN-safe empty-state handling:** All averages, ratios, and percentages guard against division by zero so impossible filter combinations (such as `Human Resources` + `Sales Executive`) display clean zero states instead of `NaN`.

### Data source & license

- **Original dataset:** IBM HR Analytics Employee Attrition & Performance (`WA_Fn-UseC_-HR-Employee-Attrition.csv`, 1,470 rows, 35 initial columns) obtained via Kaggle.
- **Cleaned dataset:** `hr_attrition_clean.csv` (1,470 rows, 32 columns, 0 missing values; constant columns `EmployeeCount`, `Over18`, and `StandardHours` removed) audited using the [DataCare web tool](https://data-care.vercel.app).
- **License note:** The Apache 2.0 license on the reference Kaggle notebook applies only to the code/notebook, separate from the underlying dataset terms.

### Scope & limitations

| Handled automatically | Left for manual review |
| --- | --- |
| Live filtering and KPI recalculation across 1,470 records | Causal validation (correlation in historical data does not prove cause) |
| Cohort grouping for Age, Tenure, Income bands, and Salary Hike | Small-sample caution on narrow slices (e.g., WLB 1 + OverTime has `n=22`) |
| Bilingual UI translation (ID/EN) while keeping raw CSV values intact | Policy design, budget approval, and exit-interview follow-ups by HR |
| Zero-row fallback messaging and NaN prevention | Connecting to a live HRIS database or updating the CSV for future periods |

<br>

## Project Structure

```text
hr-attrition-dashboard/
├── index.html                        # App shell, 5-tab layout, filters, and semantic tables
├── css/
│   └── styles.css                    # Warm cream / soft dark tokens, bento grid, heatmap, responsive rules
├── js/                               # Modular client-side scripts (see full list below)
├── data/                             # Verbatim CSV fallback for offline file:// usage
├── assets/
│   ├── logo.svg                      # Brand mark used in documentation
│   └── previews/                     # Dashboard screenshots (01 to 04)
├── hr_attrition_clean.csv            # Cleaned 1,470-row HR dataset (32 columns)
├── hr_attrition_sql_analysis.ipynb   # Companion SQL verification notebook
└── README.md
```

<details>
<summary>View all files inside <code>js/</code> and <code>data/</code></summary>

```text
js/
├── app.js                            # Tab state, theme/language toggles, global filters, evidence linking, SQL copy
├── charts.js                         # Custom SVG renderers (vertical/horizontal bars, lollipop, grouped bar, sparkline, 2x4 heatmap)
├── data.js                           # RFC-4180 CSV parser, filter engine, KPI and cohort aggregators
└── i18n.js                           # Symmetric ID/EN UI dictionary, number formatters, and 6 SQL query snippets

data/
└── hr_attrition_fallback.js          # Auto-generated verbatim string copy of hr_attrition_clean.csv for file:// fallback
```

</details>

<br>

## Local Setup

**Prerequisites:** Any modern browser. Node.js 18+ or Python 3 is optional if you prefer running a local HTTP server (no `package.json`, dependency install, or build step is needed).

```bash
# 1. Clone the repository
git clone https://github.com/naearthh/hr-attrition-dashboard.git
cd hr-attrition-dashboard

# 2. Start a local static server (pick one)
npx serve .
# or: python -m http.server 8000

# 3. Production build
# None required: deploy the repository root directly as static files (e.g. Vercel).
```

> **Offline option:** You can also double-click `index.html` directly from your file manager; when `fetch()` is blocked under `file://`, the app loads the verbatim dataset from `data/hr_attrition_fallback.js` automatically.

<br>

## FAQ

**Where does the data come from, and what license applies?**
The dashboard uses the IBM HR Analytics Employee Attrition & Performance dataset (`WA_Fn-UseC_-HR-Employee-Attrition.csv`, 1,470 rows, 35 initial columns) via Kaggle, cleaned to 32 columns in `hr_attrition_clean.csv` using the DataCare web tool. The Apache 2.0 license on the reference notebook applies only to code/notebook materials and is separate from the underlying dataset terms.

**Why do dropdown options like `Sales Representative`, `Female`, and `Yes` stay in English when Indonesian (ID) mode is active?**
Only interface chrome (headings, tabs, filter labels, chart descriptions, and recommendations) is translated. Raw dataset values from `hr_attrition_clean.csv` remain untouched so filter chips and queries match the underlying CSV schema accurately.

**Why was this built with vanilla JavaScript and custom SVG instead of a charting library or framework?**
Keeping zero runtime dependencies makes the dashboard fast to load, straightforward to audit, and immune to CDN outages, while allowing SVG charts to read CSS `light-dark()` tokens directly when switching themes.

<hr>

<p align="center">
  <em>Built to make workforce attrition patterns clear to read and easy to verify.<br />Static dataset analysis for HR portfolio and operational reporting exploration.</em>
</p>
