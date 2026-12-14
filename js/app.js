/* ==========================================================================
   HR Attrition & Employee Performance Dashboard: App Controller
   5 tab: Ringkasan, Pemicu Resign, Kompensasi, Rekomendasi, SQL & Metode
   ========================================================================== */
(function () {
  const BASE_FILTERS = { department: 'All', jobRole: 'All', gender: 'All', overTime: 'All' };

  const state = {
    lang: 'id',
    allRows: [],
    facts: null,
    filters: { ...BASE_FILTERS },
    chartView: 'dept', // 'dept' | 'tenure' | 'age'
    compView: 'level', // 'level' | 'stock'
    activeSqlId: 'kpi',
    activeTabId: 'tab-overview',
    activeRecId: null,
    highlightedBarKey: null,
    highlightedRoleKey: null
  };

  // Singkatan departemen untuk tabel (nilai CSV tetap, hanya diringkas)
  function shortDept(name) {
    if (name === 'Research & Development') return 'R&D';
    if (name === 'Human Resources') return 'HR';
    return name;
  }

  let toastTimer = null;
  let barHighlightTimer = null;
  let roleHighlightTimer = null;

  function storageGet(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function storageSet(key, val) {
    try {
      localStorage.setItem(key, val);
    } catch {
      // Tetap berjalan di memori jika penyimpanan diblokir
    }
  }

  function storageRemove(key) {
    try {
      localStorage.removeItem(key);
    } catch {
      // Abaikan
    }
  }

  /* ------------------------------------------------------------------------
     Dark Mode Toggle (protokol dua-state modern-web-guidance)
     ------------------------------------------------------------------------ */
  function setupThemeToggle() {
    const meta = document.querySelector('meta[name="color-scheme"]');
    const toggleBtn = document.getElementById('theme-toggle');
    if (!meta || !toggleBtn) return;

    const mq = window.matchMedia('(prefers-color-scheme: dark)');

    function getSystemScheme() {
      return mq.matches ? 'dark' : 'light';
    }

    function getStoredScheme() {
      const stored = storageGet('color-scheme');
      return stored === 'light' || stored === 'dark' ? stored : null;
    }

    function applyMetaScheme(stored) {
      meta.content = stored || 'light dark';
    }

    toggleBtn.addEventListener('click', () => {
      const currentMeta = meta.content;
      const rendered =
        currentMeta === 'dark' || currentMeta === 'light' ? currentMeta : getSystemScheme();
      const target = rendered === 'dark' ? 'light' : 'dark';
      const system = getSystemScheme();

      if (target !== system) {
        storageSet('color-scheme', target);
        applyMetaScheme(target);
      } else {
        storageRemove('color-scheme');
        applyMetaScheme(null);
      }
    });

    window.addEventListener('storage', (evt) => {
      if (evt.key === 'color-scheme') applyMetaScheme(getStoredScheme());
    });
  }

  /* ------------------------------------------------------------------------
     Navigasi 5 tab + sidebar ikon yang tersinkron
     ------------------------------------------------------------------------ */
  let activateTabById = () => {};

  function setupTabs() {
    const tablist = document.getElementById('dashboard-tablist');
    if (!tablist) return;

    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
    const panels = tabs.map((tab) => document.getElementById(tab.dataset.panel)).filter(Boolean);
    const railTabBtns = Array.from(document.querySelectorAll('[data-rail-tab]'));
    const hasNativeFocusgroup = Object.hasOwn(HTMLElement.prototype, 'focusGroup');

    function selectTab(targetTab, { moveFocus = false } = {}) {
      if (!targetTab) return;
      state.activeTabId = targetTab.id;

      tabs.forEach((tab) => {
        const isSelected = tab === targetTab;
        tab.setAttribute('aria-selected', String(isSelected));
        tab.toggleAttribute('focusgroupstart', isSelected);
        if (!hasNativeFocusgroup) tab.tabIndex = isSelected ? 0 : -1;
      });

      railTabBtns.forEach((btn) => {
        const isMatch = btn.dataset.railTab === targetTab.id;
        btn.classList.toggle('is-active', isMatch && targetTab.id !== 'tab-drivers');
        btn.classList.toggle('is-active-risk', isMatch && targetTab.id === 'tab-drivers');
        btn.setAttribute('aria-current', isMatch ? 'page' : 'false');
      });

      panels.forEach((panel) => {
        panel.hidden = panel.id === targetTab.dataset.panel ? false : 'until-found';
      });

      window.HR_CHARTS.hideTooltip();

      try {
        targetTab.scrollIntoView({ block: 'nearest', inline: 'nearest', container: 'nearest' });
      } catch {
        targetTab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }

      if (moveFocus) targetTab.focus();
    }

    activateTabById = (tabId, opts) => {
      const target = document.getElementById(tabId);
      if (target) selectTab(target, opts);
    };

    if (!hasNativeFocusgroup) {
      tabs.forEach((tab) => {
        tab.tabIndex = tab.getAttribute('aria-selected') === 'true' ? 0 : -1;
      });
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => selectTab(tab));
      tab.addEventListener('keydown', (evt) => {
        let nextIndex = null;
        if (evt.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
        else if (evt.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
        else if (evt.key === 'Home') nextIndex = 0;
        else if (evt.key === 'End') nextIndex = tabs.length - 1;

        if (nextIndex !== null) {
          evt.preventDefault();
          selectTab(tabs[nextIndex], { moveFocus: true });
        }
      });
    });

    railTabBtns.forEach((btn) => {
      btn.addEventListener('click', () => activateTabById(btn.dataset.railTab));
    });

    panels.forEach((panel) => {
      panel.addEventListener('beforematch', () => {
        const owningTab = tabs.find((t) => t.dataset.panel === panel.id);
        if (owningTab) selectTab(owningTab);
      });
    });

    document.querySelectorAll('.back-to-overview').forEach((btn) => {
      btn.addEventListener('click', () => activateTabById('tab-overview', { moveFocus: true }));
    });

    const viewSqlBtn = document.getElementById('btn-view-sql');
    if (viewSqlBtn) {
      viewSqlBtn.addEventListener('click', () => activateTabById('tab-methodology', { moveFocus: true }));
    }

    const gotoRecsBtn = document.getElementById('btn-goto-recs');
    if (gotoRecsBtn) {
      gotoRecsBtn.addEventListener('click', () => activateTabById('tab-recommendations', { moveFocus: true }));
    }

    if (!CSS.supports('animation-timeline', 'scroll()') && tabs.length >= 2) {
      const first = tabs[0];
      const last = tabs[tabs.length - 1];
      const observer = new IntersectionObserver(
        (entries) => {
          for (const { target, intersectionRatio } of entries) {
            tablist.classList.toggle(target === first ? 'more-start' : 'more-end', intersectionRatio < 1);
          }
        },
        { root: tablist, threshold: 1, rootMargin: '1px' }
      );
      observer.observe(first);
      observer.observe(last);
    }
  }

  /* ------------------------------------------------------------------------
     Bilingual UI
     ------------------------------------------------------------------------ */
  function applyStaticTranslations() {
    const lang = state.lang;
    const { t } = window.HR_I18N;
    document.documentElement.lang = lang;
    document.title = t(lang, 'pageTitle');

    document.querySelectorAll('[data-i18n]').forEach((node) => {
      const translated = t(lang, node.getAttribute('data-i18n'));
      if (typeof translated === 'string') node.textContent = translated;
    });

    document.querySelectorAll('[data-i18n-aria]').forEach((node) => {
      const translated = t(lang, node.getAttribute('data-i18n-aria'));
      if (typeof translated === 'string') {
        node.setAttribute('aria-label', translated);
        if (node.hasAttribute('title')) node.setAttribute('title', translated);
      }
    });

    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang));
    });

    const table = document.getElementById('jobrole-risk-table');
    if (table) {
      table.style.setProperty('--label-1', `"${t(lang, 'colJobRole')}"`);
      table.style.setProperty('--label-2', `"${t(lang, 'colDepartment')}"`);
      table.style.setProperty('--label-3', `"${t(lang, 'colHeadcount')}"`);
      table.style.setProperty('--label-4', `"${t(lang, 'colAttritionPct')}"`);
      table.style.setProperty('--label-5', `"${t(lang, 'colStatus')}"`);
    }

    const toast = document.getElementById('evidence-toast');
    if (toast && !toast.hidden && state.activeRecId) {
      const rec = (window.HR_I18N.TRANSLATIONS[lang].recList || []).find((r) => r.id === state.activeRecId);
      const msgEl = document.getElementById('evidence-toast-msg');
      if (rec && msgEl) msgEl.textContent = rec.toast;
    }
  }

  function setupLanguageToggle() {
    const saved = storageGet('hr-lang');
    if (saved === 'id' || saved === 'en') state.lang = saved;

    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextLang = btn.dataset.lang;
        if (nextLang !== 'id' && nextLang !== 'en') return;
        if (nextLang === state.lang) return;
        state.lang = nextLang;
        storageSet('hr-lang', nextLang);
        applyStaticTranslations();
        renderDashboard();
      });
    });

    applyStaticTranslations();
  }

  /* ------------------------------------------------------------------------
     Toast & highlight sementara 2,5 detik
     ------------------------------------------------------------------------ */
  function hideToast() {
    const toast = document.getElementById('evidence-toast');
    if (toast) toast.hidden = true;
    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
  }

  function showToast(message) {
    const toast = document.getElementById('evidence-toast');
    const msgEl = document.getElementById('evidence-toast-msg');
    if (!toast || !msgEl) return;

    msgEl.textContent = message;
    toast.hidden = false;

    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
      toastTimer = null;
    }, 8000);
  }

  function flashElementHighlight(elementId, tone = 'risk') {
    const target = document.getElementById(elementId);
    if (!target) return;

    const cls = tone === 'forest' ? 'evidence-highlight-forest' : 'evidence-highlight-risk';
    target.classList.remove('evidence-highlight-risk', 'evidence-highlight-forest');
    void target.offsetWidth; // ulang animasi bila diklik berturut-turut
    target.classList.add(cls);

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'center' });

    setTimeout(() => target.classList.remove(cls), 2600);
  }

  function setChartView(view) {
    if (!['dept', 'tenure', 'age'].includes(view)) return;
    state.chartView = view;
    document.querySelectorAll('[data-chart-view]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.chartView === view));
    });
  }

  /* ------------------------------------------------------------------------
     Filter Global + pintasan sidebar
     ------------------------------------------------------------------------ */
  function syncFilterControlsFromState() {
    const map = {
      'filter-department': state.filters.department,
      'filter-jobrole': state.filters.jobRole,
      'filter-gender': state.filters.gender,
      'filter-overtime': state.filters.overTime
    };

    for (const [id, val] of Object.entries(map)) {
      const select = document.getElementById(id);
      if (!select) continue;
      select.value = val;
      select.classList.toggle('is-filtered', val !== 'All');
    }

    const railOt = document.getElementById('rail-filter-overtime');
    if (railOt) railOt.setAttribute('aria-pressed', String(state.filters.overTime === 'Yes'));

    const railSales = document.getElementById('rail-filter-salesrep');
    if (railSales) railSales.setAttribute('aria-pressed', String(state.filters.jobRole === 'Sales Representative'));
  }

  function getActiveFiltersList() {
    const { t } = window.HR_I18N;
    const lang = state.lang;
    const list = [];
    if (state.filters.department !== 'All') {
      list.push({ field: 'department', label: `${t(lang, 'chipDepartment')}: ${state.filters.department}` });
    }
    if (state.filters.jobRole !== 'All') {
      list.push({ field: 'jobRole', label: `${t(lang, 'chipJobRole')}: ${state.filters.jobRole}` });
    }
    if (state.filters.gender !== 'All') {
      list.push({ field: 'gender', label: `${t(lang, 'chipGender')}: ${state.filters.gender}` });
    }
    if (state.filters.overTime !== 'All') {
      list.push({ field: 'overTime', label: `${t(lang, 'chipOverTime')}: ${state.filters.overTime}` });
    }
    return list;
  }

  function resetAllFilters({ resetChart = false } = {}) {
    state.filters = { ...BASE_FILTERS };
    state.activeRecId = null;
    state.highlightedBarKey = null;
    state.highlightedRoleKey = null;
    if (resetChart) setChartView('dept');
    hideToast();
    syncFilterControlsFromState();
    renderDashboard();
  }

  function setupFilters() {
    const bindings = [
      { id: 'filter-department', key: 'department' },
      { id: 'filter-jobrole', key: 'jobRole' },
      { id: 'filter-gender', key: 'gender' },
      { id: 'filter-overtime', key: 'overTime' }
    ];

    bindings.forEach(({ id, key }) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('change', () => {
        state.filters[key] = el.value;
        state.activeRecId = null;
        syncFilterControlsFromState();
        renderDashboard();
      });
    });

    const resetBtn = document.getElementById('reset-filters-btn');
    if (resetBtn) resetBtn.addEventListener('click', () => resetAllFilters({ resetChart: false }));

    const emptyResetBtn = document.getElementById('empty-reset-btn');
    if (emptyResetBtn) emptyResetBtn.addEventListener('click', () => resetAllFilters({ resetChart: false }));

    const railReset = document.getElementById('rail-reset-btn');
    if (railReset) railReset.addEventListener('click', () => resetAllFilters({ resetChart: true }));

    const toastReset = document.getElementById('evidence-toast-reset');
    if (toastReset) toastReset.addEventListener('click', () => resetAllFilters({ resetChart: true }));

    const toastClose = document.getElementById('evidence-toast-close');
    if (toastClose) toastClose.addEventListener('click', hideToast);

    const railOt = document.getElementById('rail-filter-overtime');
    if (railOt) {
      railOt.addEventListener('click', () => {
        state.filters.overTime = state.filters.overTime === 'Yes' ? 'All' : 'Yes';
        state.activeRecId = null;
        syncFilterControlsFromState();
        renderDashboard();
      });
    }

    const railSales = document.getElementById('rail-filter-salesrep');
    if (railSales) {
      railSales.addEventListener('click', () => {
        state.filters.jobRole = state.filters.jobRole === 'Sales Representative' ? 'All' : 'Sales Representative';
        state.activeRecId = null;
        activateTabById('tab-overview');
        syncFilterControlsFromState();
        renderDashboard();
      });
    }

    document.querySelectorAll('[data-chart-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setChartView(btn.dataset.chartView);
        renderDashboard();
      });
    });

    document.querySelectorAll('[data-comp-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const view = btn.dataset.compView;
        if (view !== 'level' && view !== 'stock') return;
        state.compView = view;
        document.querySelectorAll('[data-comp-view]').forEach((b) => {
          b.setAttribute('aria-pressed', String(b.dataset.compView === view));
        });
        renderDashboard();
      });
    });
  }

  /* ------------------------------------------------------------------------
     Rekomendasi (Tab 4): klik membuka bukti di Tab 1 atau Tab 2
     ------------------------------------------------------------------------ */
  function handleRecommendationClick(rec) {
    if (barHighlightTimer) clearTimeout(barHighlightTimer);
    if (roleHighlightTimer) clearTimeout(roleHighlightTimer);

    state.activeRecId = rec.id;
    state.highlightedBarKey = null;
    state.highlightedRoleKey = null;
    state.filters = { ...BASE_FILTERS };

    let targetTab = 'tab-overview';
    let targetId = null;

    if (rec.id === 'overtime') {
      state.filters.overTime = 'Yes';
      targetTab = 'tab-drivers';
      targetId = 'drv-overtime-compare';
    } else if (rec.id === 'sales') {
      state.filters.jobRole = 'Sales Representative';
      state.highlightedRoleKey = 'Sales Representative';
      targetId = 'table-jobrole';
      roleHighlightTimer = setTimeout(() => {
        state.highlightedRoleKey = null;
      }, 2600);
    } else if (rec.id === 'onboarding') {
      setChartView('tenure');
      state.highlightedBarKey = '<2';
      targetId = 'chart-main';
      barHighlightTimer = setTimeout(() => {
        state.highlightedBarKey = null;
      }, 2600);
    } else if (rec.id === 'compensation') {
      targetId = 'kpi-income';
    } else if (rec.id === 'rd-top') {
      state.filters.department = 'Research & Development';
      setChartView('dept');
      state.highlightedBarKey = 'Research & Development';
      targetId = 'chart-main';
      barHighlightTimer = setTimeout(() => {
        state.highlightedBarKey = null;
      }, 2600);
    }

    activateTabById(targetTab);
    syncFilterControlsFromState();
    renderDashboard();
    if (targetId) flashElementHighlight(targetId, 'risk');
    showToast(rec.toast);
  }

  function setupRecommendationClicks() {
    const container = document.getElementById('hr-rec-list');
    if (!container) return;
    container.addEventListener('click', (evt) => {
      const btn = evt.target.closest('.rec-btn');
      if (!btn) return;
      const recs = window.HR_I18N.TRANSLATIONS[state.lang].recList || [];
      const rec = recs.find((r) => r.id === btn.dataset.recId);
      if (rec) handleRecommendationClick(rec);
    });
  }

  /* ------------------------------------------------------------------------
     Render: filter chips
     ------------------------------------------------------------------------ */
  function renderActiveChips() {
    const active = getActiveFiltersList();
    const resetBtn = document.getElementById('reset-filters-btn');
    const badge = document.getElementById('active-filter-count');
    const chipsWrap = document.getElementById('active-filter-chips');

    if (resetBtn) resetBtn.disabled = active.length === 0;
    if (badge) {
      badge.hidden = active.length === 0;
      badge.textContent = String(active.length);
    }

    if (!chipsWrap) return;
    chipsWrap.replaceChildren();
    chipsWrap.hidden = active.length === 0;

    active.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'filter-chip';
      btn.textContent = `${item.label} ×`;
      btn.addEventListener('click', () => {
        state.filters[item.field] = 'All';
        state.activeRecId = null;
        syncFilterControlsFromState();
        renderDashboard();
      });
      chipsWrap.appendChild(btn);
    });
  }

  /* ------------------------------------------------------------------------
     Render: Tab 1 (Ringkasan)
     ------------------------------------------------------------------------ */
  function renderRow1KPIs(kpis, otCompare) {
    const lang = state.lang;
    const { t, formatInt, formatPercent, formatDecimal, formatCurrency } = window.HR_I18N;
    const zeroPct = formatPercent(0, lang, 2);

    document.getElementById('kpi-attrition-rate').textContent = formatPercent(kpis.attritionRate, lang, 2);
    document.getElementById('kpi-attrition-sub').textContent = t(
      lang,
      'kpiRateSub',
      formatInt(kpis.attrition, lang),
      formatInt(kpis.total, lang)
    );

    document.getElementById('kpi-active-employees').textContent = formatInt(kpis.active, lang);
    document.getElementById('kpi-retention-badge').textContent = t(
      lang,
      'retentionBadge',
      formatPercent(kpis.retentionRate, lang, 1)
    );

    document.getElementById('kpi-avg-income').textContent =
      kpis.total > 0 ? formatCurrency(kpis.avgMonthlyIncome) : '$0';
    const incSub = document.getElementById('kpi-income-sub');
    if (kpis.total === 0) {
      incSub.textContent = t(lang, 'kpiNoData');
    } else {
      const actInc = kpis.active > 0 ? formatCurrency(kpis.avgIncomeActive) : '-';
      const attInc = kpis.attrition > 0 ? formatCurrency(kpis.avgIncomeAttrition) : '-';
      incSub.textContent = t(lang, 'kpiIncomeSub', actInc, attInc);
    }

    document.getElementById('kpi-ot-yes').textContent =
      otCompare.yes.total > 0 ? formatPercent(otCompare.yes.rate, lang, 2) : zeroPct;
    document.getElementById('kpi-ot-no').textContent =
      otCompare.no.total > 0 ? formatPercent(otCompare.no.rate, lang, 2) : zeroPct;

    const badgeEl = document.getElementById('kpi-overtime-badge');
    if (otCompare.yes.total > 0 && otCompare.no.total > 0 && otCompare.multiplier > 0) {
      badgeEl.hidden = false;
      badgeEl.textContent = t(lang, 'kpiOvertimeBadge', formatDecimal(otCompare.multiplier, lang, 1));
    } else {
      badgeEl.hidden = true;
    }

    const wlbRateStr =
      otCompare.wlb1Overtime.total > 0
        ? formatPercent(otCompare.wlb1Overtime.rate, lang, 2)
        : otCompare.wlb1.total > 0
          ? formatPercent(otCompare.wlb1.rate, lang, 2)
          : zeroPct;

    document.getElementById('kpi-overtime-sub').textContent =
      otCompare.yes.total + otCompare.no.total > 0
        ? t(
            lang,
            'kpiOvertimeSub',
            `${formatInt(otCompare.yes.attrition, lang)}/${formatInt(otCompare.yes.total, lang)}`,
            `${formatInt(otCompare.no.attrition, lang)}/${formatInt(otCompare.no.total, lang)}`,
            wlbRateStr
          )
        : t(lang, 'kpiNoData');
  }

  function renderQuickTenureTrend(tenureData) {
    const lang = state.lang;
    const { t, formatPercent } = window.HR_I18N;
    const tenureShort = window.HR_I18N.TRANSLATIONS[lang].tenureLabels;

    const nonEmpty = tenureData.filter((d) => d.total > 0);
    const peakEl = document.getElementById('quick-tenure-peak');
    const lowEl = document.getElementById('quick-tenure-low');
    const insightEl = document.getElementById('quick-tenure-insight');

    if (nonEmpty.length === 0) {
      peakEl.textContent = '-';
      lowEl.textContent = '-';
      if (insightEl) insightEl.textContent = t(lang, 'noChartData');
    } else {
      const peak = nonEmpty.reduce((a, b) => (b.rate > a.rate ? b : a), nonEmpty[0]);
      const low = nonEmpty.reduce((a, b) => (b.rate < a.rate ? b : a), nonEmpty[0]);
      const peakLbl = tenureShort[peak.key] || peak.key;
      const lowLbl = tenureShort[low.key] || low.key;
      peakEl.textContent = `${peakLbl} (${formatPercent(peak.rate, lang, 1)})`;
      lowEl.textContent = `${lowLbl} (${formatPercent(low.rate, lang, 1)})`;
      if (insightEl) {
        insightEl.textContent = t(
          lang,
          'quickTenureInsight',
          peakLbl,
          formatPercent(peak.rate, lang, 1),
          lowLbl,
          formatPercent(low.rate, lang, 1)
        );
      }
    }

    window.HR_CHARTS.renderSummarySparkline(document.getElementById('summary-sparkline'), tenureData, lang);
  }

  function renderJobRoleTable(roleData) {
    const tbody = document.getElementById('jobrole-table-body');
    if (!tbody) return;
    const lang = state.lang;
    const { t, formatInt, formatPercent } = window.HR_I18N;
    tbody.replaceChildren();

    if (!roleData || roleData.length === 0) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 5;
      td.className = 'chart-empty-inline';
      td.textContent = t(lang, 'noChartData');
      tr.appendChild(td);
      tbody.appendChild(tr);
      return;
    }

    roleData.forEach((role) => {
      const tr = document.createElement('tr');
      if (state.filters.jobRole === role.key) tr.classList.add('is-selected-row');
      if (state.highlightedRoleKey === role.key) tr.classList.add('row-evidence-highlight');
      tr.tabIndex = 0;

      const toggleRole = () => {
        state.filters.jobRole = state.filters.jobRole === role.key ? 'All' : role.key;
        state.activeRecId = null;
        syncFilterControlsFromState();
        renderDashboard();
      };
      tr.addEventListener('click', toggleRole);
      tr.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleRole();
        }
      });

      const thRole = document.createElement('th');
      thRole.scope = 'row';
      thRole.textContent = role.label;

      const tdDept = document.createElement('td');
      tdDept.className = 'dept-cell';
      tdDept.textContent = role.department === 'Multi-Dept' ? t(lang, 'multiDept') : shortDept(role.department);

      const tdHead = document.createElement('td');
      tdHead.className = 'num-col';
      tdHead.textContent = formatInt(role.total, lang);
      const sub = document.createElement('span');
      sub.className = 'headcount-sub';
      sub.textContent = `(${formatInt(role.attrition, lang)})`;
      tdHead.appendChild(sub);

      const tdRate = document.createElement('td');
      tdRate.className = `num-col rate-cell ${
        role.riskLevel === 'high' ? 'rate-high' : role.riskLevel === 'medium' ? 'rate-med' : 'rate-low'
      }`;
      tdRate.textContent = formatPercent(role.rate, lang, 2);

      const tdStatus = document.createElement('td');
      const badge = document.createElement('span');
      badge.className = `status-badge ${
        role.riskLevel === 'high' ? 'status-high' : role.riskLevel === 'medium' ? 'status-med' : 'status-low'
      }`;
      badge.textContent =
        role.riskLevel === 'high'
          ? t(lang, 'statusHigh')
          : role.riskLevel === 'medium'
            ? t(lang, 'statusMed')
            : t(lang, 'statusLow');
      tdStatus.appendChild(badge);

      tr.append(thRole, tdDept, tdHead, tdRate, tdStatus);
      tbody.appendChild(tr);
    });
  }

  function renderAgeRisk(ageData, threshold) {
    const list = document.getElementById('age-risk-list');
    const insightEl = document.getElementById('age-insight');
    if (!list || !insightEl) return;
    const lang = state.lang;
    const { t, formatInt, formatPercent, formatDecimal } = window.HR_I18N;
    const labels = window.HR_I18N.TRANSLATIONS[lang].ageLabels;
    list.replaceChildren();

    const hasData = ageData.some((d) => d.total > 0);
    if (!hasData) {
      insightEl.textContent = t(lang, 'noChartData');
      return;
    }

    const scaleMax = Math.max(...ageData.map((d) => d.rate), threshold, 1) * 1.08;

    ageData.forEach((d) => {
      const li = document.createElement('li');
      li.className = 'age-risk-row';

      const label = document.createElement('span');
      label.className = 'age-label';
      label.textContent = labels[d.key] || d.key;

      const track = document.createElement('div');
      track.className = 'age-track';
      const fill = document.createElement('div');
      const isRisk = d.rate >= threshold;
      fill.className = `age-fill ${isRisk ? 'age-fill-risk' : 'age-fill-safe'}`;
      fill.style.width = `${d.total > 0 ? Math.min(100, (d.rate / scaleMax) * 100).toFixed(1) : 0}%`;
      track.appendChild(fill);

      const stat = document.createElement('span');
      stat.className = 'age-stat';
      const val = document.createElement('strong');
      val.className = isRisk ? 'val-risk' : 'val-safe';
      val.textContent = d.total > 0 ? formatPercent(d.rate, lang, 1) : '-';
      const count = document.createElement('span');
      count.className = 'age-count';
      count.textContent = `(${formatInt(d.attrition, lang)}/${formatInt(d.total, lang)})`;
      stat.append(val, count);

      li.append(label, track, stat);
      list.appendChild(li);
    });

    const top = ageData
      .filter((d) => d.total > 0)
      .reduce((a, b) => (b.rate > a.rate ? b : a));
    const mult = threshold > 0 ? top.rate / threshold : 0;
    insightEl.textContent = t(
      lang,
      'ageInsight',
      labels[top.key] || top.key,
      formatInt(top.attrition, lang),
      formatInt(top.total, lang),
      formatDecimal(mult, lang, 1)
    );
  }

  /* ------------------------------------------------------------------------
     Render: Tab 2 (Pemicu Resign)
     ------------------------------------------------------------------------ */
  function setBar(id, ratePct) {
    const el = document.getElementById(id);
    if (el) el.style.width = `${Math.max(0, Math.min(100, ratePct)).toFixed(1)}%`;
  }

  function renderDrivers(filtered, otScopeRows, kpis) {
    const lang = state.lang;
    const { t, formatInt, formatPercent, formatDecimal } = window.HR_I18N;
    const { computeOvertimeSplit, computeOvertimeByWLB, computeByField } = window.HR_DATA;
    const split = computeOvertimeSplit(otScopeRows);

    const scopeNote = document.getElementById('drv-scope-note');
    if (scopeNote) scopeNote.hidden = state.filters.overTime === 'All';

    // Kartu 1: Perbandingan Lembur
    const sides = [
      ['yes', split.yes],
      ['no', split.no]
    ];
    sides.forEach(([k, agg]) => {
      document.getElementById(`drv-ot-${k}-rate`).textContent =
        agg.total > 0 ? formatPercent(agg.rate, lang, 2) : '-';
      document.getElementById(`drv-ot-${k}-ratio`).textContent =
        agg.total > 0
          ? t(lang, 'drvResignRatio', formatInt(agg.attrition, lang), formatInt(agg.total, lang))
          : t(lang, 'drvNoSample');
      setBar(`drv-ot-${k}-bar`, agg.total > 0 ? agg.rate : 0);
    });

    const multEl = document.getElementById('drv-ot-multiplier');
    if (split.yes.total > 0 && split.no.total > 0 && split.multiplier > 0) {
      multEl.hidden = false;
      multEl.textContent = t(lang, 'drvOtMultiplier', formatDecimal(split.multiplier, lang, 1));
    } else {
      multEl.hidden = true;
    }

    // Kartu 2: Titik Risiko Tertinggi (Lembur Yes dan WLB skor 1)
    const hot = split.hotspot;
    const baseline = split.all.rate;
    document.getElementById('drv-hot-rate').textContent = hot.total > 0 ? formatPercent(hot.rate, lang, 2) : '-';
    document.getElementById('drv-hot-ratio').textContent =
      hot.total > 0
        ? t(lang, 'drvResignRatio', formatInt(hot.attrition, lang), formatInt(hot.total, lang))
        : t(lang, 'drvNoSample');
    setBar('drv-hot-bar', hot.total > 0 ? hot.rate : 0);

    const hotMultEl = document.getElementById('drv-hot-multiple');
    if (hot.total > 0 && baseline > 0) {
      hotMultEl.hidden = false;
      hotMultEl.textContent = t(lang, 'drvHotMultiple', formatDecimal(hot.rate / baseline, lang, 1));
    } else {
      hotMultEl.hidden = true;
    }

    const marker = document.getElementById('drv-hot-marker');
    const markerLabel = document.getElementById('drv-hot-marker-label');
    if (split.all.total > 0) {
      marker.hidden = false;
      marker.style.left = `${Math.min(100, baseline).toFixed(1)}%`;
      markerLabel.textContent = t(lang, 'drvHotMarker', formatPercent(baseline, lang, 1));
    } else {
      marker.hidden = true;
      markerLabel.textContent = '';
    }

    document.getElementById('drv-hot-note').textContent =
      hot.total > 0 && hot.total < 30 ? t(lang, 'drvSmallSample', formatInt(hot.total, lang)) : '';

    // Baris 2 kiri: Horizontal Comparison Bar (OverTime Yes vs No)
    const otItems = [
      { key: 'Yes', legend: 'drvLegendYes', agg: split.yes },
      { key: 'No', legend: 'drvLegendNo', agg: split.no }
    ].map(({ key, legend, agg }) => ({
      key,
      group: 'overtime',
      label: key,
      axisLabel: key,
      tooltipLabel: t(lang, legend),
      ...agg
    }));
    document.getElementById('drv-ot-avg').textContent = t(lang, 'avgLabel', formatPercent(baseline, lang, 1));
    window.HR_CHARTS.renderHorizontalBarChart(document.getElementById('chart-drv-ot'), otItems, {
      threshold: baseline,
      lang,
      width: 440,
      rowHeight: 54
    });

    const otInsightEl = document.getElementById('drv-ot-insight');
    if (otInsightEl) {
      otInsightEl.textContent =
        split.yes.total > 0 && split.no.total > 0 && split.multiplier > 0
          ? t(lang, 'drvOtInsight', formatDecimal(split.multiplier, lang, 1))
          : t(lang, 'drvOtInsightSingle');
    }

    // Baris 2 kanan: Heatmap Matrix 2x4 (OverTime x WLB Score 1-4)
    const wlbRaw = computeOvertimeByWLB(otScopeRows);
    window.HR_CHARTS.renderHeatmapMatrix(document.getElementById('chart-drv-wlb'), wlbRaw, {
      threshold: baseline,
      lang
    });

    const wlbInsightEl = document.getElementById('drv-wlb-insight');
    if (wlbInsightEl) {
      wlbInsightEl.textContent =
        hot.total > 0
          ? t(lang, 'drvWlbInsight', formatPercent(hot.rate, lang, 2), formatInt(hot.attrition, lang), formatInt(hot.total, lang))
          : t(lang, 'drvNoSample');
    }

    // Baris 3 kiri: Lollipop Chart Kepuasan Kerja (JobSatisfaction Skor 1-4)
    const avgText = t(lang, 'avgLabel', formatPercent(kpis.attritionRate, lang, 1));
    document.getElementById('drv-jobsat-avg').textContent = avgText;
    document.getElementById('drv-marital-avg').textContent = avgText;

    const jobSatItems = computeByField(filtered, 'JobSatisfaction', [1, 2, 3, 4], 'jobsat').map((d) => ({
      ...d,
      axisLabel: t(lang, 'scoreLabel', d.key),
      tooltipLabel: t(lang, 'scoreLabel', d.key)
    }));
    window.HR_CHARTS.renderLollipopChart(document.getElementById('chart-drv-jobsat'), jobSatItems, {
      threshold: kpis.attritionRate,
      lang,
      width: 480,
      height: 215
    });

    const jsInsightEl = document.getElementById('drv-jobsat-insight');
    const jsNonEmpty = jobSatItems.filter((d) => d.total > 0);
    if (jsInsightEl) {
      if (jsNonEmpty.length >= 2) {
        const topJs = jsNonEmpty.reduce((a, b) => (b.rate > a.rate ? b : a));
        const lowJs = jsNonEmpty.reduce((a, b) => (b.rate < a.rate ? b : a));
        jsInsightEl.textContent = t(
          lang,
          'drvJobSatInsight',
          topJs.key,
          formatPercent(topJs.rate, lang, 1),
          lowJs.key,
          formatPercent(lowJs.rate, lang, 1)
        );
      } else {
        jsInsightEl.textContent = t(lang, 'noChartData');
      }
    }

    // Baris 3 kanan: Horizontal Bar Chart Status Pernikahan (MaritalStatus)
    const maritalItems = computeByField(filtered, 'MaritalStatus', ['Single', 'Married', 'Divorced'], 'marital').map(
      (d) => ({
        ...d,
        axisLabel: d.key,
        tooltipLabel: d.key
      })
    );
    window.HR_CHARTS.renderHorizontalBarChart(document.getElementById('chart-drv-marital'), maritalItems, {
      threshold: kpis.attritionRate,
      lang,
      width: 480,
      rowHeight: 50
    });

    const marInsightEl = document.getElementById('drv-marital-insight');
    const marNonEmpty = maritalItems.filter((d) => d.total > 0);
    if (marInsightEl) {
      if (marNonEmpty.length >= 2) {
        const topM = marNonEmpty.reduce((a, b) => (b.rate > a.rate ? b : a));
        const lowM = marNonEmpty.reduce((a, b) => (b.rate < a.rate ? b : a));
        marInsightEl.textContent = t(
          lang,
          'drvMaritalInsight',
          topM.key,
          formatPercent(topM.rate, lang, 1),
          lowM.key,
          formatPercent(lowM.rate, lang, 1)
        );
      } else {
        marInsightEl.textContent = t(lang, 'noChartData');
      }
    }
  }

  /* ------------------------------------------------------------------------
     Render: Tab 3 (Kompensasi)
     ------------------------------------------------------------------------ */
  function renderCompensation(filtered, kpis) {
    const lang = state.lang;
    const { t, formatInt, formatPercent, formatCurrency } = window.HR_I18N;
    const {
      computeIncomeBands,
      computeSalaryHikeBands,
      computePerformanceSummary,
      computeByField
    } = window.HR_DATA;

    const perf = computePerformanceSummary(filtered);
    const avgText = t(lang, 'avgLabel', formatPercent(kpis.attritionRate, lang, 1));

    // Baris 1 Kiri: Kesenjangan Gaji Bulanan
    document.getElementById('comp-inc-active').textContent =
      kpis.active > 0 ? formatCurrency(kpis.avgIncomeActive) : '-';
    document.getElementById('comp-inc-attr').textContent =
      kpis.attrition > 0 ? formatCurrency(kpis.avgIncomeAttrition) : '-';

    const maxInc = Math.max(kpis.avgIncomeActive, kpis.avgIncomeAttrition, 1);
    setBar('comp-inc-active-bar', kpis.active > 0 ? (kpis.avgIncomeActive / maxInc) * 100 : 0);
    setBar('comp-inc-attr-bar', kpis.attrition > 0 ? (kpis.avgIncomeAttrition / maxInc) * 100 : 0);

    const gapBadge = document.getElementById('comp-gap-badge');
    if (kpis.active > 0 && kpis.attrition > 0 && kpis.avgIncomeActive > 0) {
      const diffPct = ((kpis.avgIncomeActive - kpis.avgIncomeAttrition) / kpis.avgIncomeActive) * 100;
      gapBadge.hidden = false;
      gapBadge.textContent =
        diffPct >= 0
          ? t(lang, 'compGapBadge', formatInt(Math.abs(diffPct), lang))
          : t(lang, 'compGapBadgeHigher', formatInt(Math.abs(diffPct), lang));
    } else {
      gapBadge.hidden = true;
    }

    // Baris 1 Kanan: Performance Rating 3 vs 4 + Catatan R&D
    document.getElementById('comp-r3-rate').textContent =
      perf.r3.total > 0 ? formatPercent(perf.r3.rate, lang, 2) : '-';
    document.getElementById('comp-r3-ratio').textContent =
      perf.r3.total > 0
        ? t(lang, 'drvResignRatio', formatInt(perf.r3.attrition, lang), formatInt(perf.r3.total, lang))
        : t(lang, 'drvNoSample');

    document.getElementById('comp-r4-rate').textContent =
      perf.r4.total > 0 ? formatPercent(perf.r4.rate, lang, 2) : '-';
    document.getElementById('comp-r4-ratio').textContent =
      perf.r4.total > 0
        ? t(lang, 'drvResignRatio', formatInt(perf.r4.attrition, lang), formatInt(perf.r4.total, lang))
        : t(lang, 'drvNoSample');

    const rdNoteEl = document.getElementById('comp-rd-note');
    rdNoteEl.textContent =
      perf.rd4.total > 0 && perf.rd3.total > 0
        ? t(lang, 'compPerfRdNote', formatPercent(perf.rd4.rate, lang, 2), formatPercent(perf.rd3.rate, lang, 2))
        : t(lang, 'compPerfRdEmpty');

    // Baris 2 Kiri: Horizontal Bar Kelompok Gaji
    document.getElementById('comp-income-avg').textContent = avgText;
    const incLabels = window.HR_I18N.TRANSLATIONS[lang].compIncomeLabels;
    const incItems = computeIncomeBands(filtered).map((d) => ({
      ...d,
      axisLabel: incLabels[d.key] || d.key,
      tooltipLabel: incLabels[d.key] || d.key
    }));
    window.HR_CHARTS.renderHorizontalBarChart(document.getElementById('chart-comp-income'), incItems, {
      threshold: kpis.attritionRate,
      lang,
      width: 480,
      rowHeight: 42
    });

    const incInsight = document.getElementById('comp-income-insight');
    const incNonEmpty = incItems.filter((d) => d.total > 0);
    if (incNonEmpty.length >= 2) {
      const top = incNonEmpty.reduce((a, b) => (b.rate > a.rate ? b : a));
      const low = incNonEmpty.reduce((a, b) => (b.rate < a.rate ? b : a));
      incInsight.textContent = t(
        lang,
        'compIncomeInsight',
        top.axisLabel,
        formatPercent(top.rate, lang, 1),
        low.axisLabel,
        formatPercent(low.rate, lang, 1)
      );
    } else {
      incInsight.textContent = t(lang, 'noChartData');
    }

    // Baris 2 Kanan: Lollipop Job Level / Stock Option
    document.getElementById('comp-level-avg').textContent = avgText;
    const levelItems =
      state.compView === 'level'
        ? computeByField(filtered, 'JobLevel', [1, 2, 3, 4, 5], 'joblevel').map((d) => ({
            ...d,
            axisLabel: t(lang, 'compLevelLabel', d.key),
            tooltipLabel: t(lang, 'compLevelLabel', d.key)
          }))
        : computeByField(filtered, 'StockOptionLevel', [0, 1, 2, 3], 'stock').map((d) => ({
            ...d,
            axisLabel: t(lang, 'compStockLabel', d.key),
            tooltipLabel: t(lang, 'compStockLabel', d.key)
          }));

    window.HR_CHARTS.renderLollipopChart(document.getElementById('chart-comp-level'), levelItems, {
      threshold: kpis.attritionRate,
      lang,
      width: 480,
      height: 215
    });

    const lvlInsight = document.getElementById('comp-level-insight');
    const lvlNonEmpty = levelItems.filter((d) => d.total > 0);
    if (lvlNonEmpty.length >= 2) {
      const top = lvlNonEmpty.reduce((a, b) => (b.rate > a.rate ? b : a));
      const low = lvlNonEmpty.reduce((a, b) => (b.rate < a.rate ? b : a));
      lvlInsight.textContent = t(
        lang,
        'compLevelInsight',
        top.axisLabel,
        formatPercent(top.rate, lang, 1),
        low.axisLabel,
        formatPercent(low.rate, lang, 1)
      );
    } else {
      lvlInsight.textContent = t(lang, 'noChartData');
    }

    // Baris 3 Kiri: Bar Chart Percent Salary Hike
    document.getElementById('comp-hike-avg').textContent = avgText;
    const hikeItems = computeSalaryHikeBands(filtered).map((d) => ({
      ...d,
      axisLabel: d.key,
      tooltipLabel: `PercentSalaryHike ${d.key}`,
      subLabel: `${formatInt(d.attrition, lang)}/${formatInt(d.total, lang)}`
    }));
    window.HR_CHARTS.renderRoundedBarChart(document.getElementById('chart-comp-hike'), hikeItems, {
      threshold: kpis.attritionRate,
      lang,
      width: 480,
      height: 225,
      uid: 'hike'
    });

    const hikeInsight = document.getElementById('comp-hike-insight');
    const hikeNonEmpty = hikeItems.filter((d) => d.total > 0);
    if (hikeNonEmpty.length >= 2) {
      const minR = Math.min(...hikeNonEmpty.map((d) => d.rate));
      const maxR = Math.max(...hikeNonEmpty.map((d) => d.rate));
      hikeInsight.textContent = t(
        lang,
        'compHikeInsight',
        formatPercent(minR, lang, 1),
        formatPercent(maxR, lang, 1)
      );
    } else {
      hikeInsight.textContent = t(lang, 'noChartData');
    }

    // Baris 3 Kanan: Grouped Bar Performance Rating 3 vs 4 per Department
    const deptPerfGroups = perf.byDepartment
      .filter((d) => d.r3.total + d.r4.total > 0)
      .map((d) => ({
        key: d.key,
        axisLabel: d.shortLabel,
        series: [
          { id: 'r3', tone: 'safe', tooltipLabel: t(lang, 'compRating3'), data: d.r3 },
          { id: 'r4', tone: 'risk', tooltipLabel: t(lang, 'compRating4'), data: d.r4 }
        ]
      }));
    window.HR_CHARTS.renderGroupedBarChart(document.getElementById('chart-comp-dept-perf'), deptPerfGroups, {
      lang,
      width: 480,
      height: 225
    });

    const deptPerfInsight = document.getElementById('comp-dept-perf-insight');
    deptPerfInsight.textContent =
      perf.rd4.total > 0 && perf.rd3.total > 0
        ? t(lang, 'compDeptPerfInsight', formatPercent(perf.rd4.rate, lang, 2), formatPercent(perf.rd3.rate, lang, 2))
        : t(lang, 'compPerfRdEmpty');
  }

  /* ------------------------------------------------------------------------
     Render: Tab 5 (SQL & Metode) + Copy SQL
     ------------------------------------------------------------------------ */
  let copyResetTimer = null;

  function renderMethodology() {
    const pillsWrap = document.getElementById('sql-query-pills');
    const titleEl = document.getElementById('sql-active-title');
    const descEl = document.getElementById('sql-active-desc');
    const codeEl = document.getElementById('sql-active-code');
    if (!pillsWrap || !titleEl || !descEl || !codeEl) return;

    const lang = state.lang;
    const queries = window.HR_I18N.TRANSLATIONS[lang].sqlQueries || [];
    const snippets = window.HR_I18N.SQL_SNIPPETS || {};
    const active = queries.find((q) => q.id === state.activeSqlId) || queries[0];
    if (!active) return;
    state.activeSqlId = active.id;

    pillsWrap.replaceChildren();
    queries.forEach((q) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sql-pill-btn';
      btn.dataset.sqlId = q.id;
      btn.setAttribute('aria-pressed', String(q.id === active.id));
      btn.textContent = q.short;
      pillsWrap.appendChild(btn);
    });

    titleEl.textContent = active.title;
    descEl.textContent = active.desc;
    codeEl.textContent = snippets[active.id] || '';
  }

  function setupSqlCopy() {
    const pillsWrap = document.getElementById('sql-query-pills');
    if (pillsWrap) {
      pillsWrap.addEventListener('click', (evt) => {
        const btn = evt.target.closest('.sql-pill-btn');
        if (!btn || !btn.dataset.sqlId) return;
        state.activeSqlId = btn.dataset.sqlId;
        renderMethodology();
      });
    }

    const copyBtn = document.getElementById('btn-copy-sql');
    if (!copyBtn) return;

    copyBtn.addEventListener('click', async () => {
      const code = (window.HR_I18N.SQL_SNIPPETS || {})[state.activeSqlId] || '';
      if (!code) return;

      let copied = false;
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          await navigator.clipboard.writeText(code);
          copied = true;
        }
      } catch {
        copied = false;
      }

      if (!copied) {
        try {
          const ta = document.createElement('textarea');
          ta.value = code;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
        } catch {
          // Abaikan jika clipboard diblokir penuh
        }
      }

      copyBtn.classList.add('is-copied');
      copyBtn.textContent = window.HR_I18N.t(state.lang, 'btnCopiedSql');
      if (copyResetTimer) clearTimeout(copyResetTimer);
      copyResetTimer = setTimeout(() => {
        copyBtn.classList.remove('is-copied');
        copyBtn.textContent = window.HR_I18N.t(state.lang, 'btnCopySql');
      }, 2000);
    });
  }

  /* ------------------------------------------------------------------------
     Render: Tab 4 (Rekomendasi)
     ------------------------------------------------------------------------ */
  function renderRecommendations() {
    const container = document.getElementById('hr-rec-list');
    if (!container || !state.facts) return;
    const lang = state.lang;
    const { t } = window.HR_I18N;
    const recs = window.HR_I18N.TRANSLATIONS[lang].recList || [];
    const hintText = t(lang, 'recActionHint');
    container.replaceChildren();

    recs.forEach((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `rec-btn${state.activeRecId === item.id ? ' is-active-rec' : ''}`;
      btn.dataset.recId = item.id;

      const num = document.createElement('span');
      num.className = 'rec-num';
      num.setAttribute('aria-hidden', 'true');
      num.textContent = String(idx + 1);

      const body = document.createElement('span');
      body.className = 'rec-body';

      const tag = document.createElement('span');
      tag.className = 'rec-tag';
      tag.textContent = item.tag;

      const title = document.createElement('span');
      title.className = 'rec-title';
      title.textContent = item.title;

      const detail = document.createElement('span');
      detail.className = 'rec-detail';
      detail.textContent = item.detail(state.facts);

      const actionRow = document.createElement('span');
      actionRow.className = 'rec-action-row';
      const evidenceTab = document.createElement('span');
      evidenceTab.className = 'rec-evidence-tab';
      evidenceTab.textContent = t(lang, 'recEvidenceIn', t(lang, item.evidenceTab));
      const actionHint = document.createElement('span');
      actionHint.className = 'rec-action-hint';
      actionHint.textContent = hintText;
      actionRow.append(evidenceTab, actionHint);

      body.append(tag, title, detail, actionRow);
      btn.append(num, body);
      container.appendChild(btn);
    });
  }

  /* ------------------------------------------------------------------------
     Render utama
     ------------------------------------------------------------------------ */
  function renderDashboard() {
    const lang = state.lang;
    const { t, formatInt, formatPercent } = window.HR_I18N;
    const {
      filterRows,
      computeKPIs,
      computeByDepartment,
      computeByJobRole,
      computeAgeGroups,
      computeTenureGroups,
      computeOvertimeImpact
    } = window.HR_DATA;

    const filtered = filterRows(state.allRows, state.filters);
    const kpis = computeKPIs(filtered, state.allRows);

    // Perbandingan lembur memakai filter lain, tanpa filter Lembur, agar Yes dan No selalu ada
    const otScopeRows = filterRows(state.allRows, { ...state.filters, overTime: 'All' });
    const otCompare = computeOvertimeImpact(otScopeRows);

    // Grafik departemen dan tabel jabatan bertindak sebagai kontrol filter: semua kategori
    // tetap tampil dan kategori terpilih ditandai (filter lain tetap berlaku).
    const deptScopeRows = filterRows(state.allRows, { ...state.filters, department: 'All' });
    const deptData = computeByDepartment(deptScopeRows);
    const deptScopeKpis = computeKPIs(deptScopeRows, state.allRows);
    const roleScopeRows = filterRows(state.allRows, { ...state.filters, jobRole: 'All' });
    const roleData = computeByJobRole(roleScopeRows);
    const tenureData = computeTenureGroups(filtered);
    const ageData = computeAgeGroups(filtered);

    const summaryEl = document.getElementById('dataset-summary-text');
    if (summaryEl) {
      summaryEl.textContent = t(
        lang,
        'greetingSubtitle',
        formatInt(filtered.length, lang),
        formatInt(state.allRows.length, lang)
      );
    }

    renderActiveChips();

    const emptyBanner = document.getElementById('empty-state-banner');
    if (emptyBanner) emptyBanner.hidden = filtered.length > 0;

    // Tab 1, baris 1
    renderRow1KPIs(kpis, otCompare);

    // Tab 1, baris 2
    renderQuickTenureTrend(tenureData);

    const chartThreshold = state.chartView === 'dept' ? deptScopeKpis.attritionRate : kpis.attritionRate;
    const avgLegend = document.getElementById('chart-avg-legend');
    if (avgLegend) avgLegend.textContent = t(lang, 'avgLabel', formatPercent(chartThreshold, lang, 1));

    const titleKeyByView = { dept: 'chartTitleDept', tenure: 'chartTitleTenure', age: 'chartTitleAge' };
    const chartTitleEl = document.getElementById('chart-main-title');
    const chartSubEl = document.getElementById('chart-main-sub');
    if (chartTitleEl) chartTitleEl.textContent = t(lang, titleKeyByView[state.chartView] || 'chartTitleDept');
    if (chartSubEl) chartSubEl.textContent = t(lang, state.chartView === 'dept' ? 'chartSubDept' : 'chartSubOther');

    const tenureShort = window.HR_I18N.TRANSLATIONS[lang].tenureLabels;
    const tenureLong = window.HR_I18N.TRANSLATIONS[lang].tenureLongLabels;

    let chartItems;
    if (state.chartView === 'dept') {
      chartItems = deptData.map((d) => ({ ...d, axisLabel: d.shortLabel, tooltipLabel: d.label }));
    } else if (state.chartView === 'tenure') {
      chartItems = tenureData.map((d) => ({
        ...d,
        axisLabel: tenureShort[d.key] || d.key,
        tooltipLabel: tenureLong[d.key] || d.key
      }));
    } else {
      chartItems = ageData.map((d) => ({
        ...d,
        axisLabel: d.key,
        tooltipLabel: t(lang, 'ageTooltipLabel', d.key)
      }));
    }

    window.HR_CHARTS.renderRoundedBarChart(document.getElementById('chart-dept-tenure'), chartItems, {
      threshold: chartThreshold,
      lang,
      selectedDepartment: state.filters.department,
      highlightedBarKey: state.highlightedBarKey,
      onSelectDepartment: (deptKey) => {
        state.filters.department = state.filters.department === deptKey ? 'All' : deptKey;
        state.activeRecId = null;
        syncFilterControlsFromState();
        renderDashboard();
      }
    });

    // Tab 1, baris 3
    renderJobRoleTable(roleData);
    renderAgeRisk(ageData, kpis.attritionRate);

    // Tab 2, Tab 3, Tab 4, dan Tab 5
    renderDrivers(filtered, otScopeRows, kpis);
    renderCompensation(filtered, kpis);
    renderRecommendations();
    renderMethodology();
  }

  async function init() {
    setupThemeToggle();
    setupLanguageToggle();
    setupTabs();
    setupFilters();
    setupRecommendationClicks();
    setupSqlCopy();

    try {
      const { rows } = await window.HR_DATA.loadDataset();
      state.allRows = rows;
      state.facts = window.HR_DATA.computeRecommendationFacts(rows);
      syncFilterControlsFromState();
      renderDashboard();
    } catch (err) {
      console.error('Failed to load hr_attrition_clean.csv:', err);
      const summaryEl = document.getElementById('dataset-summary-text');
      if (summaryEl) summaryEl.textContent = 'Error loading CSV';
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
