/* ==========================================================================
   Handcrafted Interactive SVG Charts
   - Proportional rounded-top vertical bar chart with evidence highlight halo
   - Compact tenure trend sparkline with cohort value labels
   ========================================================================== */
(function () {
  const SVG_NS = 'http://www.w3.org/2000/svg';

  function el(tag, attrs = {}, textContent = null) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      node.setAttribute(k, String(v));
    }
    if (textContent !== null) {
      node.textContent = textContent;
    }
    return node;
  }

  function niceScale(maxValue, targetTicks = 4) {
    const safeMax = Number.isFinite(maxValue) && maxValue > 0 ? maxValue : 10;
    const rawStep = safeMax / targetTicks;
    const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
    const residual = rawStep / magnitude;
    let niceStep;
    if (residual <= 1) niceStep = 1 * magnitude;
    else if (residual <= 2) niceStep = 2 * magnitude;
    else if (residual <= 2.5) niceStep = 2.5 * magnitude;
    else if (residual <= 5) niceStep = 5 * magnitude;
    else niceStep = 10 * magnitude;

    const max = Math.ceil(safeMax / niceStep) * niceStep;
    const ticks = [];
    for (let v = 0; v <= max + niceStep * 0.01; v += niceStep) {
      ticks.push(Math.round(v * 100) / 100);
    }
    return { max: Math.max(max, niceStep), ticks };
  }

  const tooltipEl = () => document.getElementById('chart-tooltip');

  function buildTooltipContent(data, lang, clickHintKey) {
    const { t, formatInt, formatPercent, formatCurrency } = window.HR_I18N;
    const frag = document.createDocumentFragment();

    const title = document.createElement('div');
    title.className = 'tt-title';
    title.textContent = data.tooltipLabel || data.label;
    frag.appendChild(title);

    const rows = [
      {
        label: t(lang, 'tooltipRate'),
        val: formatPercent(data.rate, lang, 2),
        valClass: 'tt-val tt-val-attrition',
        dotColor: 'var(--color-attrition-bar)'
      },
      {
        label: t(lang, 'tooltipAttrition'),
        val: formatInt(data.attrition, lang),
        valClass: 'tt-val tt-val-attrition',
        dotColor: 'var(--color-attrition-bar)'
      },
      {
        label: t(lang, 'tooltipActive'),
        val: formatInt(data.active, lang),
        valClass: 'tt-val tt-val-active',
        dotColor: 'var(--color-active-bar)'
      },
      {
        label: t(lang, 'tooltipTotal'),
        val: formatInt(data.total, lang),
        valClass: 'tt-val',
        dotColor: 'var(--border-control)'
      },
      {
        label: t(lang, 'tooltipAvgIncome'),
        val: data.total > 0 ? formatCurrency(data.avgIncome) : '-',
        valClass: 'tt-val',
        dotColor: 'var(--color-accent-bar)'
      }
    ];

    for (const r of rows) {
      const rowEl = document.createElement('div');
      rowEl.className = 'tt-row';

      const lbl = document.createElement('span');
      lbl.className = 'tt-label';
      const dot = document.createElement('span');
      dot.className = 'tt-dot';
      dot.style.backgroundColor = r.dotColor;
      lbl.appendChild(dot);
      lbl.appendChild(document.createTextNode(r.label));

      const val = document.createElement('span');
      val.className = r.valClass;
      val.textContent = r.val;

      rowEl.appendChild(lbl);
      rowEl.appendChild(val);
      frag.appendChild(rowEl);
    }

    if (clickHintKey) {
      const hint = document.createElement('div');
      hint.className = 'tt-hint';
      hint.textContent = t(lang, clickHintKey);
      frag.appendChild(hint);
    }

    return frag;
  }

  function showTooltip(evt, data, lang, clickHintKey = null) {
    const tip = tooltipEl();
    if (!tip) return;
    tip.replaceChildren(buildTooltipContent(data, lang, clickHintKey));
    tip.hidden = false;
    positionTooltip(evt, tip);
  }

  function positionTooltip(evt, tip) {
    const margin = 14;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const rect = tip.getBoundingClientRect();

    let x;
    let y;
    if (evt && typeof evt.clientX === 'number' && (evt.clientX !== 0 || evt.clientY !== 0)) {
      x = evt.clientX + 16;
      y = evt.clientY - rect.height / 2;
    } else if (evt && evt.currentTarget) {
      const targetRect = evt.currentTarget.getBoundingClientRect();
      x = targetRect.left + targetRect.width / 2 - rect.width / 2;
      y = targetRect.top - rect.height - 10;
    } else {
      x = vw / 2 - rect.width / 2;
      y = vh / 2 - rect.height / 2;
    }

    if (x + rect.width + margin > vw) {
      x = Math.max(margin, (evt.clientX || vw) - rect.width - 16);
    }
    if (x < margin) x = margin;
    if (y + rect.height + margin > vh) y = vh - rect.height - margin;
    if (y < margin) y = margin;

    tip.style.left = `${Math.round(x)}px`;
    tip.style.top = `${Math.round(y)}px`;
  }

  function hideTooltip() {
    const tip = tooltipEl();
    if (tip) tip.hidden = true;
  }

  function bindInteractiveBar(group, item, lang, clickHintKey, onClick) {
    group.setAttribute('tabindex', '0');
    group.setAttribute('role', typeof onClick === 'function' ? 'button' : 'img');
    const { formatPercent, formatInt } = window.HR_I18N;
    group.setAttribute(
      'aria-label',
      `${item.tooltipLabel || item.label}: ${formatPercent(item.rate, lang, 1)}, ${formatInt(item.attrition, lang)} / ${formatInt(item.total, lang)}`
    );

    group.addEventListener('pointerenter', (e) => showTooltip(e, item, lang, clickHintKey));
    group.addEventListener('pointermove', (e) => {
      const tip = tooltipEl();
      if (tip && !tip.hidden) positionTooltip(e, tip);
    });
    group.addEventListener('pointerleave', hideTooltip);
    group.addEventListener('focus', (e) => showTooltip(e, item, lang, clickHintKey));
    group.addEventListener('blur', hideTooltip);

    if (typeof onClick === 'function') {
      group.addEventListener('click', () => {
        hideTooltip();
        onClick(item);
      });
      group.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          hideTooltip();
          onClick(item);
        }
      });
    }
  }

  function renderEmpty(container, lang) {
    container.replaceChildren();
    const msg = document.createElement('p');
    msg.className = 'chart-empty-inline';
    msg.textContent = window.HR_I18N.t(lang, 'noChartData');
    container.appendChild(msg);
  }

  /* ------------------------------------------------------------------------
     ROW 2 LEFT: Rounded-Top Vertical Bar Chart
     ------------------------------------------------------------------------ */
  function renderRoundedBarChart(container, items, options) {
    const {
      threshold,
      lang,
      selectedDepartment,
      highlightedBarKey = null,
      onSelectDepartment,
      splitAfterIndex = -1,
      width = 640,
      height = 264,
      uid = 'main'
    } = options;
    const { t, formatPercent } = window.HR_I18N;

    if (!items || items.length === 0 || !items.some((i) => i.total > 0)) {
      renderEmpty(container, lang);
      return;
    }

    const W = width;
    const H = height;
    const hasSplit = splitAfterIndex >= 0 && splitAfterIndex < items.length - 1;
    const hasSub = items.some((i) => i.subLabel);
    const pad = { top: 36, right: 16, bottom: hasSplit ? 52 : hasSub ? 50 : 34, left: 42 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;

    const maxRate = Math.max(...items.map((d) => d.rate), threshold, 12);
    const scale = niceScale(maxRate * 1.18, 4);
    const yOf = (val) => pad.top + plotH - (val / scale.max) * plotH;

    let peakIdx = 0;
    for (let i = 1; i < items.length; i++) {
      if (items[i].rate > items[peakIdx].rate) peakIdx = i;
    }

    const svg = el('svg', {
      class: 'chart-svg',
      viewBox: `0 0 ${W} ${H}`
    });

    const defs = el('defs');
    const patternSafe = el('pattern', {
      id: `hatch-safe-${uid}`,
      width: 7,
      height: 7,
      patternUnits: 'userSpaceOnUse',
      patternTransform: 'rotate(38)'
    });
    patternSafe.appendChild(el('rect', { width: 7, height: 7, fill: 'var(--color-active-bar)' }));
    patternSafe.appendChild(
      el('line', {
        x1: 0,
        y1: 0,
        x2: 0,
        y2: 7,
        stroke: 'rgb(255 255 255 / 0.16)',
        'stroke-width': 2.2
      })
    );
    defs.appendChild(patternSafe);

    const patternRisk = el('pattern', {
      id: `hatch-risk-${uid}`,
      width: 7,
      height: 7,
      patternUnits: 'userSpaceOnUse',
      patternTransform: 'rotate(38)'
    });
    patternRisk.appendChild(el('rect', { width: 7, height: 7, fill: 'var(--color-attrition-bar)' }));
    patternRisk.appendChild(
      el('line', {
        x1: 0,
        y1: 0,
        x2: 0,
        y2: 7,
        stroke: 'rgb(255 255 255 / 0.14)',
        'stroke-width': 2.2
      })
    );
    defs.appendChild(patternRisk);
    svg.appendChild(defs);

    // Horizontal dashed gridlines & Y ticks
    for (const tick of scale.ticks) {
      const y = yOf(tick);
      svg.appendChild(
        el('line', {
          class: tick === 0 ? 'chart-axis-line' : 'chart-gridline',
          x1: pad.left,
          x2: W - pad.right,
          y1: y,
          y2: y
        })
      );
      svg.appendChild(
        el(
          'text',
          {
            class: 'chart-axis-label',
            x: pad.left - 8,
            y: y + 4,
            'text-anchor': 'end'
          },
          `${tick}%`
        )
      );
    }

    const splitGap = hasSplit ? 26 : 0;
    const slotW = (plotW - splitGap) / items.length;
    const barW = Math.min(88, Math.max(30, slotW * 0.52));

    if (threshold > 0) {
      const avgY = yOf(threshold);
      svg.appendChild(
        el('line', {
          class: 'chart-avg-line',
          x1: pad.left,
          x2: W - pad.right,
          y1: avgY,
          y2: avgY
        })
      );
    }

    if (hasSplit) {
      const divX = pad.left + (splitAfterIndex + 1) * slotW + splitGap / 2;
      svg.appendChild(
        el('line', {
          x1: divX,
          x2: divX,
          y1: pad.top + 6,
          y2: pad.top + plotH + 34,
          stroke: 'var(--border-subtle)',
          'stroke-width': 1.2,
          'stroke-dasharray': '3 3'
        })
      );

      const deptCenterX = pad.left + ((splitAfterIndex + 1) * slotW) / 2;
      const tenureCount = items.length - (splitAfterIndex + 1);
      const tenureStartX = pad.left + (splitAfterIndex + 1) * slotW + splitGap;
      const tenureCenterX = tenureStartX + (tenureCount * slotW) / 2;

      svg.appendChild(
        el(
          'text',
          { class: 'chart-group-tag', x: deptCenterX, y: H - 6, 'text-anchor': 'middle' },
          t(lang, 'groupLabelDept')
        )
      );
      svg.appendChild(
        el(
          'text',
          { class: 'chart-group-tag', x: tenureCenterX, y: H - 6, 'text-anchor': 'middle' },
          t(lang, 'groupLabelTenure')
        )
      );
    }

    items.forEach((d, idx) => {
      const extraOffset = hasSplit && idx > splitAfterIndex ? splitGap : 0;
      const cx = pad.left + idx * slotW + extraOffset + slotW / 2;
      const x = cx - barW / 2;
      const baseY = pad.top + plotH;
      const y = yOf(d.rate);
      const barH = d.total > 0 ? Math.max(10, baseY - y) : 0;
      const isRisk = d.rate >= threshold;
      const isPeak = idx === peakIdx && d.rate > 0;
      const isDept = d.group === 'department';
      const isSelected = isDept && selectedDepartment === d.key;
      const isHighlighted = highlightedBarKey !== null && d.key === highlightedBarKey;

      const group = el('g', { class: 'chart-bar-group' });

      group.appendChild(
        el('rect', {
          x: cx - slotW / 2 + 2,
          y: pad.top,
          width: slotW - 4,
          height: plotH,
          fill: 'transparent'
        })
      );

      if (barH > 0) {
        const r = Math.min(barW / 2, barH / 2, 22);
        const topY = baseY - barH;
        const barPath = `M ${x} ${baseY} L ${x} ${topY + r} Q ${x} ${topY} ${x + r} ${topY} L ${x + barW - r} ${topY} Q ${x + barW} ${topY} ${x + barW} ${topY + r} L ${x + barW} ${baseY} Z`;

        const fillPaint =
          isPeak || isHighlighted
            ? isRisk
              ? 'var(--color-attrition-bar)'
              : 'var(--color-hero-bg)'
            : isRisk
              ? `url(#hatch-risk-${uid})`
              : `url(#hatch-safe-${uid})`;

        group.appendChild(
          el('path', {
            class: `bar-shape${isSelected ? ' bar-selected' : ''}`,
            d: barPath,
            fill: fillPaint
          })
        );

        // Soft evidence highlight halo ring around targeted bar (2.5s fade)
        if (isHighlighted) {
          const padHalo = 4;
          const hx = x - padHalo;
          const hy = topY - padHalo;
          const hw = barW + padHalo * 2;
          const hh = barH + padHalo;
          const hr = Math.min(hw / 2, hh / 2, 20);
          const haloPath = `M ${hx} ${baseY} L ${hx} ${hy + hr} Q ${hx} ${hy} ${hx + hr} ${hy} L ${hx + hw - hr} ${hy} Q ${hx + hw} ${hy} ${hx + hw} ${hy + hr} L ${hx + hw} ${baseY}`;
          group.appendChild(
            el('path', {
              class: 'bar-evidence-halo',
              d: haloPath,
              style: isRisk ? '' : 'stroke: var(--color-hero-bg);'
            })
          );
        }
      }

      const pctStr = d.total > 0 ? formatPercent(d.rate, lang, 1) : '-';
      const labelY = Math.max(18, baseY - barH - 12);

      if (isPeak || isHighlighted) {
        const pillW = Math.max(48, pctStr.length * 7.6 + 14);
        const pillH = 22;
        group.appendChild(
          el('rect', {
            x: cx - pillW / 2,
            y: labelY - pillH + 5,
            width: pillW,
            height: pillH,
            rx: 11,
            fill: isRisk ? 'var(--color-attrition-bar)' : 'var(--color-hero-bg)'
          })
        );
        group.appendChild(
          el(
            'text',
            {
              class: 'chart-value-label',
              x: cx,
              y: labelY,
              'text-anchor': 'middle',
              style: 'fill: #FFFFFF;'
            },
            pctStr
          )
        );
      } else {
        group.appendChild(
          el(
            'text',
            {
              class: 'chart-value-label',
              x: cx,
              y: labelY + 2,
              'text-anchor': 'middle',
              style: isRisk ? 'fill: var(--color-attrition);' : 'fill: var(--color-active);'
            },
            pctStr
          )
        );
      }

      group.appendChild(
        el(
          'text',
          {
            class: 'chart-axis-label',
            x: cx,
            y: baseY + 19,
            'text-anchor': 'middle'
          },
          d.axisLabel || d.label
        )
      );

      if (d.subLabel) {
        group.appendChild(
          el(
            'text',
            { class: 'chart-group-tag', x: cx, y: baseY + 35, 'text-anchor': 'middle' },
            d.subLabel
          )
        );
      }

      bindInteractiveBar(
        group,
        d,
        lang,
        isDept ? 'tooltipClickDept' : null,
        isDept && typeof onSelectDepartment === 'function'
          ? () => onSelectDepartment(d.key)
          : null
      );

      svg.appendChild(group);
    });

    container.replaceChildren(svg);
  }

  /* ------------------------------------------------------------------------
     TAB PEMICU RESIGN: Grouped bar chart (dua seri per kategori)
     groups: [{ key, axisLabel, series: [{ id, tone: 'risk'|'safe', tooltipLabel, data }] }]
     ------------------------------------------------------------------------ */
  function renderGroupedBarChart(container, groups, options) {
    const { lang, width = 640, height = 290 } = options;
    const { formatPercent, formatInt } = window.HR_I18N;

    const hasAny = groups.some((g) => g.series.some((s) => s.data.total > 0));
    if (!hasAny) {
      renderEmpty(container, lang);
      return;
    }

    const W = width;
    const H = height;
    const pad = { top: 36, right: 16, bottom: 52, left: 42 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;
    const maxRate = Math.max(...groups.flatMap((g) => g.series.map((s) => s.data.rate)), 12);
    const scale = niceScale(maxRate * 1.18, 4);
    const yOf = (val) => pad.top + plotH - (val / scale.max) * plotH;
    const baseY = pad.top + plotH;

    const svg = el('svg', { class: 'chart-svg', viewBox: `0 0 ${W} ${H}` });

    for (const tick of scale.ticks) {
      const y = yOf(tick);
      svg.appendChild(
        el('line', {
          class: tick === 0 ? 'chart-axis-line' : 'chart-gridline',
          x1: pad.left,
          x2: W - pad.right,
          y1: y,
          y2: y
        })
      );
      svg.appendChild(
        el('text', { class: 'chart-axis-label', x: pad.left - 8, y: y + 4, 'text-anchor': 'end' }, `${tick}%`)
      );
    }

    const slotW = plotW / groups.length;
    const barW = Math.min(46, Math.max(22, slotW * 0.3));
    const innerGap = 8;

    groups.forEach((g, gi) => {
      const cx = pad.left + gi * slotW + slotW / 2;
      const n = g.series.length;
      const rowW = n * barW + (n - 1) * innerGap;

      g.series.forEach((s, si) => {
        const d = s.data;
        const x = cx - rowW / 2 + si * (barW + innerGap);
        const y = yOf(d.rate);
        const barH = d.total > 0 ? Math.max(8, baseY - y) : 0;
        const barCx = x + barW / 2;
        const group = el('g', { class: 'chart-bar-group' });

        group.appendChild(
          el('rect', { x: x - 2, y: pad.top, width: barW + 4, height: plotH, fill: 'transparent' })
        );

        if (barH > 0) {
          const r = Math.min(barW / 2, barH / 2, 14);
          const topY = baseY - barH;
          group.appendChild(
            el('path', {
              class: 'bar-shape',
              d: `M ${x} ${baseY} L ${x} ${topY + r} Q ${x} ${topY} ${x + r} ${topY} L ${x + barW - r} ${topY} Q ${x + barW} ${topY} ${x + barW} ${topY + r} L ${x + barW} ${baseY} Z`,
              fill: s.tone === 'risk' ? 'var(--color-attrition-bar)' : 'var(--color-active-bar)'
            })
          );
        }

        group.appendChild(
          el(
            'text',
            {
              class: 'chart-value-label',
              x: barCx,
              y: Math.max(16, baseY - barH - 7),
              'text-anchor': 'middle',
              style: `font-size: 11px; fill: ${s.tone === 'risk' ? 'var(--color-attrition)' : 'var(--color-active)'};`
            },
            d.total > 0 ? formatPercent(d.rate, lang, 1) : '-'
          )
        );

        group.appendChild(
          el(
            'text',
            { class: 'chart-group-tag', x: barCx, y: baseY + 14, 'text-anchor': 'middle' },
            `${formatInt(d.attrition, lang)}/${formatInt(d.total, lang)}`
          )
        );

        bindInteractiveBar(
          group,
          { ...d, label: s.tooltipLabel, tooltipLabel: `${g.axisLabel} | ${s.tooltipLabel}` },
          lang,
          null,
          null
        );
        svg.appendChild(group);
      });

      svg.appendChild(
        el(
          'text',
          { class: 'chart-axis-label', x: cx, y: baseY + 34, 'text-anchor': 'middle' },
          g.axisLabel
        )
      );
    });

    container.replaceChildren(svg);
  }

  /* ------------------------------------------------------------------------
     ROW 2 RIGHT: Mini Tenure Trend Sparkline with Direct Cohort % Labels
     ------------------------------------------------------------------------ */
  function renderSummarySparkline(container, tenureData, lang) {
    if (!tenureData || !tenureData.some((d) => d.total > 0)) {
      renderEmpty(container, lang);
      return;
    }

    const { formatPercent, formatInt } = window.HR_I18N;
    const W = 320;
    const H = 186;
    const pad = { top: 30, right: 28, bottom: 42, left: 28 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;

    const maxRate = Math.max(...tenureData.map((d) => d.rate), 15);
    const scale = niceScale(maxRate * 1.15, 3);
    const yOf = (val) => pad.top + plotH - (val / scale.max) * plotH;
    const stepX = tenureData.length > 1 ? plotW / (tenureData.length - 1) : plotW;

    const points = tenureData.map((d, i) => ({
      x: pad.left + i * stepX,
      y: yOf(d.rate),
      data: d
    }));

    let lineD = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      const midX = (p0.x + p1.x) / 2;
      lineD += ` C ${midX} ${p0.y}, ${midX} ${p1.y}, ${p1.x} ${p1.y}`;
    }

    const areaD = `${lineD} L ${points[points.length - 1].x} ${pad.top + plotH} L ${points[0].x} ${pad.top + plotH} Z`;

    const svg = el('svg', {
      class: 'chart-svg',
      viewBox: `0 0 ${W} ${H}`
    });

    const defs = el('defs');
    const grad = el('linearGradient', { id: 'spark-area-grad', x1: '0', y1: '0', x2: '0', y2: '1' });
    grad.appendChild(el('stop', { offset: '0%', 'stop-color': 'var(--color-active-bar)', 'stop-opacity': '0.32' }));
    grad.appendChild(el('stop', { offset: '100%', 'stop-color': 'var(--color-active-bar)', 'stop-opacity': '0.02' }));
    defs.appendChild(grad);
    svg.appendChild(defs);

    // Subtle dashed horizontal gridlines
    for (const tick of scale.ticks) {
      const y = yOf(tick);
      svg.appendChild(
        el('line', {
          class: tick === 0 ? 'chart-axis-line' : 'chart-gridline',
          x1: pad.left - 10,
          x2: W - pad.right + 10,
          y1: y,
          y2: y
        })
      );
    }

    svg.appendChild(el('path', { d: areaD, fill: 'url(#spark-area-grad)' }));
    svg.appendChild(
      el('path', {
        d: lineD,
        fill: 'none',
        stroke: 'var(--color-hero-bg)',
        'stroke-width': 2.5,
        'stroke-linecap': 'round'
      })
    );

    const tenureShort = window.HR_I18N.TRANSLATIONS[lang].tenureLabels;
    const peakRate = Math.max(...tenureData.map((d) => d.rate));

    points.forEach((pt) => {
      const isPeak = pt.data.rate === peakRate && peakRate > 0;
      const g = el('g', { class: 'chart-bar-group' });

      g.appendChild(
        el('circle', {
          cx: pt.x,
          cy: pt.y,
          r: isPeak ? 5.5 : 4.2,
          fill: isPeak ? 'var(--color-attrition-bar)' : 'var(--color-hero-bg)',
          stroke: 'var(--bg-surface)',
          'stroke-width': 2.2
        })
      );

      g.appendChild(
        el(
          'text',
          {
            class: 'chart-value-label',
            x: pt.x,
            y: Math.max(15, pt.y - 11),
            'text-anchor': 'middle',
            style: `font-size: 11.5px; fill: ${isPeak ? 'var(--color-attrition)' : 'var(--ink-primary)'};`
          },
          formatPercent(pt.data.rate, lang, 1)
        )
      );

      g.appendChild(
        el(
          'text',
          {
            class: 'chart-axis-label',
            x: pt.x,
            y: pad.top + plotH + 18,
            'text-anchor': 'middle',
            style: 'font-size: 11px;'
          },
          tenureShort[pt.data.key] || pt.data.key
        )
      );

      g.appendChild(
        el(
          'text',
          {
            class: 'chart-group-tag',
            x: pt.x,
            y: pad.top + plotH + 33,
            'text-anchor': 'middle'
          },
          `${formatInt(pt.data.attrition, lang)}/${formatInt(pt.data.total, lang)}`
        )
      );

      const enriched = {
        ...pt.data,
        tooltipLabel: window.HR_I18N.TRANSLATIONS[lang].tenureLongLabels[pt.data.key] || pt.data.key
      };
      bindInteractiveBar(g, enriched, lang, null, null);
      svg.appendChild(g);
    });

    container.replaceChildren(svg);
  }

  /* ------------------------------------------------------------------------
     TAB 2: Horizontal Comparison Bar Chart (OverTime & MaritalStatus)
     ------------------------------------------------------------------------ */
  function renderHorizontalBarChart(container, items, options) {
    const { threshold, lang, width = 460, rowHeight = 46 } = options;
    const { formatPercent, formatInt } = window.HR_I18N;

    if (!items || items.length === 0 || !items.some((i) => i.total > 0)) {
      renderEmpty(container, lang);
      return;
    }

    const W = width;
    const pad = { top: 20, right: 112, bottom: 26, left: 76 };
    const plotH = items.length * rowHeight;
    const H = pad.top + plotH + pad.bottom;
    const plotW = W - pad.left - pad.right;

    const maxRate = Math.max(...items.map((d) => d.rate), threshold, 12);
    const scale = niceScale(maxRate * 1.15, 4);
    const xOf = (val) => pad.left + (val / scale.max) * plotW;

    const svg = el('svg', { class: 'chart-svg chart-svg-compact', viewBox: `0 0 ${W} ${H}` });

    for (const tick of scale.ticks) {
      const x = xOf(tick);
      svg.appendChild(
        el('line', {
          class: tick === 0 ? 'chart-axis-line' : 'chart-gridline',
          x1: x,
          x2: x,
          y1: pad.top,
          y2: pad.top + plotH
        })
      );
      svg.appendChild(
        el('text', { class: 'chart-axis-label', x, y: pad.top + plotH + 17, 'text-anchor': 'middle' }, `${tick}%`)
      );
    }

    const barH = 22;
    items.forEach((d, idx) => {
      const cy = pad.top + idx * rowHeight + rowHeight / 2;
      const y = cy - barH / 2;
      const w = d.total > 0 ? Math.max(4, (d.rate / scale.max) * plotW) : 0;
      const isRisk = d.rate >= threshold;
      const group = el('g', { class: 'chart-bar-group' });

      group.appendChild(
        el('rect', { x: 0, y: pad.top + idx * rowHeight + 2, width: W, height: rowHeight - 4, fill: 'transparent' })
      );

      group.appendChild(
        el(
          'text',
          { class: 'chart-axis-label', x: pad.left - 10, y: cy + 4, 'text-anchor': 'end' },
          d.axisLabel || d.label
        )
      );

      group.appendChild(
        el('rect', {
          x: pad.left,
          y,
          width: plotW,
          height: barH,
          rx: 11,
          fill: 'var(--bg-subtle)'
        })
      );

      if (w > 0) {
        group.appendChild(
          el('rect', {
            class: 'bar-shape',
            x: pad.left,
            y,
            width: w,
            height: barH,
            rx: 11,
            fill: isRisk ? 'var(--color-attrition-bar)' : 'var(--color-active-bar)'
          })
        );
      }

      const pctText = d.total > 0 ? formatPercent(d.rate, lang, 1) : '-';
      const countText = `(${formatInt(d.attrition, lang)}/${formatInt(d.total, lang)})`;
      group.appendChild(
        el(
          'text',
          {
            class: 'chart-value-label',
            x: pad.left + plotW + 10,
            y: cy + 4,
            'text-anchor': 'start',
            style: `fill: ${isRisk ? 'var(--color-attrition)' : 'var(--color-active)'};`
          },
          pctText
        )
      );
      group.appendChild(
        el(
          'text',
          {
            class: 'chart-group-tag',
            x: pad.left + plotW + 54,
            y: cy + 4,
            'text-anchor': 'start'
          },
          countText
        )
      );

      bindInteractiveBar(group, d, lang, null, null);
      svg.appendChild(group);
    });

    if (threshold > 0) {
      const avgX = xOf(threshold);
      svg.appendChild(
        el('line', {
          class: 'chart-avg-line',
          x1: avgX,
          x2: avgX,
          y1: pad.top - 4,
          y2: pad.top + plotH
        })
      );
    }

    container.replaceChildren(svg);
  }

  /* ------------------------------------------------------------------------
     TAB 2: Lollipop Chart (JobSatisfaction Scores 1-4)
     ------------------------------------------------------------------------ */
  function renderLollipopChart(container, items, options) {
    const { threshold, lang, width = 480, height = 215 } = options;
    const { formatPercent, formatInt } = window.HR_I18N;

    if (!items || items.length === 0 || !items.some((i) => i.total > 0)) {
      renderEmpty(container, lang);
      return;
    }

    const W = width;
    const H = height;
    const pad = { top: 30, right: 18, bottom: 44, left: 42 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;
    const baseY = pad.top + plotH;

    const maxRate = Math.max(...items.map((d) => d.rate), threshold, 12);
    const scale = niceScale(maxRate * 1.2, 4);
    const yOf = (val) => pad.top + plotH - (val / scale.max) * plotH;

    const svg = el('svg', { class: 'chart-svg chart-svg-compact', viewBox: `0 0 ${W} ${H}` });

    for (const tick of scale.ticks) {
      const y = yOf(tick);
      svg.appendChild(
        el('line', {
          class: tick === 0 ? 'chart-axis-line' : 'chart-gridline',
          x1: pad.left,
          x2: W - pad.right,
          y1: y,
          y2: y
        })
      );
      svg.appendChild(
        el('text', { class: 'chart-axis-label', x: pad.left - 8, y: y + 4, 'text-anchor': 'end' }, `${tick}%`)
      );
    }

    if (threshold > 0) {
      const avgY = yOf(threshold);
      svg.appendChild(
        el('line', { class: 'chart-avg-line', x1: pad.left, x2: W - pad.right, y1: avgY, y2: avgY })
      );
    }

    const slotW = plotW / items.length;
    items.forEach((d, idx) => {
      const cx = pad.left + idx * slotW + slotW / 2;
      const y = d.total > 0 ? yOf(d.rate) : baseY;
      const isRisk = d.rate >= threshold;
      const tone = isRisk ? 'var(--color-attrition-bar)' : 'var(--color-active-bar)';
      const group = el('g', { class: 'chart-bar-group' });

      group.appendChild(
        el('rect', { x: cx - slotW / 2 + 4, y: pad.top, width: slotW - 8, height: plotH, fill: 'transparent' })
      );

      if (d.total > 0) {
        group.appendChild(
          el('line', {
            class: 'bar-shape',
            x1: cx,
            x2: cx,
            y1: baseY,
            y2: y,
            stroke: tone,
            'stroke-width': 3.2,
            'stroke-linecap': 'round'
          })
        );
        group.appendChild(
          el('circle', {
            class: 'bar-shape',
            cx,
            cy: y,
            r: 8,
            fill: tone,
            stroke: 'var(--bg-surface)',
            'stroke-width': 2.4
          })
        );
      }

      group.appendChild(
        el(
          'text',
          {
            class: 'chart-value-label',
            x: cx,
            y: Math.max(15, y - 14),
            'text-anchor': 'middle',
            style: `fill: ${isRisk ? 'var(--color-attrition)' : 'var(--color-active)'};`
          },
          d.total > 0 ? formatPercent(d.rate, lang, 1) : '-'
        )
      );

      group.appendChild(
        el('text', { class: 'chart-axis-label', x: cx, y: baseY + 18, 'text-anchor': 'middle' }, d.axisLabel || d.label)
      );

      group.appendChild(
        el(
          'text',
          { class: 'chart-group-tag', x: cx, y: baseY + 34, 'text-anchor': 'middle' },
          `${formatInt(d.attrition, lang)}/${formatInt(d.total, lang)}`
        )
      );

      bindInteractiveBar(group, d, lang, null, null);
      svg.appendChild(group);
    });

    container.replaceChildren(svg);
  }

  /* ------------------------------------------------------------------------
     TAB 2: 2x4 Heatmap Matrix (OverTime Yes/No x Work-Life Balance 1-4)
     ------------------------------------------------------------------------ */
  function renderHeatmapMatrix(container, wlbGroups, options) {
    const { threshold, lang } = options;
    const { t, formatPercent, formatInt } = window.HR_I18N;

    const hasAny = wlbGroups.some((g) => g.yes.total > 0 || g.no.total > 0);
    if (!hasAny) {
      renderEmpty(container, lang);
      return;
    }

    const maxRate = Math.max(
      ...wlbGroups.flatMap((g) => [g.yes.rate, g.no.rate]),
      threshold,
      20
    );

    const grid = document.createElement('div');
    grid.className = 'heatmap-grid';

    // Top-left empty corner
    const corner = document.createElement('div');
    corner.className = 'hm-corner';
    grid.appendChild(corner);

    // Column headers: WLB Score 1..4
    wlbGroups.forEach((g) => {
      const colHead = document.createElement('div');
      colHead.className = 'hm-col-head';
      colHead.textContent = `WLB ${t(lang, 'scoreLabel', g.key)}`;
      grid.appendChild(colHead);
    });

    const rowsSpec = [
      { key: 'yes', label: t(lang, 'drvWlbRowYes') },
      { key: 'no', label: t(lang, 'drvWlbRowNo') }
    ];

    rowsSpec.forEach((rowDef) => {
      const rowHead = document.createElement('div');
      rowHead.className = 'hm-row-head';
      rowHead.textContent = rowDef.label;
      grid.appendChild(rowHead);

      wlbGroups.forEach((g) => {
        const d = g[rowDef.key];
        const cell = document.createElement('button');
        cell.type = 'button';
        const isRisk = d.total > 0 && d.rate >= threshold;
        const intensity = d.total > 0 ? Math.min(1, Math.max(0.18, d.rate / maxRate)) : 0;
        const tier =
          d.total === 0
            ? 'empty'
            : isRisk
              ? intensity >= 0.78
                ? 'risk-high'
                : intensity >= 0.5
                  ? 'risk-med'
                  : 'risk-low'
              : intensity >= 0.35
                ? 'safe-med'
                : 'safe-low';

        cell.className = `hm-cell hm-${tier}`;
        const pct = document.createElement('strong');
        pct.className = 'hm-pct';
        pct.textContent = d.total > 0 ? formatPercent(d.rate, lang, 1) : '-';

        const ratio = document.createElement('span');
        ratio.className = 'hm-ratio';
        ratio.textContent = `(${formatInt(d.attrition, lang)}/${formatInt(d.total, lang)})`;

        cell.append(pct, ratio);

        const item = {
          ...d,
          label: `${rowDef.label} | WLB ${t(lang, 'scoreLabel', g.key)}`,
          tooltipLabel: `${rowDef.label} · WLB ${t(lang, 'scoreLabel', g.key)}`
        };
        cell.addEventListener('pointerenter', (e) => showTooltip(e, item, lang, null));
        cell.addEventListener('pointermove', (e) => {
          const tip = tooltipEl();
          if (tip && !tip.hidden) positionTooltip(e, tip);
        });
        cell.addEventListener('pointerleave', hideTooltip);
        cell.addEventListener('focus', (e) => showTooltip(e, item, lang, null));
        cell.addEventListener('blur', hideTooltip);

        grid.appendChild(cell);
      });
    });

    container.replaceChildren(grid);
  }

  window.HR_CHARTS = {
    renderRoundedBarChart,
    renderHorizontalBarChart,
    renderLollipopChart,
    renderHeatmapMatrix,
    renderGroupedBarChart,
    renderSummarySparkline,
    hideTooltip
  };
})();
