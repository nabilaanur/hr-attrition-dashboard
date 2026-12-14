/* ==========================================================================
   CSV Parser, Dataset Loader, Global Filter Engine & Metric Aggregators
   Guaranteed NaN-free numeric computation directly from hr_attrition_clean.csv
   ========================================================================== */
(function () {
  const NUMERIC_FIELDS = new Set([
    'EmployeeNumber',
    'Age',
    'DailyRate',
    'DistanceFromHome',
    'Education',
    'EnvironmentSatisfaction',
    'HourlyRate',
    'JobInvolvement',
    'JobLevel',
    'JobSatisfaction',
    'MonthlyIncome',
    'MonthlyRate',
    'NumCompaniesWorked',
    'PercentSalaryHike',
    'PerformanceRating',
    'RelationshipSatisfaction',
    'StockOptionLevel',
    'TotalWorkingYears',
    'TrainingTimesLastYear',
    'WorkLifeBalance',
    'YearsAtCompany',
    'YearsInCurrentRole',
    'YearsSinceLastPromotion',
    'YearsWithCurrManager'
  ]);

  const AGE_BUCKETS = [
    { key: '<25', test: (age) => age < 25 },
    { key: '25-34', test: (age) => age >= 25 && age <= 34 },
    { key: '35-44', test: (age) => age >= 35 && age <= 44 },
    { key: '45+', test: (age) => age >= 45 }
  ];

  const TENURE_BUCKETS = [
    { key: '<2', test: (yrs) => yrs < 2 },
    { key: '2-5', test: (yrs) => yrs >= 2 && yrs <= 5 },
    { key: '6-10', test: (yrs) => yrs >= 6 && yrs <= 10 },
    { key: '>10', test: (yrs) => yrs > 10 }
  ];

  const DEPARTMENT_ORDER = ['Sales', 'Human Resources', 'Research & Development'];

  function parseCSV(rawText) {
    if (typeof rawText !== 'string' || !rawText.trim()) return [];
    const text = rawText.replace(/^\uFEFF/, '');
    const rows = [];
    let currentRow = [];
    let currentField = '';
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const next = text[i + 1];

      if (inQuotes) {
        if (ch === '"' && next === '"') {
          currentField += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          currentField += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === ',') {
          currentRow.push(currentField.trim());
          currentField = '';
        } else if (ch === '\r' && next === '\n') {
          currentRow.push(currentField.trim());
          if (currentRow.some((cell) => cell !== '')) rows.push(currentRow);
          currentRow = [];
          currentField = '';
          i++;
        } else if (ch === '\n' || ch === '\r') {
          currentRow.push(currentField.trim());
          if (currentRow.some((cell) => cell !== '')) rows.push(currentRow);
          currentRow = [];
          currentField = '';
        } else {
          currentField += ch;
        }
      }
    }

    if (currentField.length > 0 || currentRow.length > 0) {
      currentRow.push(currentField.trim());
      if (currentRow.some((cell) => cell !== '')) rows.push(currentRow);
    }

    if (rows.length < 2) return [];

    const headers = rows[0];
    const records = [];

    for (let r = 1; r < rows.length; r++) {
      const cols = rows[r];
      if (cols.length < headers.length) continue;

      const record = {};
      for (let c = 0; c < headers.length; c++) {
        const key = headers[c];
        const rawVal = cols[c] ?? '';
        if (NUMERIC_FIELDS.has(key)) {
          const parsed = Number(rawVal);
          record[key] = rawVal !== '' && Number.isFinite(parsed) ? parsed : null;
        } else {
          record[key] = rawVal;
        }
      }
      records.push(record);
    }

    return records;
  }

  async function loadDataset() {
    try {
      const response = await fetch('./hr_attrition_clean.csv', { cache: 'no-store' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const text = await response.text();
      const rows = parseCSV(text);
      if (rows.length > 0) {
        return { rows, source: 'live-csv' };
      }
      throw new Error('Parsed CSV had 0 rows');
    } catch (err) {
      if (typeof window.__HR_CSV_FALLBACK__ === 'string' && window.__HR_CSV_FALLBACK__.length > 0) {
        const rows = parseCSV(window.__HR_CSV_FALLBACK__);
        return { rows, source: 'fallback-csv' };
      }
      throw err;
    }
  }

  function filterRows(rows, filters) {
    return rows.filter((row) => {
      if (filters.department !== 'All' && row.Department !== filters.department) return false;
      if (filters.jobRole !== 'All' && row.JobRole !== filters.jobRole) return false;
      if (filters.gender !== 'All' && row.Gender !== filters.gender) return false;
      if (filters.overTime !== 'All' && row.OverTime !== filters.overTime) return false;
      return true;
    });
  }

  function computeKPIs(filteredRows, allRows) {
    const total = filteredRows.length;
    let active = 0;
    let attrition = 0;
    let incomeSum = 0;
    let incomeCount = 0;
    let activeIncSum = 0;
    let activeIncCount = 0;
    let attrIncSum = 0;
    let attrIncCount = 0;

    for (let i = 0; i < filteredRows.length; i++) {
      const r = filteredRows[i];
      const isAttr = r.Attrition === 'Yes';
      if (isAttr) attrition++;
      else active++;

      if (typeof r.MonthlyIncome === 'number' && Number.isFinite(r.MonthlyIncome)) {
        incomeSum += r.MonthlyIncome;
        incomeCount++;
        if (isAttr) {
          attrIncSum += r.MonthlyIncome;
          attrIncCount++;
        } else {
          activeIncSum += r.MonthlyIncome;
          activeIncCount++;
        }
      }
    }

    const totalAll = allRows.length;
    let allAttrition = 0;
    for (let i = 0; i < totalAll; i++) {
      if (allRows[i].Attrition === 'Yes') allAttrition++;
    }

    const baselineRate = totalAll > 0 ? (allAttrition / totalAll) * 100 : 0;
    const attritionRate = total > 0 ? (attrition / total) * 100 : 0;
    const retentionRate = total > 0 ? (active / total) * 100 : 0;
    const avgMonthlyIncome = incomeCount > 0 ? incomeSum / incomeCount : 0;
    const avgIncomeActive = activeIncCount > 0 ? activeIncSum / activeIncCount : 0;
    const avgIncomeAttrition = attrIncCount > 0 ? attrIncSum / attrIncCount : 0;
    const shareOfOrg = totalAll > 0 ? (total / totalAll) * 100 : 0;

    return {
      total,
      totalAll,
      active,
      attrition,
      attritionRate,
      retentionRate,
      baselineRate,
      rateDiff: attritionRate - baselineRate,
      avgMonthlyIncome,
      avgIncomeActive,
      avgIncomeAttrition,
      shareOfOrg
    };
  }

  function computeByDepartment(rows) {
    const map = new Map();
    for (const dept of DEPARTMENT_ORDER) {
      map.set(dept, { label: dept, total: 0, active: 0, attrition: 0, incomeSum: 0, incomeCount: 0 });
    }

    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      const dept = r.Department || 'Unknown';
      if (!map.has(dept)) {
        map.set(dept, { label: dept, total: 0, active: 0, attrition: 0, incomeSum: 0, incomeCount: 0 });
      }
      const bucket = map.get(dept);
      bucket.total++;
      if (r.Attrition === 'Yes') bucket.attrition++;
      else bucket.active++;
      if (typeof r.MonthlyIncome === 'number' && Number.isFinite(r.MonthlyIncome)) {
        bucket.incomeSum += r.MonthlyIncome;
        bucket.incomeCount++;
      }
    }

    const result = [];
    for (const item of map.values()) {
      if (item.total === 0) continue;
      result.push({
        key: item.label,
        label: item.label,
        shortLabel:
          item.label === 'Research & Development'
            ? 'R&D'
            : item.label === 'Human Resources'
              ? 'HR'
              : item.label,
        group: 'department',
        total: item.total,
        active: item.active,
        attrition: item.attrition,
        rate: (item.attrition / item.total) * 100,
        avgIncome: item.incomeCount > 0 ? item.incomeSum / item.incomeCount : 0
      });
    }

    result.sort((a, b) => b.rate - a.rate || b.attrition - a.attrition);
    return result;
  }

  function computeByJobRole(rows) {
    const map = new Map();

    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      const role = r.JobRole || 'Unknown';
      if (!map.has(role)) {
        map.set(role, {
          label: role,
          departments: new Set(),
          total: 0,
          active: 0,
          attrition: 0,
          incomeSum: 0,
          incomeCount: 0
        });
      }
      const bucket = map.get(role);
      if (r.Department) bucket.departments.add(r.Department);
      bucket.total++;
      if (r.Attrition === 'Yes') bucket.attrition++;
      else bucket.active++;
      if (typeof r.MonthlyIncome === 'number' && Number.isFinite(r.MonthlyIncome)) {
        bucket.incomeSum += r.MonthlyIncome;
        bucket.incomeCount++;
      }
    }

    const result = [];
    for (const item of map.values()) {
      if (item.total === 0) continue;
      const depts = Array.from(item.departments);
      const deptLabel = depts.length === 1 ? depts[0] : 'Multi-Dept';
      const rate = (item.attrition / item.total) * 100;
      const riskLevel = rate >= 20 ? 'high' : rate >= 10 ? 'medium' : 'low';

      result.push({
        key: item.label,
        label: item.label,
        department: deptLabel,
        total: item.total,
        active: item.active,
        attrition: item.attrition,
        rate,
        riskLevel,
        avgIncome: item.incomeCount > 0 ? item.incomeSum / item.incomeCount : 0
      });
    }

    result.sort((a, b) => b.rate - a.rate || b.attrition - a.attrition || a.label.localeCompare(b.label));
    return result;
  }

  function computeGroupedBuckets(rows, field, bucketDefs, groupName) {
    const buckets = bucketDefs.map((def) => ({
      key: def.key,
      test: def.test,
      total: 0,
      active: 0,
      attrition: 0,
      incomeSum: 0,
      incomeCount: 0
    }));

    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      const val = r[field];
      if (typeof val !== 'number' || !Number.isFinite(val)) continue;
      for (let b = 0; b < buckets.length; b++) {
        if (buckets[b].test(val)) {
          buckets[b].total++;
          if (r.Attrition === 'Yes') buckets[b].attrition++;
          else buckets[b].active++;
          if (typeof r.MonthlyIncome === 'number' && Number.isFinite(r.MonthlyIncome)) {
            buckets[b].incomeSum += r.MonthlyIncome;
            buckets[b].incomeCount++;
          }
          break;
        }
      }
    }

    return buckets.map((b) => ({
      key: b.key,
      group: groupName,
      total: b.total,
      active: b.active,
      attrition: b.attrition,
      rate: b.total > 0 ? (b.attrition / b.total) * 100 : 0,
      avgIncome: b.incomeCount > 0 ? b.incomeSum / b.incomeCount : 0
    }));
  }

  function computeAgeGroups(rows) {
    return computeGroupedBuckets(rows, 'Age', AGE_BUCKETS, 'age');
  }

  function computeTenureGroups(rows) {
    return computeGroupedBuckets(rows, 'YearsAtCompany', TENURE_BUCKETS, 'tenure');
  }

  function computeOvertimeImpact(rows) {
    let yesTotal = 0;
    let yesAttr = 0;
    let noTotal = 0;
    let noAttr = 0;
    let wlb1Total = 0;
    let wlb1Attr = 0;
    let wlb1OtTotal = 0;
    let wlb1OtAttr = 0;

    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      const isAttr = r.Attrition === 'Yes';
      if (r.OverTime === 'Yes') {
        yesTotal++;
        if (isAttr) yesAttr++;
      } else if (r.OverTime === 'No') {
        noTotal++;
        if (isAttr) noAttr++;
      }
      if (r.WorkLifeBalance === 1) {
        wlb1Total++;
        if (isAttr) wlb1Attr++;
        if (r.OverTime === 'Yes') {
          wlb1OtTotal++;
          if (isAttr) wlb1OtAttr++;
        }
      }
    }

    const yesRate = yesTotal > 0 ? (yesAttr / yesTotal) * 100 : 0;
    const noRate = noTotal > 0 ? (noAttr / noTotal) * 100 : 0;
    const wlb1Rate = wlb1Total > 0 ? (wlb1Attr / wlb1Total) * 100 : 0;
    const wlb1OtRate = wlb1OtTotal > 0 ? (wlb1OtAttr / wlb1OtTotal) * 100 : 0;

    return {
      yes: { total: yesTotal, attrition: yesAttr, rate: yesRate },
      no: { total: noTotal, attrition: noAttr, rate: noRate },
      wlb1: { total: wlb1Total, attrition: wlb1Attr, rate: wlb1Rate },
      wlb1Overtime: { total: wlb1OtTotal, attrition: wlb1OtAttr, rate: wlb1OtRate },
      multiplier: noRate > 0 ? yesRate / noRate : 0
    };
  }

    /* ------------------------------------------------------------------
     Agregasi generik dan fungsi khusus Tab Pemicu Resign & Rekomendasi
     ------------------------------------------------------------------ */
  function aggregate(rows) {
    let attrition = 0;
    let incomeSum = 0;
    let incomeCount = 0;
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      if (r.Attrition === 'Yes') attrition++;
      if (typeof r.MonthlyIncome === 'number' && Number.isFinite(r.MonthlyIncome)) {
        incomeSum += r.MonthlyIncome;
        incomeCount++;
      }
    }
    const total = rows.length;
    return {
      total,
      active: total - attrition,
      attrition,
      rate: total > 0 ? (attrition / total) * 100 : 0,
      avgIncome: incomeCount > 0 ? incomeSum / incomeCount : 0
    };
  }

  function computeByField(rows, field, values, groupName) {
    return values.map((v) => ({
      key: String(v),
      group: groupName,
      ...aggregate(rows.filter((r) => r[field] === v))
    }));
  }

  function computeOvertimeSplit(rows) {
    const yes = aggregate(rows.filter((r) => r.OverTime === 'Yes'));
    const no = aggregate(rows.filter((r) => r.OverTime === 'No'));
    const hotspot = aggregate(rows.filter((r) => r.OverTime === 'Yes' && r.WorkLifeBalance === 1));
    return {
      all: aggregate(rows),
      yes,
      no,
      hotspot,
      multiplier: no.rate > 0 ? yes.rate / no.rate : 0
    };
  }

  function computeOvertimeByWLB(rows) {
    return [1, 2, 3, 4].map((score) => {
      const sub = rows.filter((r) => r.WorkLifeBalance === score);
      return {
        key: String(score),
        yes: aggregate(sub.filter((r) => r.OverTime === 'Yes')),
        no: aggregate(sub.filter((r) => r.OverTime === 'No'))
      };
    });
  }

  // Fakta dasar untuk teks rekomendasi (selalu dari seluruh dataset, bukan dari filter)
  function computeRecommendationFacts(rows) {
    const ot = computeOvertimeSplit(rows);
    const sales = aggregate(rows.filter((r) => r.JobRole === 'Sales Representative'));
    const tenureLt2 = computeTenureGroups(rows).find((b) => b.key === '<2');
    const stay = aggregate(rows.filter((r) => r.Attrition === 'No'));
    const left = aggregate(rows.filter((r) => r.Attrition === 'Yes'));
    const rd = rows.filter((r) => r.Department === 'Research & Development');
    const rd4 = aggregate(rd.filter((r) => r.PerformanceRating === 4));
    const rd3 = aggregate(rd.filter((r) => r.PerformanceRating === 3));
    return {
      otYesRate: ot.yes.rate,
      otNoRate: ot.no.rate,
      hotspotRate: ot.hotspot.rate,
      salesRepRate: sales.rate,
      tenureLt2Rate: tenureLt2 ? tenureLt2.rate : 0,
      incomeStay: stay.avgIncome,
      incomeLeft: left.avgIncome,
      incomeGapPct: stay.avgIncome > 0 ? (1 - left.avgIncome / stay.avgIncome) * 100 : 0,
      rdRating4Rate: rd4.rate,
      rdRating3Rate: rd3.rate
    };
  }

  const INCOME_BUCKETS = [
    { key: '<3000', test: (v) => v < 3000 },
    { key: '3000-5000', test: (v) => v >= 3000 && v <= 5000 },
    { key: '5000-10000', test: (v) => v > 5000 && v <= 10000 },
    { key: '>10000', test: (v) => v > 10000 }
  ];

  const HIKE_BUCKETS = [
    { key: '11-14%', test: (v) => v >= 11 && v <= 14 },
    { key: '15-19%', test: (v) => v >= 15 && v <= 19 },
    { key: '20-25%', test: (v) => v >= 20 && v <= 25 }
  ];

  function computeIncomeBands(rows) {
    return computeGroupedBuckets(rows, 'MonthlyIncome', INCOME_BUCKETS, 'income');
  }

  function computeSalaryHikeBands(rows) {
    return computeGroupedBuckets(rows, 'PercentSalaryHike', HIKE_BUCKETS, 'hike');
  }

  function computePerformanceSummary(rows) {
    const r3 = aggregate(rows.filter((r) => r.PerformanceRating === 3));
    const r4 = aggregate(rows.filter((r) => r.PerformanceRating === 4));
    const rd = rows.filter((r) => r.Department === 'Research & Development');
    const rd3 = aggregate(rd.filter((r) => r.PerformanceRating === 3));
    const rd4 = aggregate(rd.filter((r) => r.PerformanceRating === 4));
    const byDepartment = DEPARTMENT_ORDER.map((dept) => {
      const sub = rows.filter((r) => r.Department === dept);
      return {
        key: dept,
        shortLabel: dept === 'Research & Development' ? 'R&D' : dept === 'Human Resources' ? 'HR' : dept,
        r3: aggregate(sub.filter((r) => r.PerformanceRating === 3)),
        r4: aggregate(sub.filter((r) => r.PerformanceRating === 4))
      };
    });
    return { r3, r4, rd3, rd4, byDepartment };
  }

  window.HR_DATA = {
    aggregate,
    computeByField,
    computeOvertimeSplit,
    computeOvertimeByWLB,
    computeIncomeBands,
    computeSalaryHikeBands,
    computePerformanceSummary,
    computeRecommendationFacts,
    parseCSV,
    loadDataset,
    filterRows,
    computeKPIs,
    computeByDepartment,
    computeByJobRole,
    computeAgeGroups,
    computeTenureGroups,
    computeOvertimeImpact
  };
})();
