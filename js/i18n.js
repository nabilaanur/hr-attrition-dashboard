/* ==========================================================================
   Bilingual Dictionary (ID / EN) & Safe Number Formatters
   - 100% UI text translates between ID and EN
   - Raw CSV values (Sales, Female, Yes, No, JobRoles, Single, filename) stay intact
   - Zero em-dash policy (Anti-Slop R-02)
   ========================================================================== */
(function () {
  const TRANSLATIONS = {
    id: {
      pageTitle: 'Analisis Attrition & Kinerja Karyawan',
      skipToContent: 'Lewati ke konten utama',
      brandShort: 'Analitik SDM',
      greetingTitle: 'Analisis Attrition & Kinerja Karyawan',
      greetingSubtitle: (shown, total) => `hr_attrition_clean.csv · Menampilkan ${shown} dari ${total} baris`,
      langGroupLabel: 'Pilihan bahasa',
      switchToDark: 'Mode Gelap',
      switchToLight: 'Mode Terang',
      tablistLabel: 'Navigasi utama dashboard',
      sidebarLabel: 'Navigasi cepat dan pintasan filter',
      filterBarAria: 'Judul dashboard dan filter global',
      chartViewAria: 'Pilihan dimensi grafik',
      mainChartAria: 'Grafik batang tingkat attrition',
      sparklineAria: 'Grafik tren attrition lintas masa kerja',

      tabOverview: 'Ringkasan',
      tabDrivers: 'Pemicu Resign',
      tabCompensation: 'Kompensasi',
      tabRecommendations: 'Rekomendasi',
      tabMethodology: 'SQL & Metode',

      railOverview: 'Ringkasan',
      railDrivers: 'Pemicu Resign',
      railCompensation: 'Kompensasi',
      railRecommendations: 'Rekomendasi',
      railMethodology: 'SQL & Metode',
      railOvertimeToggle: 'Pintasan Filter: Lembur = Yes',
      railSalesRepToggle: 'Pintasan Filter: Jabatan = Sales Representative',
      railReset: 'Atur Ulang Semua Filter',

      globalFiltersTitle: 'Filter Global',
      filterDepartment: 'DEPARTEMEN',
      filterJobRole: 'JABATAN',
      filterGender: 'JENIS KELAMIN',
      filterOverTime: 'LEMBUR',
      chipDepartment: 'Departemen',
      chipJobRole: 'Jabatan',
      chipGender: 'Jenis Kelamin',
      chipOverTime: 'Lembur',
      allDepartments: 'Semua Departemen',
      allJobRoles: 'Semua Jabatan',
      allGenders: 'Semua Jenis Kelamin',
      allOverTime: 'Semua Status Lembur',
      resetFilter: 'Atur Ulang Filter',

      emptyTitle: 'Tidak ada data yang cocok',
      emptyDesc: 'Kombinasi filter yang dipilih menghasilkan 0 karyawan. Atur ulang filter untuk kembali melihat keseluruhan dataset.',

      // Tab 1, baris 1: 4 kartu KPI
      kpiRateTitle: 'Tingkat Attrition',
      kpiRateSub: (attr, total) => `${attr} dari ${total} karyawan resign`,
      kpiActiveTitle: 'Karyawan Aktif',
      kpiActiveSub: 'Karyawan aktif bertahan',
      retentionBadge: (pct) => `${pct} Retensi`,
      kpiIncomeTitle: 'Rata-rata Gaji Bulanan',
      kpiIncomeSub: (activeInc, attrInc) => `Aktif ${activeInc} · Resign ${attrInc}`,
      kpiOvertimeTitle: 'Dampak Lembur',
      kpiOvertimeBadge: (x) => `${x}x lebih tinggi saat lembur`,
      kpiOvertimeSub: (yesStr, noStr, wlbRate) => `Yes (${yesStr}) · No (${noStr}) · WLB 1: ${wlbRate}`,
      kpiNoData: 'Tidak ada data pada filter ini',

      // Tab 1, baris 2
      chartTitleDept: 'Tingkat Attrition (%) per Departemen',
      chartTitleTenure: 'Tingkat Attrition (%) per Kelompok Masa Kerja',
      chartTitleAge: 'Tingkat Attrition (%) per Kelompok Usia',
      chartSubDept: 'Terracotta >= rata-rata, hijau forest < rata-rata. Klik batang departemen untuk menyaring.',
      chartSubOther: 'Terracotta >= rata-rata, hijau forest < rata-rata.',
      chartViewDept: 'Departemen',
      chartViewTenure: 'Masa Kerja',
      chartViewAge: 'Kelompok Usia',
      legendAboveAvg: '>= Rata-rata',
      legendBelowAvg: '< Rata-rata',
      avgLabel: (rate) => `Rata-rata ${rate}`,
      groupLabelDept: 'Departemen',
      groupLabelTenure: 'Masa Kerja',
      ageTooltipLabel: (bucket) => `Usia ${bucket}`,

      quickCardTitle: 'Tren Masa Kerja',
      quickCardSub: 'Pola tingkat resign dari <2 Thn hingga >10 Thn',
      quickPeakLabel: 'Tertinggi',
      quickLowLabel: 'Terendah',
      quickTenureInsight: (peakLbl, peakRate, lowLbl, lowRate) =>
        `Risiko resign tertinggi pada masa kerja ${peakLbl} (${peakRate}) dan turun stabil hingga ${lowLbl} (${lowRate}).`,

      // Tab 1, baris 3
      tableTitle: 'Attrition per Jabatan (Risiko Tertinggi)',
      tableSub: 'Diurutkan dari risiko tertinggi. Klik baris untuk menyaring jabatan.',
      tableCaption: 'Tabel tingkat attrition per jabatan diurutkan dari risiko tertinggi',
      colJobRole: 'Jabatan',
      colDepartment: 'Departemen',
      colHeadcount: 'Karyawan',
      colAttritionPct: 'Attrition %',
      colStatus: 'Status',
      statusHigh: 'Risiko Tinggi',
      statusMed: 'Risiko Sedang',
      statusLow: 'Risiko Rendah',
      multiDept: 'Lintas Dept',

      ageCardTitle: 'Profil Risiko Usia',
      ageCardSub: 'Tingkat attrition per kelompok usia (tahun)',
      ageLabels: {
        '<25': '<25 Thn',
        '25-34': '25-34 Thn',
        '35-44': '35-44 Thn',
        '45+': '45+ Thn'
      },
      ageInsight: (label, attr, total, mult) =>
        `Kelompok ${label} paling rentan: ${attr} dari ${total} karyawan resign (${mult}x rata-rata).`,

      // Tab 2: Pemicu Resign
      drvScopeNote: 'Kartu dan grafik lembur menampilkan Yes dan No sekaligus, jadi filter Lembur tidak menyempitkannya. Filter lain tetap berlaku.',
      drvOtTitle: 'Perbandingan Lembur',
      drvOtSub: 'Tingkat attrition karyawan lembur vs non-lembur',
      drvLegendYes: 'Lembur: Yes',
      drvLegendNo: 'Lembur: No',
      drvResignRatio: (attr, total) => `${attr} dari ${total} karyawan resign`,
      drvOtMultiplier: (x) => `${x}x lebih tinggi saat lembur`,
      drvHotTitle: 'Titik Risiko Tertinggi',
      drvHotSub: 'Lembur: Yes dan WLB (keseimbangan kerja) skor 1',
      drvHotMultiple: (x) => `${x}x rata-rata`,
      drvHotMarker: (rate) => `Rata-rata ${rate}`,
      drvSmallSample: (n) => `Sampel kecil (n=${n}). Baca sebagai sinyal awal.`,
      drvNoSample: 'Tidak ada sampel pada filter ini',
      drvOtChartTitle: 'Dampak Lembur (OverTime)',
      drvOtChartSub: 'Perbandingan horizontal Yes vs No dengan garis rata-rata.',
      drvOtChartAria: 'Grafik batang horizontal perbandingan lembur Yes dan No',
      drvOtInsight: (mult) => `Karyawan lembur memiliki risiko resign ${mult}x lipat dibanding non-lembur.`,
      drvOtInsightSingle: 'Tambahkan perbandingan Yes dan No untuk melihat rasio risiko lembur.',
      drvWlbTitle: 'Matriks Risiko: Lembur x Work-Life Balance',
      drvWlbSub: 'Heatmap 2x4 tingkat attrition berdasarkan status lembur dan skor WLB 1-4.',
      drvWlbChartAria: 'Matriks heatmap 2 kali 4 lembur dan skor keseimbangan kerja',
      drvWlbRowYes: 'OverTime: Yes',
      drvWlbRowNo: 'OverTime: No',
      drvWlbInsight: (rate, attr, total) => `Lonjakan tertinggi terjadi pada WLB Skor 1 + Lembur (${rate}, ${attr}/${total} resign).`,
      drvJobSatTitle: 'Kepuasan Kerja (JobSatisfaction Skor 1-4)',
      drvJobSatSub: 'Lollipop chart tingkat attrition per skor kepuasan dengan garis rata-rata.',
      drvJobSatChartAria: 'Lollipop chart tingkat attrition per skor kepuasan kerja',
      drvJobSatInsight: (topScore, topRate, lowScore, lowRate) => `Skor ${topScore} mencatat attrition tertinggi (${topRate}), turun menjadi ${lowRate} pada Skor ${lowScore}.`,
      drvMaritalTitle: 'Status Pernikahan (MaritalStatus)',
      drvMaritalSub: 'Horizontal bar chart nilai asli dataset dengan garis rata-rata.',
      drvMaritalChartAria: 'Grafik batang horizontal tingkat attrition per status pernikahan',
      drvMaritalInsight: (topLabel, topRate, lowLabel, lowRate) => `Kelompok ${topLabel} paling rentan resign (${topRate}), jauh di atas ${lowLabel} (${lowRate}).`,
      scoreLabel: (n) => `Skor ${n}`,

      // Tab 4: Rekomendasi
      recTitle: 'Rekomendasi Operasional SDM',
      recSub: 'Lima prioritas berbasis temuan dataset. Klik "Lihat bukti" untuk membuka data pendukungnya.',
      recActionHint: 'Lihat bukti →',
      recEvidenceIn: (tab) => `Bukti di tab ${tab}`,
      recList: [
        {
          id: 'overtime',
          tag: 'Beban Lembur',
          title: 'Monitoring & Pelaporan Jam Lembur',
          detail: (f) =>
            `Attrition lembur mencapai ${formatPercent(f.otYesRate, 'id', 2)} (vs ${formatPercent(f.otNoRate, 'id', 2)} non-lembur) dan ${formatPercent(f.hotspotRate, 'id', 2)} pada WLB skor 1. Buat sistem tracking jam lembur bulanan per divisi sebagai early warning ke manajer.`,
          toast: 'Menampilkan bukti: Beban Lembur (OverTime = Yes)',
          evidenceTab: 'tabDrivers'
        },
        {
          id: 'sales',
          tag: 'Retensi Sales',
          title: 'Survei Singkat & Dokumentasi Exit Interview Sales',
          detail: (f) =>
            `Sales Representative mencatat attrition tertinggi (${formatPercent(f.salesRepRate, 'id', 2)}). Susun pulse survey berkala dan rapikan dokumentasi exit interview khusus tim Sales.`,
          toast: 'Menampilkan bukti: Retensi Sales (JobRole = Sales Representative)',
          evidenceTab: 'tabOverview'
        },
        {
          id: 'onboarding',
          tag: 'Karyawan Baru',
          title: 'Struktur Program Onboarding 30-60-90 Hari',
          detail: (f) =>
            `Masa kerja <2 tahun paling rentan resign (${formatPercent(f.tenureLt2Rate, 'id', 2)}). Rancang jadwal orientasi terstruktur dan sesi evaluasi adaptasi di bulan ke-3 dan ke-6.`,
          toast: 'Menampilkan bukti: Karyawan Baru (Masa Kerja <2 Tahun)',
          evidenceTab: 'tabOverview'
        },
        {
          id: 'compensation',
          tag: 'Kompensasi',
          title: 'Laporan Perbandingan Rentang Gaji (People Reporting)',
          detail: (f) =>
            `Rata-rata gaji karyawan resign (${formatCurrency(f.incomeLeft)}) lebih rendah ~${formatInt(f.incomeGapPct, 'id')}% dari yang bertahan (${formatCurrency(f.incomeStay)}). Siapkan laporan berkala rentang gaji posisi entry-level (Sales Representative & Laboratory Technician).`,
          toast: 'Menampilkan bukti: Perbandingan Rata-rata Gaji Bulanan',
          evidenceTab: 'tabOverview'
        },
        {
          id: 'rd-top',
          tag: 'Top Performer R&D',
          title: 'Pemetaan Kebutuhan Training Top Performer R&D',
          detail: (f) =>
            `Karyawan Rating 4 di R&D memiliki attrition lebih tinggi (${formatPercent(f.rdRating4Rate, 'id', 2)}) dibanding Rating 3 (${formatPercent(f.rdRating3Rate, 'id', 2)}). Petakan kebutuhan pelatihan dan pengembangan kompetensi khusus untuk talenta R&D.`,
          toast: 'Menampilkan bukti: Departemen Research & Development',
          evidenceTab: 'tabOverview'
        }
      ],
      toastReset: 'Reset',
      toastCloseAria: 'Tutup notifikasi',

      tenureLabels: {
        '<2': '<2 Thn',
        '2-5': '2-5 Thn',
        '6-10': '6-10 Thn',
        '>10': '>10 Thn'
      },
      tenureLongLabels: {
        '<2': '<2 Tahun',
        '2-5': '2-5 Tahun',
        '6-10': '6-10 Tahun',
        '>10': '>10 Tahun'
      },

      tooltipTotal: 'Total Karyawan',
      tooltipActive: 'Aktif (No)',
      tooltipAttrition: 'Resign (Yes)',
      tooltipRate: 'Tingkat Attrition',
      tooltipAvgIncome: 'Rata-rata Gaji Bulanan',
      tooltipClickDept: 'Klik untuk menyaring / melepas filter Departemen ini',
      noChartData: 'Tidak ada data untuk kombinasi filter ini.',

      stageUpcoming: 'Tahap Berikutnya',
      backToOverview: 'Kembali ke Ringkasan',

      // Tab 3: Kompensasi
      compGapTitle: 'Kesenjangan Gaji Bulanan',
      compGapSub: 'Perbandingan rata-rata MonthlyIncome karyawan aktif vs resign',
      compGapActiveLabel: 'Aktif (No)',
      compGapAttrLabel: 'Resign (Yes)',
      compGapBadge: (pct) => `~${pct}% lebih rendah saat resign`,
      compGapBadgeHigher: (pct) => `+${pct}% lebih tinggi saat resign`,
      compPerfTitle: 'Kinerja & Retensi (Performance Rating)',
      compPerfSub: 'Tingkat attrition karyawan Rating 3 vs Rating 4',
      compRating3: 'Rating 3',
      compRating4: 'Rating 4',
      compPerfRdNote: (r4, r3) => `Catatan R&D: karyawan Rating 4 lebih berisiko resign (${r4} vs ${r3} pada Rating 3).`,
      compPerfRdEmpty: 'Catatan R&D: tidak ada sampel R&D pada kombinasi filter ini.',
      compIncomeChartTitle: 'Attrition per Kelompok Gaji (Monthly Income)',
      compIncomeChartSub: 'Horizontal bar chart 4 rentang gaji bulanan dengan garis rata-rata.',
      compIncomeChartAria: 'Grafik batang horizontal tingkat attrition per kelompok gaji bulanan',
      compIncomeLabels: {
        '<3000': '<$3.000',
        '3000-5000': '$3.000-$5.000',
        '5000-10000': '$5.000-$10.000',
        '>10000': '>$10.000'
      },
      compIncomeInsight: (topLbl, topRate, lowLbl, lowRate) =>
        `Kelompok gaji ${topLbl} paling rentan resign (${topRate}), sedangkan ${lowLbl} paling stabil (${lowRate}).`,
      compLevelTitle: 'Retensi per Job Level & Stock Option',
      compLevelSub: 'Bandingkan risiko resign berdasarkan jenjang jabatan atau opsi saham.',
      compLevelAria: 'Grafik lollipop retensi per job level atau stock option',
      compSwitchAria: 'Pilih dimensi Job Level atau Stock Option',
      compSwitchLevel: 'Job Level',
      compSwitchStock: 'Stock Option',
      compLevelLabel: (n) => `Level ${n}`,
      compStockLabel: (n) => `Opsi ${n}`,
      compLevelInsight: (topLbl, topRate, lowLbl, lowRate) =>
        `${topLbl} mencatat attrition tertinggi (${topRate}), jauh di atas ${lowLbl} (${lowRate}).`,
      compHikeTitle: 'Kenaikan Gaji (Percent Salary Hike)',
      compHikeSub: 'Tingkat attrition berdasarkan persentase kenaikan gaji tahunan.',
      compHikeAria: 'Grafik batang tingkat attrition per kelompok kenaikan gaji',
      compHikeInsight: (minRate, maxRate) =>
        `Tingkat attrition relatif merata di seluruh kelompok kenaikan gaji (${minRate} hingga ${maxRate}), menandakan gaji pokok lebih berpengaruh.`,
      compDeptPerfTitle: 'Performance Rating (3 vs 4) per Departemen',
      compDeptPerfSub: 'Perbandingan tingkat attrition Rating 3 vs Rating 4 pada Sales, R&D, dan HR.',
      compDeptPerfAria: 'Grafik batang berkelompok performance rating 3 vs 4 per departemen',
      compDeptPerfInsight: (r4, r3) =>
        `R&D adalah divisi dengan attrition Rating 4 (${r4}) lebih tinggi dibanding Rating 3 (${r3}), perlu fokus retensi top performer.`,

      // Tab 5: SQL & Metode
      methodWorkflowTitle: 'Metodologi & Audit Data',
      methodWorkflowSub: 'Alur pengolahan 1.470 data karyawan dari pembersihan hingga pelaporan operasional SDM.',
      methodDatasetMeta: '1.470 baris · 32 kolom · 0 kosong',
      methodStep1Title: 'Pembersihan Data',
      methodStep1DescPre: 'Audit kualitas pada 1.470 baris dataset IBM HR melalui ',
      methodStep1LinkText: 'web DataCare',
      methodStep1DescPost: ' untuk memastikan nol nilai kosong dan menghapus tiga kolom konstan.',
      methodStep1Spec: 'Dihapus: EmployeeCount, Over18, StandardHours',
      methodOpenDataCare: 'Buka DataCare ↗',
      methodStep2Title: 'Validasi Kueri SQL',
      methodStep2Desc: 'Seluruh agregasi KPI, matriks lembur, skor Work-Life Balance, dan rentang gaji diverifikasi ulang dengan SQL sebelum divisualisasikan.',
      methodStep2Spec: '6 kueri analitik utama · referensi di bawah',
      methodStep3Title: 'Pelaporan Operasional SDM',
      methodStep3Desc: 'Penyajian metrik dua bahasa (ID/EN) dengan filter lintas departemen, jabatan, gender, dan lembur untuk membantu prioritas retensi.',
      methodStep3Spec: 'Kalkulasi real-time langsung dari hr_attrition_clean.csv',
      methodLicenseTitle: 'Sumber Data & Lisensi',
      methodLicenseDesc: 'Dataset IBM HR Analytics Employee Attrition & Performance (file asli: WA_Fn-UseC_-HR-Employee-Attrition.csv, 1.470 baris, 35 kolom awal) via Kaggle. Catatan: lisensi Apache 2.0 pada notebook rujukan berlaku untuk kode/notebook, terpisah dari ketentuan dataset aslinya.',
      methodSqlTitle: 'Dokumentasi Kueri SQL Utama',
      methodSqlSub: 'Pilih kueri di bawah untuk meninjau logika perhitungan dan menyalin kode SQL.',
      methodSqlTabsAria: 'Pemilih kueri SQL utama',
      btnCopySql: 'Salin SQL',
      btnCopiedSql: 'Tersalin',
      sqlQueries: [
        {
          id: 'kpi',
          short: 'KPI Utama',
          title: 'KPI Utama & Attrition Rate Global',
          desc: 'Menghitung total karyawan, karyawan aktif, jumlah resign, attrition rate (%), dan rata-rata gaji bulanan.'
        },
        {
          id: 'dept-role',
          short: 'Dept & JobRole',
          title: 'Attrition per Departemen & Jabatan (JobRole)',
          desc: 'Mengelompokkan tingkat attrition per departemen dan jabatan, diurutkan dari risiko tertinggi.'
        },
        {
          id: 'ot-wlb',
          short: 'Lembur x WLB',
          title: 'Matriks Lembur (OverTime) x Work-Life Balance',
          desc: 'Memetakan kombinasi status lembur (Yes/No) dengan skor WorkLifeBalance 1-4 untuk menemukan titik burnout.'
        },
        {
          id: 'tenure-age',
          short: 'Masa Kerja & Usia',
          title: 'Kelompok Masa Kerja (Tenure) & Usia (Age Group)',
          desc: 'Mengelompokkan YearsAtCompany (<2, 2-5, 6-10, >10) dan Age (<25, 25-34, 35-44, 45+) terhadap attrition.'
        },
        {
          id: 'income',
          short: 'Gaji Bulanan',
          title: 'Perbandingan Gaji Bulanan (Active vs Attrition)',
          desc: 'Membandingkan rata-rata MonthlyIncome antara karyawan bertahan (No) dan resign (Yes) serta distribusi rentang gaji.'
        },
        {
          id: 'perf-dept',
          short: 'Rating per Dept',
          title: 'Performance Rating per Departemen',
          desc: 'Membandingkan attrition rate antara PerformanceRating 3 dan 4 pada tiap departemen (Sales, R&D, HR).'
        }
      ],

      footerSource: 'Sumber: IBM HR Analytics (WA_Fn-UseC_-HR-Employee-Attrition.csv) · DataCare Web',
      footerStage: 'Lengkap · 5 Tab Analitik SDM Interaktif'
    },

    en: {
      pageTitle: 'HR Attrition & Employee Performance',
      skipToContent: 'Skip to main content',
      brandShort: 'HR Analytics',
      greetingTitle: 'HR Attrition & Employee Performance',
      greetingSubtitle: (shown, total) => `hr_attrition_clean.csv · Showing ${shown} of ${total} rows`,
      langGroupLabel: 'Language selector',
      switchToDark: 'Dark Mode',
      switchToLight: 'Light Mode',
      tablistLabel: 'Primary dashboard navigation',
      sidebarLabel: 'Quick navigation and filter shortcuts',
      filterBarAria: 'Dashboard heading and global filters',
      chartViewAria: 'Chart dimension selector',
      mainChartAria: 'Attrition rate bar chart',
      sparklineAria: 'Tenure cohort attrition trend sparkline',

      tabOverview: 'Overview',
      tabDrivers: 'Drivers',
      tabCompensation: 'Compensation',
      tabRecommendations: 'Recommendations',
      tabMethodology: 'SQL & Method',

      railOverview: 'Overview',
      railDrivers: 'Drivers',
      railCompensation: 'Compensation',
      railRecommendations: 'Recommendations',
      railMethodology: 'SQL & Method',
      railOvertimeToggle: 'Quick Filter: OverTime = Yes',
      railSalesRepToggle: 'Quick Filter: Job Role = Sales Representative',
      railReset: 'Reset All Filters',

      globalFiltersTitle: 'Global Filters',
      filterDepartment: 'DEPARTMENT',
      filterJobRole: 'JOB ROLE',
      filterGender: 'GENDER',
      filterOverTime: 'OVERTIME',
      chipDepartment: 'Department',
      chipJobRole: 'Job Role',
      chipGender: 'Gender',
      chipOverTime: 'OverTime',
      allDepartments: 'All Departments',
      allJobRoles: 'All Job Roles',
      allGenders: 'All Genders',
      allOverTime: 'All OverTime',
      resetFilter: 'Reset Filters',

      emptyTitle: 'No matching employees found',
      emptyDesc: 'The selected filter combination returned 0 employees. Reset filters to view the full dataset.',

      kpiRateTitle: 'Attrition Rate',
      kpiRateSub: (attr, total) => `${attr} of ${total} employees resigned`,
      kpiActiveTitle: 'Active Employees',
      kpiActiveSub: 'Retained active workforce',
      retentionBadge: (pct) => `${pct} Retention`,
      kpiIncomeTitle: 'Avg Monthly Income',
      kpiIncomeSub: (activeInc, attrInc) => `Active ${activeInc} · Attrition ${attrInc}`,
      kpiOvertimeTitle: 'Overtime Impact',
      kpiOvertimeBadge: (x) => `${x}x higher with overtime`,
      kpiOvertimeSub: (yesStr, noStr, wlbRate) => `Yes (${yesStr}) · No (${noStr}) · WLB 1: ${wlbRate}`,
      kpiNoData: 'No data in current filter',

      chartTitleDept: 'Attrition Rate (%) by Department',
      chartTitleTenure: 'Attrition Rate (%) by Tenure Group',
      chartTitleAge: 'Attrition Rate (%) by Age Group',
      chartSubDept: 'Terracotta >= average, forest green < average. Click a department bar to filter.',
      chartSubOther: 'Terracotta >= average, forest green < average.',
      chartViewDept: 'Department',
      chartViewTenure: 'Tenure',
      chartViewAge: 'Age Group',
      legendAboveAvg: '>= Average',
      legendBelowAvg: '< Average',
      avgLabel: (rate) => `Average ${rate}`,
      groupLabelDept: 'Department',
      groupLabelTenure: 'Tenure Group',
      ageTooltipLabel: (bucket) => `Age ${bucket}`,

      quickCardTitle: 'Tenure Trend',
      quickCardSub: 'Attrition curve from <2 Yrs to >10 Yrs',
      quickPeakLabel: 'Peak',
      quickLowLabel: 'Lowest',
      quickTenureInsight: (peakLbl, peakRate, lowLbl, lowRate) =>
        `Attrition peaks in the ${peakLbl} tenure cohort (${peakRate}) and steadily declines to ${lowLbl} (${lowRate}).`,

      tableTitle: 'Attrition by Job Role (Top Risk)',
      tableSub: 'Sorted highest risk first. Click any row to filter by role.',
      tableCaption: 'Job role attrition rates sorted from highest risk to lowest',
      colJobRole: 'Job Role',
      colDepartment: 'Department',
      colHeadcount: 'Headcount',
      colAttritionPct: 'Attrition %',
      colStatus: 'Status',
      statusHigh: 'High Risk',
      statusMed: 'Med Risk',
      statusLow: 'Low Risk',
      multiDept: 'Multi-Dept',

      ageCardTitle: 'Age Risk Profile',
      ageCardSub: 'Attrition rate by age group (years)',
      ageLabels: {
        '<25': '<25 Yrs',
        '25-34': '25-34 Yrs',
        '35-44': '35-44 Yrs',
        '45+': '45+ Yrs'
      },
      ageInsight: (label, attr, total, mult) =>
        `The ${label} group is most at risk: ${attr} of ${total} employees resigned (${mult}x the average).`,

      drvScopeNote: 'Overtime cards and charts show Yes and No together, so the OverTime filter does not narrow them. All other filters still apply.',
      drvOtTitle: 'Overtime Comparison',
      drvOtSub: 'Attrition rate of overtime vs non-overtime staff',
      drvLegendYes: 'OverTime: Yes',
      drvLegendNo: 'OverTime: No',
      drvResignRatio: (attr, total) => `${attr} of ${total} employees resigned`,
      drvOtMultiplier: (x) => `${x}x higher with overtime`,
      drvHotTitle: 'Highest Risk Point',
      drvHotSub: 'OverTime: Yes and WLB (work-life balance) score 1',
      drvHotMultiple: (x) => `${x}x average`,
      drvHotMarker: (rate) => `Average ${rate}`,
      drvSmallSample: (n) => `Small sample (n=${n}). Read as an early signal.`,
      drvNoSample: 'No sample in this filter',
      drvOtChartTitle: 'Overtime Impact (OverTime)',
      drvOtChartSub: 'Horizontal Yes vs No comparison against the average benchmark.',
      drvOtChartAria: 'Horizontal comparison bar chart for OverTime Yes vs No',
      drvOtInsight: (mult) => `Overtime employees face ${mult}x higher attrition risk than non-overtime staff.`,
      drvOtInsightSingle: 'Include both Yes and No records to compare the overtime risk ratio.',
      drvWlbTitle: 'Risk Matrix: OverTime x Work-Life Balance',
      drvWlbSub: '2x4 heatmap of attrition rates across overtime status and WLB scores 1-4.',
      drvWlbChartAria: '2 by 4 heatmap matrix of overtime and work-life balance score',
      drvWlbRowYes: 'OverTime: Yes',
      drvWlbRowNo: 'OverTime: No',
      drvWlbInsight: (rate, attr, total) => `Risk peaks sharply at WLB Score 1 + OverTime (${rate}, ${attr}/${total} resigned).`,
      drvJobSatTitle: 'Job Satisfaction (Score 1-4)',
      drvJobSatSub: 'Lollipop chart of attrition rate by satisfaction score with average line.',
      drvJobSatChartAria: 'Lollipop chart of attrition rate by job satisfaction score',
      drvJobSatInsight: (topScore, topRate, lowScore, lowRate) => `Score ${topScore} shows the highest attrition (${topRate}), dropping to ${lowRate} at Score ${lowScore}.`,
      drvMaritalTitle: 'Marital Status (MaritalStatus)',
      drvMaritalSub: 'Horizontal bar chart of original dataset categories with average line.',
      drvMaritalChartAria: 'Horizontal bar chart of attrition rate by marital status',
      drvMaritalInsight: (topLabel, topRate, lowLabel, lowRate) => `${topLabel} employees show the highest attrition (${topRate}), well above ${lowLabel} (${lowRate}).`,
      scoreLabel: (n) => `Score ${n}`,

      recTitle: 'HR Operational Recommendations',
      recSub: 'Five priorities based on dataset findings. Click "View evidence" to open the supporting data.',
      recActionHint: 'View evidence →',
      recEvidenceIn: (tab) => `Evidence in ${tab} tab`,
      recList: [
        {
          id: 'overtime',
          tag: 'Overtime Load',
          title: 'Monthly Overtime Tracking & Reporting',
          detail: (f) =>
            `Overtime attrition reaches ${formatPercent(f.otYesRate, 'en', 2)} (vs ${formatPercent(f.otNoRate, 'en', 2)} non-overtime) and ${formatPercent(f.hotspotRate, 'en', 2)} at WLB score 1. Build a monthly division overtime tracker as an early warning for managers.`,
          toast: 'Showing evidence: Overtime Load (OverTime = Yes)',
          evidenceTab: 'tabDrivers'
        },
        {
          id: 'sales',
          tag: 'Sales Retention',
          title: 'Sales Pulse Surveys & Exit Interview Documentation',
          detail: (f) =>
            `Sales Representative records the highest attrition (${formatPercent(f.salesRepRate, 'en', 2)}). Run periodic pulse surveys and standardize exit interview logs for the Sales team.`,
          toast: 'Showing evidence: Sales Retention (JobRole = Sales Representative)',
          evidenceTab: 'tabOverview'
        },
        {
          id: 'onboarding',
          tag: 'New Hires',
          title: 'Structured 30-60-90 Day Onboarding Program',
          detail: (f) =>
            `Tenure <2 years is most prone to resign (${formatPercent(f.tenureLt2Rate, 'en', 2)}). Design a structured orientation schedule with adaptation check-ins at month 3 and month 6.`,
          toast: 'Showing evidence: New Hires (Tenure <2 Years)',
          evidenceTab: 'tabOverview'
        },
        {
          id: 'compensation',
          tag: 'Compensation',
          title: 'Salary Band Benchmarking Report (People Reporting)',
          detail: (f) =>
            `Average pay of resigning staff (${formatCurrency(f.incomeLeft)}) is ~${formatInt(f.incomeGapPct, 'en')}% lower than retained staff (${formatCurrency(f.incomeStay)}). Prepare recurring pay band reports for entry-level roles (Sales Representative & Laboratory Technician).`,
          toast: 'Showing evidence: Average Monthly Income Comparison',
          evidenceTab: 'tabOverview'
        },
        {
          id: 'rd-top',
          tag: 'R&D Top Performers',
          title: 'Training Needs Mapping for R&D Top Performers',
          detail: (f) =>
            `Rating 4 staff in R&D show higher attrition (${formatPercent(f.rdRating4Rate, 'en', 2)}) than Rating 3 (${formatPercent(f.rdRating3Rate, 'en', 2)}). Map targeted training and capability programs for R&D talent.`,
          toast: 'Showing evidence: Research & Development Department',
          evidenceTab: 'tabOverview'
        }
      ],
      toastReset: 'Reset',
      toastCloseAria: 'Dismiss notification',

      tenureLabels: {
        '<2': '<2 Yrs',
        '2-5': '2-5 Yrs',
        '6-10': '6-10 Yrs',
        '>10': '>10 Yrs'
      },
      tenureLongLabels: {
        '<2': '<2 Years',
        '2-5': '2-5 Years',
        '6-10': '6-10 Years',
        '>10': '>10 Years'
      },

      tooltipTotal: 'Total Employees',
      tooltipActive: 'Active (No)',
      tooltipAttrition: 'Attrition (Yes)',
      tooltipRate: 'Attrition Rate',
      tooltipAvgIncome: 'Avg Monthly Income',
      tooltipClickDept: 'Click to toggle filter for this Department',
      noChartData: 'No data to display for this filter selection.',

      stageUpcoming: 'Upcoming Stage',
      backToOverview: 'Back to Overview',

      // Tab 3: Compensation
      compGapTitle: 'Monthly Income Gap',
      compGapSub: 'Average MonthlyIncome comparison: Active vs Attrition',
      compGapActiveLabel: 'Active (No)',
      compGapAttrLabel: 'Attrition (Yes)',
      compGapBadge: (pct) => `~${pct}% lower for resignations`,
      compGapBadgeHigher: (pct) => `+${pct}% higher for resignations`,
      compPerfTitle: 'Performance & Retention (Performance Rating)',
      compPerfSub: 'Attrition rate comparison for Rating 3 vs Rating 4',
      compRating3: 'Rating 3',
      compRating4: 'Rating 4',
      compPerfRdNote: (r4, r3) => `R&D note: Rating 4 staff resign at a higher rate (${r4} vs ${r3} for Rating 3).`,
      compPerfRdEmpty: 'R&D note: no R&D sample in the current filter selection.',
      compIncomeChartTitle: 'Attrition by Monthly Income Band',
      compIncomeChartSub: 'Horizontal bar chart across 4 salary bands with average benchmark.',
      compIncomeChartAria: 'Horizontal bar chart of attrition rate by monthly income band',
      compIncomeLabels: {
        '<3000': '<$3,000',
        '3000-5000': '$3,000-$5,000',
        '5000-10000': '$5,000-$10,000',
        '>10000': '>$10,000'
      },
      compIncomeInsight: (topLbl, topRate, lowLbl, lowRate) =>
        `The ${topLbl} band is most vulnerable (${topRate}), while ${lowLbl} is the most stable (${lowRate}).`,
      compLevelTitle: 'Retention by Job Level & Stock Option',
      compLevelSub: 'Compare attrition risk across job hierarchy or equity grant tiers.',
      compLevelAria: 'Lollipop chart of retention by job level or stock option level',
      compSwitchAria: 'Switch between Job Level and Stock Option',
      compSwitchLevel: 'Job Level',
      compSwitchStock: 'Stock Option',
      compLevelLabel: (n) => `Level ${n}`,
      compStockLabel: (n) => `Option ${n}`,
      compLevelInsight: (topLbl, topRate, lowLbl, lowRate) =>
        `${topLbl} shows the highest attrition (${topRate}), well above ${lowLbl} (${lowRate}).`,
      compHikeTitle: 'Salary Hike (Percent Salary Hike)',
      compHikeSub: 'Attrition rate grouped by annual salary hike percentage.',
      compHikeAria: 'Bar chart of attrition rate by percent salary hike bracket',
      compHikeInsight: (minRate, maxRate) =>
        `Attrition stays flat across hike brackets (${minRate} to ${maxRate}), indicating base pay matters more than annual raise size.`,
      compDeptPerfTitle: 'Performance Rating (3 vs 4) by Department',
      compDeptPerfSub: 'Grouped comparison of Rating 3 vs Rating 4 attrition in Sales, R&D, and HR.',
      compDeptPerfAria: 'Grouped bar chart of performance rating 3 vs 4 by department',
      compDeptPerfInsight: (r4, r3) =>
        `R&D is the department where Rating 4 attrition (${r4}) exceeds Rating 3 (${r3}), signaling a top-performer retention gap.`,

      // Tab 5: SQL & Method
      methodWorkflowTitle: 'Methodology & Data Audit',
      methodWorkflowSub: 'End-to-end processing of 1,470 employee records from data cleaning to HR operational reporting.',
      methodDatasetMeta: '1,470 rows · 32 columns · 0 missing',
      methodStep1Title: 'Data Cleaning',
      methodStep1DescPre: 'Quality audit on 1,470 IBM HR records through the ',
      methodStep1LinkText: 'DataCare web tool',
      methodStep1DescPost: ' to confirm zero missing values and drop three constant columns.',
      methodStep1Spec: 'Dropped: EmployeeCount, Over18, StandardHours',
      methodOpenDataCare: 'Open DataCare ↗',
      methodStep2Title: 'SQL Query Validation',
      methodStep2Desc: 'Every KPI aggregation, overtime matrix, Work-Life Balance cohort, and pay band metric was cross-checked in SQL prior to charting.',
      methodStep2Spec: '6 core analytical queries · reference below',
      methodStep3Title: 'HR Operational Reporting',
      methodStep3Desc: 'Bilingual (ID/EN) reporting with cross-filtering by department, role, gender, and overtime to guide retention priorities.',
      methodStep3Spec: 'Computed live directly from hr_attrition_clean.csv',
      methodLicenseTitle: 'Data Source & License',
      methodLicenseDesc: 'IBM HR Analytics Employee Attrition & Performance dataset (source file: WA_Fn-UseC_-HR-Employee-Attrition.csv, 1,470 rows, 35 initial columns) via Kaggle. Note: the Apache 2.0 license on the reference notebook applies to code/notebook only, separate from the underlying dataset terms.',
      methodSqlTitle: 'Core SQL Query Documentation',
      methodSqlSub: 'Select a query below to inspect the analytical logic and copy the SQL code.',
      methodSqlTabsAria: 'Selector for core SQL queries',
      btnCopySql: 'Copy SQL',
      btnCopiedSql: 'Copied',
      sqlQueries: [
        {
          id: 'kpi',
          short: 'Core KPIs',
          title: 'Core KPIs & Global Attrition Rate',
          desc: 'Computes total headcount, active employees, resignations, attrition rate (%), and average monthly income.'
        },
        {
          id: 'dept-role',
          short: 'Dept & JobRole',
          title: 'Attrition by Department & JobRole',
          desc: 'Aggregates attrition rate by Department and JobRole, sorted from highest to lowest risk.'
        },
        {
          id: 'ot-wlb',
          short: 'OverTime x WLB',
          title: 'OverTime x Work-Life Balance Matrix',
          desc: 'Cross-tabulates OverTime (Yes/No) with WorkLifeBalance scores 1-4 to isolate burnout hotspots.'
        },
        {
          id: 'tenure-age',
          short: 'Tenure & Age',
          title: 'Tenure Group & Age Group Cohorts',
          desc: 'Buckets YearsAtCompany (<2, 2-5, 6-10, >10) and Age (<25, 25-34, 35-44, 45+) against attrition.'
        },
        {
          id: 'income',
          short: 'Monthly Income',
          title: 'Monthly Income Comparison (Active vs Attrition)',
          desc: 'Compares average MonthlyIncome between Active (No) and Attrition (Yes) plus salary band risk.'
        },
        {
          id: 'perf-dept',
          short: 'Rating by Dept',
          title: 'Performance Rating by Department',
          desc: 'Compares attrition rate between PerformanceRating 3 and 4 across Sales, R&D, and HR.'
        }
      ],

      footerSource: 'Source: IBM HR Analytics (WA_Fn-UseC_-HR-Employee-Attrition.csv) · DataCare Web',
      footerStage: 'Complete · 5-Tab Interactive HR Analytics'
    }
  };

  function safeNumber(value) {
    return typeof value === 'number' && Number.isFinite(value) ? value : 0;
  }

  function getLocale(lang) {
    return lang === 'id' ? 'id-ID' : 'en-US';
  }

  function formatInt(value, lang) {
    return new Intl.NumberFormat(getLocale(lang), {
      maximumFractionDigits: 0
    }).format(Math.round(safeNumber(value)));
  }

  function formatPercent(value, lang, decimals = 1) {
    const n = safeNumber(value);
    const formatted = new Intl.NumberFormat(getLocale(lang), {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(n);
    return `${formatted}%`;
  }

  function formatDecimal(value, lang, decimals = 1) {
    const n = safeNumber(value);
    return new Intl.NumberFormat(getLocale(lang), {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(n);
  }

  function formatCurrency(value) {
    const n = safeNumber(value);
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(Math.round(n));
  }

  const SQL_SNIPPETS = {
    kpi: `-- Core KPIs & Global Attrition Rate
SELECT
  COUNT(*) AS total_employees,
  SUM(CASE WHEN Attrition = 'No' THEN 1 ELSE 0 END) AS active_employees,
  SUM(CASE WHEN Attrition = 'Yes' THEN 1 ELSE 0 END) AS total_attrition,
  ROUND(
    100.0 * SUM(CASE WHEN Attrition = 'Yes' THEN 1 ELSE 0 END) / COUNT(*),
    2
  ) AS attrition_rate_pct,
  ROUND(AVG(MonthlyIncome), 2) AS avg_monthly_income
FROM hr_attrition_clean;`,

    'dept-role': `-- Attrition Rate by Department & JobRole
SELECT
  Department,
  JobRole,
  COUNT(*) AS headcount,
  SUM(CASE WHEN Attrition = 'Yes' THEN 1 ELSE 0 END) AS attrition_count,
  ROUND(
    100.0 * SUM(CASE WHEN Attrition = 'Yes' THEN 1 ELSE 0 END) / COUNT(*),
    2
  ) AS attrition_rate_pct
FROM hr_attrition_clean
GROUP BY Department, JobRole
ORDER BY attrition_rate_pct DESC, attrition_count DESC;`,

    'ot-wlb': `-- OverTime x Work-Life Balance Risk Matrix
SELECT
  OverTime,
  WorkLifeBalance,
  COUNT(*) AS total_employees,
  SUM(CASE WHEN Attrition = 'Yes' THEN 1 ELSE 0 END) AS attrition_count,
  ROUND(
    100.0 * SUM(CASE WHEN Attrition = 'Yes' THEN 1 ELSE 0 END) / COUNT(*),
    2
  ) AS attrition_rate_pct
FROM hr_attrition_clean
GROUP BY OverTime, WorkLifeBalance
ORDER BY OverTime DESC, WorkLifeBalance ASC;`,

    'tenure-age': `-- Tenure Group & Age Group Cohorts
SELECT
  CASE
    WHEN YearsAtCompany < 2 THEN '<2 Years'
    WHEN YearsAtCompany <= 5 THEN '2-5 Years'
    WHEN YearsAtCompany <= 10 THEN '6-10 Years'
    ELSE '>10 Years'
  END AS tenure_group,
  CASE
    WHEN Age < 25 THEN '<25'
    WHEN Age <= 34 THEN '25-34'
    WHEN Age <= 44 THEN '35-44'
    ELSE '45+'
  END AS age_group,
  COUNT(*) AS headcount,
  SUM(CASE WHEN Attrition = 'Yes' THEN 1 ELSE 0 END) AS attrition_count,
  ROUND(
    100.0 * SUM(CASE WHEN Attrition = 'Yes' THEN 1 ELSE 0 END) / COUNT(*),
    2
  ) AS attrition_rate_pct
FROM hr_attrition_clean
GROUP BY tenure_group, age_group
ORDER BY attrition_rate_pct DESC;`,

    income: `-- Monthly Income Comparison (Active vs Attrition)
SELECT
  Attrition,
  COUNT(*) AS employees,
  ROUND(AVG(MonthlyIncome), 2) AS avg_monthly_income,
  MIN(MonthlyIncome) AS min_income,
  MAX(MonthlyIncome) AS max_income
FROM hr_attrition_clean
GROUP BY Attrition;

-- Attrition Rate by Monthly Income Band
SELECT
  CASE
    WHEN MonthlyIncome < 3000 THEN '<$3,000'
    WHEN MonthlyIncome <= 5000 THEN '$3,000-$5,000'
    WHEN MonthlyIncome <= 10000 THEN '$5,000-$10,000'
    ELSE '>$10,000'
  END AS income_band,
  COUNT(*) AS headcount,
  ROUND(
    100.0 * SUM(CASE WHEN Attrition = 'Yes' THEN 1 ELSE 0 END) / COUNT(*),
    2
  ) AS attrition_rate_pct
FROM hr_attrition_clean
GROUP BY income_band
ORDER BY attrition_rate_pct DESC;`,

    'perf-dept': `-- Performance Rating (3 vs 4) by Department
SELECT
  Department,
  PerformanceRating,
  COUNT(*) AS headcount,
  SUM(CASE WHEN Attrition = 'Yes' THEN 1 ELSE 0 END) AS attrition_count,
  ROUND(
    100.0 * SUM(CASE WHEN Attrition = 'Yes' THEN 1 ELSE 0 END) / COUNT(*),
    2
  ) AS attrition_rate_pct
FROM hr_attrition_clean
GROUP BY Department, PerformanceRating
ORDER BY Department ASC, PerformanceRating ASC;`
  };

  window.HR_I18N = {
    TRANSLATIONS,
    SQL_SNIPPETS,
    t(lang, key, ...args) {
      const dict = TRANSLATIONS[lang] || TRANSLATIONS.id;
      const val = dict[key];
      if (typeof val === 'function') return val(...args);
      return val !== undefined ? val : key;
    },
    formatInt,
    formatPercent,
    formatDecimal,
    formatCurrency
  };
})();
