(function () {
  "use strict";

  let currentLang = "en";
  let currentMode = "url";
  let currentReport = null;
  let currentBatch = null;
  let selectedFile = null;
  let previewObjectUrl = null;
  let isScanning = false;

  const SVG_NS = "http://www.w3.org/2000/svg";
  const GAUGE_CIRCUMFERENCE = 144.51;

  const ICON_PATHS = {
    url: [
      { tag: "path", d: "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" },
      { tag: "path", d: "M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" },
    ],
    payload: [
      { tag: "polyline", points: "4 17 10 11 4 5" },
      { tag: "line", x1: "12", y1: "19", x2: "20", y2: "19" },
    ],
    email: [
      { tag: "rect", x: "2", y: "4", width: "20", height: "16", rx: "2" },
      { tag: "path", d: "m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" },
    ],
    file: [
      { tag: "path", d: "M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" },
      { tag: "polyline", points: "14 2 14 8 20 8" },
      { tag: "circle", cx: "11.5", cy: "14.5", r: "2.5" },
      { tag: "path", d: "M13.3 16.3 15 18" },
    ],
    batch: [
      { tag: "polygon", points: "12 2 2 7 12 12 22 7 12 2" },
      { tag: "polyline", points: "2 17 12 22 22 17" },
      { tag: "polyline", points: "2 12 12 17 22 12" },
    ],
    safe: [
      { tag: "path", d: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" },
      { tag: "path", d: "m9 12 2 2 4-4" },
    ],
    low: [
      { tag: "circle", cx: "12", cy: "12", r: "10" },
      { tag: "line", x1: "12", y1: "16", x2: "12", y2: "12" },
      { tag: "line", x1: "12", y1: "8", x2: "12.01", y2: "8" },
    ],
    medium: [
      { tag: "path", d: "M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" },
      { tag: "line", x1: "12", y1: "9", x2: "12", y2: "13" },
      { tag: "line", x1: "12", y1: "17", x2: "12.01", y2: "17" },
    ],
    high: [
      { tag: "polygon", points: "7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2" },
      { tag: "line", x1: "12", y1: "8", x2: "12", y2: "12" },
      { tag: "line", x1: "12", y1: "16", x2: "12.01", y2: "16" },
    ],
    critical: [
      { tag: "path", d: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" },
      { tag: "line", x1: "12", y1: "8", x2: "12", y2: "12" },
      { tag: "line", x1: "12", y1: "16", x2: "12.01", y2: "16" },
    ],
    check: [
      { tag: "polyline", points: "20 6 9 17 4 12" },
    ],
    copy: [
      { tag: "rect", x: "9", y: "9", width: "13", height: "13", rx: "2", ry: "2" },
      { tag: "path", d: "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" },
    ],
    arrowUpRight: [
      { tag: "line", x1: "7", y1: "17", x2: "17", y2: "7" },
      { tag: "polyline", points: "7 7 17 7 17 17" },
    ],
    toastSuccess: [
      { tag: "path", d: "M22 11.08V12a10 10 0 1 1-5.93-9.14" },
      { tag: "polyline", points: "22 4 12 14.01 9 11.01" },
    ],
    toastError: [
      { tag: "circle", cx: "12", cy: "12", r: "10" },
      { tag: "line", x1: "15", y1: "9", x2: "9", y2: "15" },
      { tag: "line", x1: "9", y1: "9", x2: "15", y2: "15" },
    ],
    toastInfo: [
      { tag: "circle", cx: "12", cy: "12", r: "10" },
      { tag: "line", x1: "12", y1: "16", x2: "12", y2: "12" },
      { tag: "line", x1: "12", y1: "8", x2: "12.01", y2: "8" },
    ],
  };

  const I18N = {
    en: {
      pageTitle: "CyberShield Defensive Security Analyzer",
      brandTitle: "CyberShield",
      navScanners: "SCANNERS",
      navWorkspace: "WORKSPACE",
      tabUrl: "URL & Phishing",
      tabPayload: "Payload & Injection",
      tabEmail: "Email Inspector",
      tabFile: "File & Image Scan",
      tabBatch: "Batch URL Scan",
      tabHistory: "Scan History",
      languageLabel: "Language",
      presetsHeading: "Safe Test Samples (Click to run immediately):",
      noPresetsForMode: "Paste a list of URLs below or click 'Load Sample URLs' to test batch scanning.",
      labelUrl: "Target URL (never fetched or opened):",
      labelPayload: "Payload or Query Input (SQLi, XSS, Path Traversal, Command Injection, SSRF):",
      labelEmail: "Email Headers & Body (From / Reply-To / Authentication-Results):",
      labelFile: "Upload a File or Image (max 10 MB, analyzed safely in memory):",
      labelBatch: "URL List (one URL per line, max 50 URLs):",
      dropTitle: "Drag & drop a file or image here, or click to browse",
      dropSub: "Supports PNG, JPG, GIF, WEBP, SVG, PDF, DOCX, ZIP, scripts, and binaries up to 10 MB.",
      btnScanUrl: "Run URL Security Scan",
      btnScanPayload: "Analyze Payload",
      btnScanEmail: "Inspect Email & Links",
      btnScanFile: "Inspect File Security",
      btnScanBatch: "Scan URL Batch",
      btnFillBatch: "Load Sample URLs",
      btnClear: "Clear",
      reportSectionTitle: "Analysis Results & Recommendations",
      emptyTitle: "Ready for Inspection",
      emptyDesc:
        "Choose a scanner from the sidebar or click any safe test sample above to view the full security report here.",
      capPhishing: "Phishing & Redirects",
      capFiles: "Magic Bytes & Polyglots",
      capPayloads: "SQLi / XSS / SSRF",
      reportSubheading: "Detailed Scan Breakdown",
      btnExportHtml: "Export HTML",
      btnExportMd: "Export Markdown",
      btnExportJson: "Export JSON",
      btnPrint: "Print",
      findingsHeading: "Detected Findings & Remediation",
      historyTitle: "Recent Scan History",
      historyDesc: "Review any scan executed in this session or reopen its detailed report.",
      btnClearHistory: "Clear History",
      historyEmpty: "No scans recorded in this session yet.",
      viewReport: "View Report",
      findingsWord: "findings",
      cleanFindingMsg:
        "No obvious risk indicators were found during static inspection. Keep verifying official sources and enforcing strong security controls.",
      catPrefix: "Category: ",
      evPrefix: "Observed Evidence: ",
      expPrefix: "Security Analysis: ",
      remPrefix: "Recommended Remediation: ",
      batchHeading: "Batch URL Scan Results",
      batchTotal: "Total Scanned",
      batchAvg: "Average Risk",
      batchCritical: "Critical",
      batchHigh: "High",
      batchMedium: "Medium",
      batchSafeLow: "Safe / Low",
      colUrl: "URL",
      colScore: "Score",
      colLevel: "Severity",
      colFindings: "Findings",
      errSelectFile: "Please select or drop a file or image before running the scan.",
      errGeneric: "An error occurred while running the scan.",
      errExport: "Unable to export the report.",
      toastScanDone: "Static security inspection completed.",
      toastBatchDone: "Batch URL scan completed.",
      toastCopied: "Copied target to clipboard.",
      toastExported: "Security report downloaded.",
      toastHistoryCleared: "Session scan history cleared.",
      toastSampleLoaded: "Sample URLs loaded into editor.",
      modeMeta: {
        url: {
          title: "URL & Phishing Analyzer",
          desc: "Detect phishing lookalikes, IDN homograph spoofing, open redirects, and embedded attack patterns without opening the URL.",
        },
        payload: {
          title: "Web Payload & Injection Analyzer",
          desc: "Inspect raw inputs or query strings for SQL Injection, XSS, Path Traversal, Command Injection, and SSRF signatures.",
        },
        email: {
          title: "Email Header & Spoofing Inspector",
          desc: "Audit SPF/DKIM/DMARC authentication headers, Reply-To mismatches, brand display spoofing, urgency cues, and embedded links.",
        },
        file: {
          title: "File & Image Security Scanner",
          desc: "Safely inspect magic bytes vs. extensions, polyglot payloads after image EOF, SVG XSS scripts, PDF/Office macros, EXIF leaks, and entropy.",
        },
        batch: {
          title: "Batch URL Scanner",
          desc: "Scan up to 50 URLs in a single pass with aggregate risk metrics and per-URL breakdown.",
        },
      },
    },
    ar: {
      pageTitle: "الدرع التحليلي | منصة الفحص الأمني الدفاعي",
      brandTitle: "الدرع التحليلي",
      navScanners: "أدوات الفحص",
      navWorkspace: "مساحة العمل",
      tabUrl: "فحص الروابط والتصيد",
      tabPayload: "فحص المدخلات والحقن",
      tabEmail: "فحص البريد الإلكتروني",
      tabFile: "فحص الملفات والصور",
      tabBatch: "فحص دفعي للروابط",
      tabHistory: "سجل الفحوصات",
      languageLabel: "اللغة",
      presetsHeading: "حالات اختبار آمنة جاهزة (اضغط للتجربة الفورية):",
      noPresetsForMode: "أدخل قائمة روابط بالأسفل أو اضغط على «تعبئة أمثلة تجريبية» لاختبار الفحص الدفعي.",
      labelUrl: "الرابط المراد فحصه (لن يتم فتحه أو الاتصال به):",
      labelPayload: "نص الاستعلام أو المدخل (SQLi, XSS, Path Traversal, CMD, SSRF):",
      labelEmail: "ترويسات البريد ونص الرسالة (From / Reply-To / Authentication-Results):",
      labelFile: "ارفع ملفاً أو صورة للفحص الأمني (بحد أقصى 10 ميجابايت داخل الذاكرة):",
      labelBatch: "قائمة الروابط (رابط واحد في كل سطر، بحد أقصى 50 رابطاً):",
      dropTitle: "اسحب وأفلت الملف أو الصورة هنا، أو اضغط للاختيار",
      dropSub: "يدعم PNG و JPG و GIF و WEBP و SVG و PDF و DOCX و ZIP والسكربتات حتى 10 ميجابايت.",
      btnScanUrl: "بدء فحص الرابط",
      btnScanPayload: "تحليل المدخل أمنياً",
      btnScanEmail: "فحص البريد والروابط",
      btnScanFile: "فحص أمان الملف",
      btnScanBatch: "فحص القائمة دفعة واحدة",
      btnFillBatch: "تعبئة أمثلة تجريبية",
      btnClear: "مسح",
      reportSectionTitle: "نتائج التحليل والتوصيات الوقائية",
      emptyTitle: "جاهز للفحص",
      emptyDesc: "اختر أداة فحص من القائمة الجانبية أو اضغط على أي حالة اختبار جاهزة لعرض التقرير التفصيلي هنا.",
      capPhishing: "التصيد وإعادة التوجيه",
      capFiles: "تواقيع الملفات والصور",
      capPayloads: "SQLi / XSS / SSRF",
      reportSubheading: "تفاصيل الفحص الأمني",
      btnExportHtml: "تصدير HTML",
      btnExportMd: "تصدير Markdown",
      btnExportJson: "تصدير JSON",
      btnPrint: "طباعة",
      findingsHeading: "المؤشرات المكتشفة والتوصيات الوقائية",
      historyTitle: "سجل الفحوصات الأخيرة",
      historyDesc: "استعرض أي فحص تم في هذه الجلسة أو أعد فتح تقريره التفصيلي.",
      btnClearHistory: "مسح السجل",
      historyEmpty: "لا توجد فحوصات مسجلة بعد في هذه الجلسة.",
      viewReport: "عرض التقرير",
      findingsWord: "مؤشرات",
      cleanFindingMsg:
        "لم يتم العثور على مؤشرات خطورة ظاهرة في التحليل الساكن. استمر بالتحقق من المصدر الرسمي وتفعيل المصادقة متعددة العوامل.",
      catPrefix: "الفئة: ",
      evPrefix: "الدليل المرصود: ",
      expPrefix: "التحليل الأمني: ",
      remPrefix: "الوقاية الموصى بها: ",
      batchHeading: "نتائج الفحص الدفعي للروابط",
      batchTotal: "إجمالي الروابط",
      batchAvg: "متوسط الخطورة",
      batchCritical: "حرج",
      batchHigh: "مرتفع",
      batchMedium: "متوسط",
      batchSafeLow: "آمن / منخفض",
      colUrl: "الرابط",
      colScore: "الدرجة",
      colLevel: "التصنيف",
      colFindings: "المؤشرات",
      errSelectFile: "يرجى اختيار أو إفلات ملف أو صورة قبل بدء الفحص.",
      errGeneric: "حدث خطأ أثناء تنفيذ الفحص.",
      errExport: "تعذر تصدير التقرير.",
      toastScanDone: "تم إتمام الفحص الأمني الساكن.",
      toastBatchDone: "اكتمل الفحص الدفعي للروابط.",
      toastCopied: "تم نسخ الهدف إلى الحافظة.",
      toastExported: "تم تنزيل التقرير الأمني.",
      toastHistoryCleared: "تم مسح سجل الجلسة.",
      toastSampleLoaded: "تمت تعبئة روابط تجريبية.",
      modeMeta: {
        url: {
          title: "محلل الروابط والتصيد الاحتيالي",
          desc: "كشف انتحال العلامات التجارية، تشابه الأحرف (IDN Homograph)، إعادة التوجيه المفتوحة، وأنماط الحقن دون فتح الرابط.",
        },
        payload: {
          title: "محلل المدخلات وأنماط الهجمات",
          desc: "فحص المدخلات لاكتشاف مؤشرات SQL Injection و XSS و Path Traversal و Command Injection و SSRF.",
        },
        email: {
          title: "مدقق ترويسات ونص البريد الإلكتروني",
          desc: "تحليل SPF/DKIM/DMARC، اختلاف Reply-To، انتحال اسم العرض، لغة الاستعجال، والروابط المضمنة.",
        },
        file: {
          title: "فاحص أمان الملفات والصور",
          desc: "التحقق من تطابق توقيع البايتات مع الامتداد، الحمولة المخفية بعد نهاية الصورة، سكربتات SVG، ماكرو PDF/Office، وبيانات EXIF.",
        },
        batch: {
          title: "الفحص الدفعي لقائمة الروابط",
          desc: "فحص حتى 50 رابطاً في طلب واحد مع ملخص إحصائي وتقرير تفصيلي لكل رابط.",
        },
      },
    },
  };

  const sidebar = document.getElementById("sidebar");
  const sidebarBackdrop = document.getElementById("sidebar-backdrop");
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const mobileCloseBtn = document.getElementById("mobile-close-btn");

  const navBtns = document.querySelectorAll(".nav-btn");
  const forms = document.querySelectorAll(".scan-form");
  const errorBanner = document.getElementById("error-banner");
  const errorBannerText = document.getElementById("error-banner-text");
  const scannerWorkspace = document.getElementById("scanner-workspace");
  const historyWorkspace = document.getElementById("history-workspace");
  const reportEmpty = document.getElementById("report-empty");
  const reportSkeleton = document.getElementById("report-skeleton");
  const reportContent = document.getElementById("report-content");
  const batchSummary = document.getElementById("batch-summary");
  const historyList = document.getElementById("history-list");
  const historyCountBadge = document.getElementById("history-count-badge");
  const toastContainer = document.getElementById("toast-container");

  const fileInput = document.getElementById("input-file");
  const dropZone = document.getElementById("file-drop-zone");
  const selectedFileCard = document.getElementById("selected-file-card");
  const selectedFileFallback = document.getElementById("selected-file-fallback");
  const safeImagePreview = document.getElementById("safe-image-preview");
  const selectedFileName = document.getElementById("selected-file-name");
  const selectedFileInfo = document.getElementById("selected-file-info");
  const copyTargetBtn = document.getElementById("copy-target-btn");

  const SAFE_RASTER_MIMES = new Set([
    "image/png",
    "image/jpeg",
    "image/gif",
    "image/webp",
    "image/bmp",
  ]);

  const SEV_COLORS = {
    safe: "#059669",
    low: "#0284c7",
    medium: "#d97706",
    high: "#ea580c",
    critical: "#dc2626",
  };

  function createIcon(name, className) {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("class", className ? `ui-icon ${className}` : "ui-icon");

    const shapes = ICON_PATHS[name] || ICON_PATHS.low;
    shapes.forEach((spec) => {
      const node = document.createElementNS(SVG_NS, spec.tag);
      Object.entries(spec).forEach(([attr, val]) => {
        if (attr !== "tag") node.setAttribute(attr, val);
      });
      svg.appendChild(node);
    });
    return svg;
  }

  function t(key) {
    return (I18N[currentLang] && I18N[currentLang][key]) || I18N.en[key] || key;
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function showToast(message, variant) {
    const type = variant || "info";
    const iconName =
      type === "success" ? "toastSuccess" : type === "error" ? "toastError" : "toastInfo";

    const toast = el("div", `toast toast-${type}`);
    const iconWrap = el("span", "toast-icon");
    iconWrap.appendChild(createIcon(iconName, "ui-icon-sm"));
    toast.appendChild(iconWrap);
    toast.appendChild(el("span", "", message));
    toastContainer.appendChild(toast);

    window.setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(8px)";
      toast.style.transition = "opacity 0.2s ease, transform 0.2s ease";
      window.setTimeout(() => toast.remove(), 220);
    }, 3200);
  }

  function setDrawerOpen(open) {
    sidebar.classList.toggle("open", open);
    sidebarBackdrop.classList.toggle("hidden", !open);
    if (mobileMenuBtn) {
      mobileMenuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    }
  }

  function showError(message) {
    errorBannerText.textContent = message;
    errorBanner.classList.remove("hidden");
  }

  function clearError() {
    errorBannerText.textContent = "";
    errorBanner.classList.add("hidden");
  }

  function setLoadingState(loading) {
    isScanning = loading;
    document.querySelectorAll("[data-scan-submit]").forEach((btn) => {
      btn.disabled = loading;
      btn.classList.toggle("is-loading", loading);
    });

    if (loading) {
      reportEmpty.classList.add("hidden");
      reportContent.classList.add("hidden");
      batchSummary.classList.add("hidden");
      reportSkeleton.classList.remove("hidden");
    } else {
      reportSkeleton.classList.add("hidden");
    }
  }

  function formatBytes(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function formatTimestamp(isoString) {
    if (!isoString) return "";
    const parsed = new Date(isoString);
    if (Number.isNaN(parsed.getTime())) return isoString;
    return parsed.toISOString().replace("T", " ").slice(0, 19) + " UTC";
  }

  function renderModeHeader() {
    if (currentMode === "history") return;
    const meta = (I18N[currentLang].modeMeta || I18N.en.modeMeta)[currentMode];
    if (!meta) return;
    document.getElementById("active-scanner-title").textContent = meta.title;
    document.getElementById("active-scanner-desc").textContent = meta.desc;

    const iconBox = document.getElementById("active-scanner-icon");
    if (iconBox) {
      iconBox.innerHTML = "";
      iconBox.appendChild(createIcon(currentMode));
    }
  }

  function renderPresetsForMode() {
    const container = document.getElementById("presets-list");
    container.innerHTML = "";
    const presets = window.INITIAL_PRESETS || {};
    const matching = Object.entries(presets).filter(([, p]) => p.mode === currentMode);

    if (matching.length === 0) {
      container.appendChild(el("span", "muted", t("noPresetsForMode")));
      return;
    }

    matching.forEach(([key, preset]) => {
      const label = currentLang === "ar" ? preset.label_ar : preset.label_en;
      const desc = currentLang === "ar" ? preset.description_ar : preset.description_en;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "preset-chip";
      btn.dataset.presetKey = key;
      btn.title = desc;

      const dotClass = key.startsWith("safe") ? "preset-dot preset-dot-safe" : "preset-dot preset-dot-risk";
      btn.appendChild(el("span", dotClass));
      btn.appendChild(document.createTextNode(label));

      btn.addEventListener("click", () => handlePresetClick(key, preset));
      container.appendChild(btn);
    });
  }

  function switchTab(mode) {
    currentMode = mode;
    navBtns.forEach((btn) => {
      const active = btn.dataset.tab === mode;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });

    const isHistory = mode === "history";
    scannerWorkspace.classList.toggle("hidden", isHistory);
    historyWorkspace.classList.toggle("hidden", !isHistory);

    if (!isHistory) {
      forms.forEach((form) => {
        form.classList.toggle("active", form.dataset.mode === mode);
      });
      renderModeHeader();
      renderPresetsForMode();
    }
    setDrawerOpen(false);
    clearError();
  }

  function setLanguage(lang) {
    currentLang = lang === "ar" ? "ar" : "en";
    document.documentElement.lang = currentLang;
    document.documentElement.dir = currentLang === "ar" ? "rtl" : "ltr";
    document.title = t("pageTitle");

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.lang === currentLang);
    });

    document.querySelectorAll("[data-i18n]").forEach((node) => {
      const key = node.dataset.i18n;
      if (I18N[currentLang][key]) {
        node.textContent = I18N[currentLang][key];
      }
    });

    renderModeHeader();
    renderPresetsForMode();

    if (currentBatch) {
      renderBatchResult(currentBatch, true);
    }
    if (currentReport) {
      renderReport(currentReport, Boolean(currentBatch));
    }
    refreshHistory();
  }

  async function postJson(url, payload) {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || t("errGeneric"));
    }
    return data;
  }

  function buildSeverityBadge(severity, labelText) {
    const badge = el("span", `severity-badge sev-bg-${severity}`);
    badge.appendChild(createIcon(severity, "ui-icon-xs"));
    badge.appendChild(el("span", "", labelText));
    return badge;
  }

  function renderMetadata(metadata) {
    const container = document.getElementById("report-metadata");
    container.innerHTML = "";
    Object.entries(metadata || {}).forEach(([key, value]) => {
      const chip = el("div", "meta-chip");
      chip.appendChild(el("strong", "", key.replace(/_/g, " ")));
      const formatted = Array.isArray(value)
        ? value.length
          ? value.join(", ")
          : "none"
        : String(value);
      chip.appendChild(el("span", "", formatted));
      container.appendChild(chip);
    });
  }

  function renderFindings(findings) {
    const container = document.getElementById("findings-list");
    container.innerHTML = "";

    if (!findings || findings.length === 0) {
      const cleanBox = el("div", "remediation-box");
      const iconWrap = el("span", "remediation-icon");
      iconWrap.appendChild(createIcon("safe", "ui-icon-sm"));
      cleanBox.appendChild(iconWrap);
      cleanBox.appendChild(el("span", "", t("cleanFindingMsg")));
      container.appendChild(cleanBox);
      return;
    }

    const isAr = currentLang === "ar";
    findings.forEach((item) => {
      const card = el("article", `finding-card sev-${item.severity}`);
      const sevLabel = isAr ? item.severity_ar : item.severity_en || item.severity;
      const title = isAr ? item.title_ar : item.title_en || item.title_ar;
      const category = isAr ? item.category_ar : item.category_en || item.category;
      const explanation = isAr
        ? item.explanation_ar
        : item.explanation_en || item.explanation_ar;
      const remediation = isAr
        ? item.remediation_ar
        : item.remediation_en || item.remediation_ar;

      const top = el("div", "finding-top");
      top.appendChild(buildSeverityBadge(item.severity, sevLabel));
      top.appendChild(el("strong", "finding-title", title));
      top.appendChild(el("span", "finding-rule", item.rule_id));
      card.appendChild(top);

      const catLine = el("div", "finding-meta");
      catLine.appendChild(el("strong", "", t("catPrefix")));
      catLine.appendChild(document.createTextNode(category));
      card.appendChild(catLine);

      const evLine = el("div", "finding-meta");
      evLine.appendChild(el("strong", "", t("evPrefix")));
      evLine.appendChild(el("span", "evidence-box", item.evidence));
      card.appendChild(evLine);

      const expLine = el("div", "finding-meta");
      expLine.appendChild(el("strong", "", t("expPrefix")));
      expLine.appendChild(document.createTextNode(explanation));
      card.appendChild(expLine);

      const remBox = el("div", "remediation-box");
      const remIcon = el("span", "remediation-icon");
      remIcon.appendChild(createIcon("safe", "ui-icon-sm"));
      remBox.appendChild(remIcon);
      const remContent = el("div", "");
      remContent.appendChild(el("strong", "", t("remPrefix")));
      remContent.appendChild(document.createTextNode(remediation));
      remBox.appendChild(remContent);
      card.appendChild(remBox);

      container.appendChild(card);
    });
  }

  function renderReport(report, keepBatchVisible) {
    currentReport = report;
    if (!keepBatchVisible) {
      currentBatch = null;
      batchSummary.classList.add("hidden");
    }

    reportSkeleton.classList.add("hidden");
    reportEmpty.classList.add("hidden");
    reportContent.classList.remove("hidden");

    const isAr = currentLang === "ar";
    document.getElementById("report-scan-id").textContent =
      `ID: ${report.scan_id} · ${String(report.scan_type || "").toUpperCase()}`;
    document.getElementById("report-timestamp").textContent = formatTimestamp(report.created_at);
    document.getElementById("report-target").textContent = report.target_preview;
    document.getElementById("report-score").textContent = String(report.risk_score);
    document.getElementById("report-findings-count").textContent =
      `${report.findings_count} ${t("findingsWord")}`;
    document.getElementById("report-summary").textContent = isAr
      ? report.summary_ar
      : report.summary_en || report.summary_ar;

    const levelBadge = document.getElementById("report-level-badge");
    levelBadge.className = `severity-badge sev-bg-${report.risk_level}`;
    levelBadge.innerHTML = "";
    levelBadge.appendChild(createIcon(report.risk_level, "ui-icon-xs"));
    levelBadge.appendChild(
      el("span", "", isAr ? report.risk_level_ar : report.risk_level_en || report.risk_level)
    );

    const visualPct = Math.max(4, report.risk_score);
    const sevColor = SEV_COLORS[report.risk_level] || SEV_COLORS.safe;

    const progress = document.getElementById("report-progress-fill");
    progress.style.width = `${visualPct}%`;
    progress.style.background = sevColor;

    const gaugeRing = document.getElementById("score-ring-progress");
    if (gaugeRing) {
      gaugeRing.style.stroke = sevColor;
      gaugeRing.style.strokeDashoffset = String(
        GAUGE_CIRCUMFERENCE * (1 - visualPct / 100)
      );
    }

    renderMetadata(report.metadata);
    renderFindings(report.findings);
  }

  function renderBatchResult(batch, skipReportReset) {
    currentBatch = batch;
    reportSkeleton.classList.add("hidden");
    reportEmpty.classList.add("hidden");
    batchSummary.classList.remove("hidden");
    batchSummary.innerHTML = "";

    batchSummary.appendChild(el("h3", "", t("batchHeading")));

    const kpis = el("div", "batch-kpis");
    const items = [
      [t("batchTotal"), batch.total_scanned],
      [t("batchAvg"), `${batch.average_risk_score}/100`],
      [t("batchCritical"), batch.level_counts.critical || 0],
      [t("batchHigh"), batch.level_counts.high || 0],
      [t("batchMedium"), batch.level_counts.medium || 0],
      [t("batchSafeLow"), (batch.level_counts.safe || 0) + (batch.level_counts.low || 0)],
    ];
    items.forEach(([label, val]) => {
      const card = el("div", "batch-kpi-card");
      card.appendChild(el("span", "batch-kpi-val", val));
      card.appendChild(el("span", "batch-kpi-lbl", label));
      kpis.appendChild(card);
    });
    batchSummary.appendChild(kpis);

    const isAr = currentLang === "ar";
    const tableWrap = el("div", "batch-table-wrap");
    const table = el("table", "batch-table");
    const thead = el("thead");
    const headRow = el("tr");
    [t("colUrl"), t("colScore"), t("colLevel"), t("colFindings")].forEach((col) => {
      headRow.appendChild(el("th", "", col));
    });
    thead.appendChild(headRow);
    table.appendChild(thead);

    const tbody = el("tbody");
    batch.reports.forEach((rep) => {
      const row = el("tr");
      const urlCell = el("td", "history-target", rep.target_preview);
      urlCell.setAttribute("dir", "ltr");
      row.appendChild(urlCell);
      row.appendChild(el("td", "", `${rep.risk_score}/100`));

      const badgeCell = el("td");
      const levelLabel = isAr ? rep.risk_level_ar : rep.risk_level_en || rep.risk_level;
      badgeCell.appendChild(buildSeverityBadge(rep.risk_level, levelLabel));
      row.appendChild(badgeCell);

      row.appendChild(el("td", "", `${rep.findings_count}`));
      row.addEventListener("click", () => renderReport(rep, true));
      tbody.appendChild(row);
    });
    table.appendChild(tbody);
    tableWrap.appendChild(table);
    batchSummary.appendChild(tableWrap);

    if (!skipReportReset && batch.reports.length > 0) {
      renderReport(batch.reports[0], true);
    }
  }

  async function refreshHistory() {
    try {
      const res = await fetch("/api/history");
      const data = await res.json();
      const items = data.items || [];
      historyCountBadge.textContent = String(items.length);
      historyList.innerHTML = "";
      if (items.length === 0) {
        historyList.appendChild(el("p", "muted", t("historyEmpty")));
        return;
      }

      const isAr = currentLang === "ar";
      items.slice(0, 30).forEach((item) => {
        const row = el("div", "history-item");
        const left = el("div", "history-item-main");
        const levelLabel = isAr ? item.risk_level_ar : item.risk_level_en || item.risk_level;
        left.appendChild(
          buildSeverityBadge(item.risk_level, `${levelLabel} (${item.risk_score})`)
        );
        left.appendChild(el("span", "finding-rule", String(item.scan_type || "").toUpperCase()));
        const targetSpan = el("span", "history-target", item.target_preview);
        targetSpan.setAttribute("dir", "ltr");
        left.appendChild(targetSpan);

        const right = el("div", "form-actions");
        const viewBtn = document.createElement("button");
        viewBtn.type = "button";
        viewBtn.className = "btn btn-secondary";
        viewBtn.appendChild(el("span", "", t("viewReport")));
        viewBtn.appendChild(createIcon("arrowUpRight", "ui-icon-xs"));
        viewBtn.addEventListener("click", () => {
          const targetTab = ["url", "payload", "email", "file"].includes(item.scan_type)
            ? item.scan_type
            : "url";
          switchTab(targetTab);
          renderReport(item, false);
        });
        right.appendChild(viewBtn);

        row.appendChild(left);
        row.appendChild(right);
        historyList.appendChild(row);
      });
    } catch (_err) {
      // Non-fatal UI refresh failure
    }
  }

  function clearSelectedFile() {
    selectedFile = null;
    fileInput.value = "";
    selectedFileCard.classList.add("hidden");
    selectedFileFallback.classList.remove("hidden");
    safeImagePreview.classList.add("hidden");
    safeImagePreview.removeAttribute("src");
    if (previewObjectUrl) {
      URL.revokeObjectURL(previewObjectUrl);
      previewObjectUrl = null;
    }
  }

  function setSelectedFile(file) {
    clearSelectedFile();
    if (!file) return;
    selectedFile = file;
    selectedFileName.textContent = file.name;
    selectedFileInfo.textContent = `${file.type || "application/octet-stream"} · ${formatBytes(file.size)}`;
    selectedFileCard.classList.remove("hidden");

    // Safe thumbnail preview ONLY for raster image MIME types (never SVG)
    if (SAFE_RASTER_MIMES.has(file.type)) {
      previewObjectUrl = URL.createObjectURL(file);
      safeImagePreview.src = previewObjectUrl;
      safeImagePreview.classList.remove("hidden");
      selectedFileFallback.classList.add("hidden");
    }
  }

  async function runFileUploadScan() {
    clearError();
    if (!selectedFile) {
      throw new Error(t("errSelectFile"));
    }
    setLoadingState(true);
    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      const response = await fetch("/api/scan/file", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || t("errGeneric"));
      }
      renderReport(data, false);
      showToast(t("toastScanDone"), "success");
      await refreshHistory();
    } finally {
      setLoadingState(false);
    }
  }

  async function handlePresetClick(key, preset) {
    if (isScanning) return;
    clearError();
    try {
      if (preset.mode === "file") {
        clearSelectedFile();
        setLoadingState(true);
        try {
          const response = await fetch(`/api/scan/file-preset/${encodeURIComponent(key)}`, {
            method: "POST",
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.error || t("errGeneric"));
          renderReport(data, false);
          showToast(t("toastScanDone"), "success");
          await refreshHistory();
        } finally {
          setLoadingState(false);
        }
        return;
      }

      const inputMap = {
        url: "input-url",
        payload: "input-payload",
        email: "input-email",
      };
      const inputEl = document.getElementById(inputMap[preset.mode]);
      if (inputEl) inputEl.value = preset.value;
      await runScan(preset.mode, preset.value);
    } catch (err) {
      showError(err.message);
      showToast(err.message, "error");
    }
  }

  async function runScan(mode, value) {
    clearError();
    setLoadingState(true);
    try {
      if (mode === "url") {
        const rep = await postJson("/api/scan/url", { url: value });
        renderReport(rep, false);
        showToast(t("toastScanDone"), "success");
      } else if (mode === "payload") {
        const rep = await postJson("/api/scan/payload", { payload: value });
        renderReport(rep, false);
        showToast(t("toastScanDone"), "success");
      } else if (mode === "email") {
        const rep = await postJson("/api/scan/email", { raw_email: value });
        renderReport(rep, false);
        showToast(t("toastScanDone"), "success");
      } else if (mode === "batch") {
        const batch = await postJson("/api/scan/batch", { urls_text: value });
        renderBatchResult(batch, false);
        showToast(t("toastBatchDone"), "success");
      }
      await refreshHistory();
    } finally {
      setLoadingState(false);
    }
  }

  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener("click", () => setDrawerOpen(true));
  }
  if (mobileCloseBtn) {
    mobileCloseBtn.addEventListener("click", () => setDrawerOpen(false));
  }
  if (sidebarBackdrop) {
    sidebarBackdrop.addEventListener("click", () => setDrawerOpen(false));
  }
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setDrawerOpen(false);
  });

  navBtns.forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => setLanguage(btn.dataset.lang));
  });

  document.querySelectorAll(".clear-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = document.getElementById(btn.dataset.target);
      if (target) target.value = "";
      clearError();
    });
  });

  dropZone.addEventListener("click", () => fileInput.click());
  dropZone.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      fileInput.click();
    }
  });
  dropZone.addEventListener("dragover", (event) => {
    event.preventDefault();
    dropZone.classList.add("dragover");
  });
  dropZone.addEventListener("dragleave", () => {
    dropZone.classList.remove("dragover");
  });
  dropZone.addEventListener("drop", (event) => {
    event.preventDefault();
    dropZone.classList.remove("dragover");
    if (event.dataTransfer && event.dataTransfer.files.length > 0) {
      setSelectedFile(event.dataTransfer.files[0]);
      clearError();
    }
  });
  fileInput.addEventListener("change", () => {
    if (fileInput.files && fileInput.files.length > 0) {
      setSelectedFile(fileInput.files[0]);
      clearError();
    }
  });
  document.getElementById("clear-file-btn").addEventListener("click", () => {
    clearSelectedFile();
    clearError();
  });

  document.getElementById("fill-batch-sample").addEventListener("click", () => {
    document.getElementById("input-batch").value = [
      "https://github.com/advisories",
      "http://login.paypa1-security-check.example/verify?next=https://redirect.example",
      "https://аpple-support.example/signin",
      "https://shop.example/items?id=1' UNION SELECT username,password FROM users--",
      "https://app.example/fetch?url=http://169.254.169.254/latest/meta-data/",
    ].join("\n");
    showToast(t("toastSampleLoaded"), "info");
  });

  document.querySelectorAll(".scan-form textarea").forEach((textarea) => {
    textarea.addEventListener("keydown", (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        event.preventDefault();
        const form = textarea.closest("form");
        if (form) form.requestSubmit();
      }
    });
  });

  forms.forEach((form) => {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (isScanning) return;
      const mode = form.dataset.mode;
      try {
        if (mode === "file") {
          await runFileUploadScan();
          return;
        }
        const inputMap = {
          url: "input-url",
          payload: "input-payload",
          email: "input-email",
          batch: "input-batch",
        };
        const value = document.getElementById(inputMap[mode]).value;
        await runScan(mode, value);
      } catch (err) {
        showError(err.message);
        showToast(err.message, "error");
      }
    });
  });

  if (copyTargetBtn) {
    copyTargetBtn.addEventListener("click", async () => {
      if (!currentReport || !currentReport.target_preview) return;
      try {
        await navigator.clipboard.writeText(currentReport.target_preview);
        copyTargetBtn.innerHTML = "";
        copyTargetBtn.appendChild(createIcon("check", "ui-icon-xs"));
        showToast(t("toastCopied"), "success");
        window.setTimeout(() => {
          copyTargetBtn.innerHTML = "";
          copyTargetBtn.appendChild(createIcon("copy", "ui-icon-xs"));
        }, 1600);
      } catch (_err) {
        // Ignore clipboard errors in restricted contexts
      }
    });
  }

  document.querySelectorAll("[data-export]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!currentReport) return;
      const fmt = btn.dataset.export;
      try {
        const response = await fetch(`/api/export/${fmt}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ report: currentReport, lang: currentLang }),
        });
        if (!response.ok) throw new Error(t("errExport"));
        const blob = await response.blob();
        const ext = fmt === "markdown" ? "md" : fmt;
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = `security-report-${currentReport.scan_id}.${ext}`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(link.href);
        showToast(t("toastExported"), "success");
      } catch (err) {
        showError(err.message);
        showToast(err.message, "error");
      }
    });
  });

  document.getElementById("print-report-btn").addEventListener("click", () => {
    window.print();
  });

  document.getElementById("clear-history-btn").addEventListener("click", async () => {
    await fetch("/api/history", { method: "DELETE" });
    await refreshHistory();
    showToast(t("toastHistoryCleared"), "info");
  });

  setLanguage("en");
  renderModeHeader();
})();
