/* ApplyOS v1 — BroCode Intellect Executive Dashboard Client */
(function () {
  const VIEW_LABELS = {
    pipeline: "Pipeline",
    drive: "Drive Vault",
    composer: "Email & PDF Sender",
    profile: "Profile (Drive)",
    certs: "Certificate Vault",
    storage: "Storage & DB",
    "recruiter-vacancies": "My Vacancies",
    "recruiter-matches": "Candidate Matches",
    "drive-permissions": "Drive & Permissions"
  };

  const DEMO_SEED = {
    googleSub: "demo-preview-user",
    name: "Alex Example",
    email: "alex@example.test",
    googleRefs: {
      applyOsFolderId: "demo-ref-workspace-root",
      profileFileId: "demo-ref-profile",
      certVaultFolderId: "demo-ref-certificates",
      rootJobsFolderId: "demo-ref-job-folders",
      trackerSheetId: "demo-ref-tracker"
    },
    profile: {
      name: "Alex Example",
      email: "alex@example.test",
      phone: "+27 00 000 0000",
      location: "Johannesburg, Gauteng, South Africa",
      targetRoles: ["Full-Stack Developer", "Backend Java Developer", "C# / .NET Developer", "AI / GenAI Engineer"],
      skills: ["Java 25", "Spring Boot 4", "C#", "ASP.NET Core", "React", "Angular", "TypeScript", "PostgreSQL", "SQL Server", "GenAI"],
      bio: "Software & AI Engineer building production backend APIs, full-stack web apps, and grounded AI matching workflows.",
      experience: [
        { company: "Northstar Labs", role: "Junior Software Developer", period: "2026 – Present", summary: "Built Java 25 / Spring Boot 4 backend services and AI candidate-matching pipelines." },
        { company: "Example Systems", role: "Full Stack Developer", period: "2024 – 2025", summary: "Delivered Java/Spring Boot and C#/.NET Core web apps with React frontends and SQL." }
      ]
    },
    certificates: [
      { id: "c1", driveFileId: "demo-ref-cert-java", name: "Alex Example Java Developer Bootcamp.pdf", tags: ["java", "backend", "oop"] },
      { id: "c2", driveFileId: "demo-ref-cert-spring", name: "Alex Example Spring Framework.pdf", tags: ["java", "spring", "api", "backend"] },
      { id: "c3", driveFileId: "demo-ref-cert-dotnet", name: "Alex Example C-Sharp.NET Core.pdf", tags: ["c#", ".net", "dotnet", "backend"] },
      { id: "c4", driveFileId: "demo-ref-cert-react", name: "Alex Example React.pdf", tags: ["react", "frontend", "typescript", "full-stack"] },
      { id: "c5", driveFileId: "demo-ref-cert-sql", name: "Alex Example SQL.pdf", tags: ["sql", "postgresql", "database"] },
      { id: "c6", driveFileId: "demo-ref-cert-genai", name: "Alex Example GenAI.pdf", tags: ["ai", "genai", "llm", "agent", "rag"] }
    ],
    jobs: [
      {
        id: "demo-falcorp",
        company: "Acme Talent",
        role: "Intermediate Full Stack Java Developer",
        location: "Johannesburg (Fixed Term)",
        route: "email",
        target: "hiring@example.test",
        jd: "Java, Spring Boot, React, SQL, REST APIs",
        score: 92,
        status: "draft",
        folderState: "pending",
        driveFolderId: "demo-ref-folder-acme",
        cvDriveFileId: "demo-ref-cv-acme",
        cvFileName: "Alex_Example_CV_Acme_Talent.pdf",
        matchedCertNames: ["Alex Example Java Developer Bootcamp.pdf", "Alex Example Spring Framework.pdf", "Alex Example React.pdf", "Alex Example SQL.pdf"],
        subject: "Application: Intermediate Full Stack Java Developer – Alex Example",
        body: "Dear Acme Talent Hiring Team,\n\nI am writing to apply for the Intermediate Full Stack Java Developer position.\n\nPlease find my tailored CV and 4 matching supporting certificate PDFs attached.\n\nKind regards,\nAlex Example\n+27 00 000 0000\nalex@example.test",
        sheetRow: 42,
        appliedAt: null
      },
      {
        id: "demo-hello",
        company: "Bluebird Digital",
        role: "Junior AI Agent Developer",
        location: "Johannesburg",
        route: "portal",
        target: "Demo Portal Listing #10001",
        jd: "AI agents, LLM, GenAI, APIs, Spring Boot",
        score: 95,
        status: "portal",
        folderState: "pending",
        driveFolderId: "demo-ref-folder-bluebird",
        cvDriveFileId: "demo-ref-cv-bluebird",
        cvFileName: "Alex_Example_CV_Bluebird_Digital.pdf",
        matchedCertNames: ["Alex Example GenAI.pdf", "Alex Example Spring Framework.pdf"],
        subject: "Portal Application: Junior AI Agent Developer",
        body: "Portal-only role. Upload your tailored CV PDF and matched certificates from the Bluebird Digital Drive folder.",
        sheetRow: 43,
        appliedAt: null
      },
      {
        id: "demo-fourier",
        company: "Meridian Tech",
        role: ".Net Software Developer (AI Agents)",
        location: "Johannesburg (Hybrid)",
        route: "portal",
        target: "Demo Portal Listing #10002",
        jd: "C#, .NET, SQL Server, AI agents, GenAI",
        score: 93,
        status: "portal",
        folderState: "pending",
        driveFolderId: "demo-ref-folder-meridian",
        cvDriveFileId: "demo-ref-cv-meridian",
        cvFileName: "Alex_Example_CV_Meridian_Tech.pdf",
        matchedCertNames: ["Alex Example C-Sharp.NET Core.pdf", "Alex Example SQL.pdf", "Alex Example GenAI.pdf"],
        subject: "Portal Application: .Net Software Developer (AI Agents)",
        body: "Portal-only role. Upload your tailored CV PDF and matched certificates from the Meridian Tech Drive folder.",
        sheetRow: 44,
        appliedAt: null
      },
      {
        id: "demo-hire",
        company: "Sample Employer One",
        role: "Intermediate Java Developer",
        location: "Johannesburg (Contract)",
        route: "email",
        target: "careers@example.test",
        jd: "Java, Spring Boot, SQL",
        score: 91,
        status: "applied",
        folderState: "removed",
        driveFolderId: "demo-ref-folder-employer-one",
        cvDriveFileId: "demo-ref-cv-employer-one",
        cvFileName: "Alex_Example_CV_Sample_Employer_One.pdf",
        matchedCertNames: ["Alex Example Java Developer Bootcamp.pdf", "Alex Example Spring Framework.pdf", "Alex Example SQL.pdf"],
        subject: "Application: Intermediate Java Developer – Alex Example",
        body: "Sent with 4 PDFs attached and zero links.",
        sheetRow: 20,
        appliedAt: "2026-12-22"
      },
      {
        id: "demo-goldman",
        company: "Sample Employer Two",
        role: "C# Developer (Ref: CD10)",
        location: "Johannesburg",
        route: "email",
        target: "recruitment@example.test",
        jd: "C#, .NET Core, SQL",
        score: 88,
        status: "applied",
        folderState: "removed",
        driveFolderId: "demo-ref-folder-employer-two",
        cvDriveFileId: "demo-ref-cv-employer-two",
        cvFileName: "Alex_Example_CV_Sample_Employer_Two.pdf",
        matchedCertNames: ["Alex Example C-Sharp.NET Core.pdf", "Alex Example SQL.pdf"],
        subject: "Application: C# Developer (Ref: CD10) – Alex Example",
        body: "Sent with 3 PDFs attached and zero links.",
        sheetRow: 58,
        appliedAt: "2026-12-22"
      }
    ]
  };

  const ICON_DOC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>';
  const ICON_CLIP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>';
  const ICON_GOOGLE = '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81z"/></svg>';

  const state = {
    view: "pipeline",
    oauthConfigured: false,
    authkitConfigured: false,
    googleConnected: false,
    authenticated: false,
    dbMode: "file",
    ecosystemConfigured: false,
    llmTailorConfigured: false,
    demoMode: false,
    loading: true,
    connectionError: null,
    user: null,
    profile: null,
    search: "",
    statusFilter: "all",
    routeFilter: "all",
    sortCol: null,
    sortDir: 0, // 0 default, 1 asc, -1 desc
    density: "comfortable",
    page: 1,
    pageSize: 10,
    selectedIds: new Set(),
    activeComposerId: null,
    drawerJobId: null,
    cmdIndex: 0
  };

  function renderScore(score) {
    const val = Math.max(0, Math.min(100, Number(score || 0)));
    const color = val >= 90 ? "var(--status-success)" : val >= 80 ? "var(--accent)" : "var(--status-info)";
    return `<span class="score-pill" style="color:${color};"><span>${val}%</span><span class="score-track"><span class="score-fill" style="width:${val}%;background:${color};"></span></span></span>`;
  }

  function scoreBadgeClass(score) {
    const val = Number(score || 0);
    return val >= 90 ? "badge-success" : val >= 80 ? "badge-warning" : "badge-info";
  }

  function renderStatusBadge(status) {
    if (status === "applied") return '<span class="badge badge-success">Applied</span>';
    if (status === "draft") return '<span class="badge badge-warning">Draft Ready</span>';
    return '<span class="badge badge-info">Portal Pending</span>';
  }

  const DEMO_RECRUITER_CANDIDATES = [
    {
      candidateId: "cand-demo-1",
      candidateName: "Thabo Mokoena",
      factorScores: [
        { factor: "role", status: "MET", rawScore: 95 },
        { factor: "experience", status: "MET", rawScore: 90 },
        { factor: "skills", status: "MET", rawScore: 94 },
        { factor: "education", status: "MET", rawScore: 88 },
        { factor: "location", status: "MET", rawScore: 100 }
      ]
    },
    {
      candidateId: "cand-demo-2",
      candidateName: "Naledi Dlamini",
      factorScores: [
        { factor: "role", status: "MET", rawScore: 92 },
        { factor: "experience", status: "PARTIAL", rawScore: 76 },
        { factor: "skills", status: "MET", rawScore: 96 },
        { factor: "education", status: "INSUFFICIENT_INFO", rawScore: null },
        { factor: "location", status: "MET", rawScore: 100 }
      ]
    },
    {
      candidateId: "cand-demo-3",
      candidateName: "Liam van der Merwe",
      factorScores: [
        { factor: "role", status: "PARTIAL", rawScore: 80 },
        { factor: "experience", status: "MET", rawScore: 94 },
        { factor: "skills", status: "PARTIAL", rawScore: 78 },
        { factor: "education", status: "MET", rawScore: 92 },
        { factor: "location", status: "PARTIAL", rawScore: 70 }
      ]
    }
  ];

  function computeDemoRecruiterMatches(weights) {
    const w = weights || { role: 5, experience: 4, skills: 5, education: 3, location: 2 };
    const rankings = DEMO_RECRUITER_CANDIDATES.map(c => {
      let num = 0;
      let den = 0;
      c.factorScores.forEach(f => {
        if (f.rawScore === null || f.status === "INSUFFICIENT_INFO") return;
        const wt = Number(w[f.factor] || 1);
        num += f.rawScore * wt;
        den += wt;
      });
      const totalWeightedScore = den > 0 ? Number((num / den).toFixed(1)) : 0;
      return { ...c, totalWeightedScore };
    }).sort((a, b) => b.totalWeightedScore - a.totalWeightedScore);
    return { rankings };
  }

  // --- Utilities ---
  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  const EMAIL_PATTERN = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
  const LINK_PATTERN = /(?:https?:\/\/[^\s<>()]+|www\.[^\s<>()]+|\b(?:[A-Za-z0-9-]+\.)+(?:co\.za|org\.za|gov\.za|net\.za|co\.uk|org\.uk|ac\.uk|gov\.uk|com\.au|co\.nz|com\.br|com|net|org|edu|gov|mil|int|biz|info|name|pro|io|dev|ai|app|me|xyz|tech|online|site|store|cloud|digital|agency|careers|jobs|tv|gg|fm|live|solutions|systems|today|world|work|company|email|finance|group|global|services|support|software|technology|uk|us|ca|au|de|fr|jp|za|in|nz|ie|es|it|nl|se|no|fi|ch|at|be|pl|cz|sk|hu|gr|pt|mx|ar|cl)\b(?:\/[^\s<>()]*)?)/gi;

  function detectLinks(text) {
    const withoutEmails = String(text || "").replace(EMAIL_PATTERN, " ");
    return [...new Set(withoutEmails.match(LINK_PATTERN) || [])];
  }

  function stripLinks(text) {
    const emails = [];
    const withoutEmails = String(text || "").replace(EMAIL_PATTERN, email => {
      const token = "\uE000" + emails.length + "\uE001";
      emails.push(email);
      return token;
    });
    return withoutEmails
      .replace(LINK_PATTERN, "")
      .replace(/\uE000(\d+)\uE001/g, (_match, index) => emails[Number(index)] || "")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  function toast(msg, type = "ok") {
    const stack = document.getElementById("toastStack");
    if (!stack) return;
    const el = document.createElement("div");
    el.className = "toast" + (type === "err" ? " err" : type === "warn" ? " warn" : "");
    const message = document.createElement("span");
    message.textContent = String(msg ?? "");
    const close = document.createElement("button");
    close.type = "button";
    close.className = "btn btn-ghost btn-sm";
    close.style.cssText = "padding:0 6px;height:22px;";
    close.setAttribute("aria-label", "Dismiss notification");
    close.textContent = "✕";
    el.append(message, close);
    const remove = () => el.remove();
    close.addEventListener("click", remove);
    let timer = setTimeout(remove, 4000);
    el.addEventListener("mouseenter", () => clearTimeout(timer));
    el.addEventListener("mouseleave", () => { timer = setTimeout(remove, 2000); });
    stack.appendChild(el);
  }

  function copyText(text, btn) {
    const done = () => {
      if (btn) {
        const old = btn.textContent;
        btn.textContent = "Copied ✓";
        setTimeout(() => { btn.textContent = old; }, 1400);
      }
      toast("Copied value to clipboard.");
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
    } else {
      fallbackCopy(text, done);
    }
  }

  function fallbackCopy(text, cb) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let copied = false;
    try { copied = document.execCommand("copy"); } catch {}
    ta.remove();
    if (copied) cb();
    else toast("Clipboard access was blocked by the browser. Copy the value manually.", "err");
  }

  async function api(url, opts) {
    const { timeoutMs = 30000, ...requestOptions } = opts || {};
    const timeoutSignal = typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function"
      ? AbortSignal.timeout(timeoutMs)
      : undefined;
    const res = await fetch(url, {
      credentials: "same-origin",
      ...requestOptions,
      ...(requestOptions.signal || !timeoutSignal ? {} : { signal: timeoutSignal })
    });
    const contentType = res.headers.get("content-type") || "";
    const responseText = await res.text();
    let data = {};
    if (contentType.includes("application/json")) {
      try { data = responseText ? JSON.parse(responseText) : {}; }
      catch { data = { error: "The server returned an invalid response." }; }
    } else if (responseText) {
      data = { error: responseText.slice(0, 500) };
    }
    if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
    return data;
  }

  function syncUrlState() {
    const params = new URLSearchParams();
    if (state.view !== "pipeline") params.set("view", state.view);
    if (state.statusFilter !== "all") params.set("status", state.statusFilter);
    if (state.routeFilter !== "all") params.set("route", state.routeFilter);
    if (state.search) params.set("q", state.search);
    const qs = params.toString();
    history.replaceState(null, "", qs ? `?${qs}` : location.pathname);
  }

  function readUrlState() {
    const p = new URLSearchParams(location.search);
    if (p.get("view") && VIEW_LABELS[p.get("view")]) state.view = p.get("view");
    const status = p.get("status");
    const route = p.get("route");
    if (["all", "draft", "portal", "applied"].includes(status)) state.statusFilter = status;
    if (["all", "email", "portal"].includes(route)) state.routeFilter = route;
    if (p.get("q")) state.search = p.get("q");
  }

  // --- Boot & Auth ---
  async function boot() {
    const justConnected = new URLSearchParams(location.search).get("connected") === "1";
    readUrlState();
    applySavedUiPrefs();
    renderSkeleton();
    try {
      const st = await api("/api/status");
      state.connectionError = null;
      state.oauthConfigured = Boolean(st.oauthConfigured);
      state.workosConfigured = Boolean(st.workosConfigured || st.authkitConfigured);
      state.authkitConfigured = state.workosConfigured;
      state.workosAuthenticated = Boolean(st.workosAuthenticated);
      state.googleConnected = Boolean(st.googleConnected);
      state.authenticated = Boolean(st.authenticated);
      state.dbMode = st.dbMode || "file";
      state.ecosystemConfigured = Boolean(st.ecosystemConfigured);
      state.llmTailorConfigured = Boolean(st.llmTailorConfigured);
      if (state.authenticated && st.user) {
        state.user = st.user;
        state.accountRole = st.accountRole || st.user.accountRole || null;
        state.demoMode = false;
        if (state.accountRole) {
          state.mode = state.accountRole;
          if (state.accountRole === "recruiter" && !["recruiter-vacancies", "recruiter-matches", "drive-permissions"].includes(state.view)) {
            state.view = "recruiter-vacancies";
          }
        }
        if (justConnected) {
          toast("Connected to Google Workspace!");
          syncUrlState();
        }
      } else if (!state.demoMode) {
        state.user = null;
      }
    } catch (err) {
      state.connectionError = err.message || "Unable to reach the ApplyOS server.";
      state.oauthConfigured = false;
      state.authenticated = false;
      if (!state.demoMode) {
        state.user = null;
        state.profile = null;
      }
    } finally {
      state.loading = false;
      renderAll();
      document.body.classList.remove("auth-pending");
    }
  }

  function enableDemoMode() {
    state.demoMode = true;
    state.user = JSON.parse(JSON.stringify(DEMO_SEED));
    state.profile = JSON.parse(JSON.stringify(DEMO_SEED.profile));
    state.activeComposerId = state.user.jobs[0]?.id || null;
    state.recruiterTenantId = "brocode-intellect";
    state.recruiterVacancies = [
      {
        vacancyId: "demo-vac-1",
        title: "Senior Java & AI Backend Engineer",
        department: "Platform Engineering",
        location: "Johannesburg / Hybrid",
        requiredSkills: ["Java 25", "Spring Boot 4", "PostgreSQL", "GenAI"]
      },
      {
        vacancyId: "demo-vac-2",
        title: "Full-Stack TypeScript & React Developer",
        department: "Product Engineering",
        location: "Remote (South Africa)",
        requiredSkills: ["TypeScript", "React", "Node.js", "REST APIs"]
      }
    ];
    state.selectedVacancyId = "demo-vac-1";
    state.recruiterWeights = { role: 5, experience: 4, skills: 5, education: 3, location: 2 };
    state.recruiterMatchResult = computeDemoRecruiterMatches(state.recruiterWeights);
    toast("Demo Workspace loaded — zero real Google emails will be sent.", "warn");
    renderAll();
  }

  function applySavedUiPrefs() {
    try {
      const collapsed = localStorage.getItem("applyos_sidebar_collapsed") === "1";
      document.getElementById("sidebar").classList.toggle("collapsed", collapsed);
      const savedTheme = localStorage.getItem("applyos_theme");
      const theme = savedTheme === "light" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", theme);
      const density = localStorage.getItem("applyos_density");
      if (density === "compact" || density === "comfortable") state.density = density;
    } catch {}
  }

  function renderSkeleton() {
    document.getElementById("mainContainer").innerHTML = `
      <div class="kpi-grid">${Array(4).fill('<div class="kpi-card"><div class="skeleton" style="width:55%;"></div><div class="skeleton" style="width:40%;height:26px;margin-top:10px;"></div></div>').join("")}</div>
      <div class="card card-body" style="display:flex;flex-direction:column;gap:12px;">
        ${Array(5).fill('<div class="skeleton" style="width:100%;height:20px;"></div>').join("")}
      </div>`;
  }

  // --- Render Shell & Banner ---
  function renderChrome() {
    document.getElementById("breadcrumbCurrent").textContent = VIEW_LABELS[state.view] || "Pipeline";
    document.querySelectorAll(".nav-item").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.view === state.view);
    });

    const jobs = state.user?.jobs || [];
    const pendingDrive = jobs.filter(j => j.folderState !== "removed").length;
    document.getElementById("navCountPipeline").textContent = jobs.length;
    document.getElementById("navCountDrive").textContent = pendingDrive;

    const initials = (state.user?.name || "AP").split(" ").map(p => p[0]).join("").slice(0, 2).toUpperCase();
    document.getElementById("userAvatar").textContent = initials || "AP";
    document.getElementById("footerName").textContent = state.user?.name || "Not Signed In";
    document.getElementById("footerEmail").textContent = state.demoMode
      ? "Preview Mode (Local)"
      : (state.user?.email || "Connect Google OAuth");
    const hideCandidateCtas = (!state.user && !state.demoMode) || state.mode === "recruiter";
    document.getElementById("btnLogout").classList.toggle("hidden", !state.authenticated);
    document.getElementById("btnNewRole").classList.toggle("hidden", hideCandidateCtas);
    document.getElementById("btnDiscover").classList.toggle("hidden", hideCandidateCtas);

    const banner = document.getElementById("modeBanner");
    if (state.authenticated && !state.googleConnected) {
      banner.classList.remove("hidden");
      banner.innerHTML = `
        <span><strong>Signed in via BroCode / WorkOS.</strong> Connect Google Workspace to enable Drive Vault, CV tailoring, and Gmail PDF sending.</span>
        <div style="display:flex;gap:8px;">
          ${state.oauthConfigured ? '<a href="/auth/google" class="btn btn-sm btn-primary">Connect Google Workspace</a>' : ""}
        </div>`;
    } else if (state.authenticated) {
      banner.classList.add("hidden");
    } else if (state.demoMode) {
      banner.classList.remove("hidden");
      banner.innerHTML = `
        <span><strong>Preview Mode active:</strong> Testing the BroCode Executive UI with sample data. ${state.oauthConfigured ? "Sign in to connect your live Google Drive &amp; Gmail." : "Add Google OAuth keys to <code>.env</code> to switch to live Google storage."}</span>
        <div style="display:flex;gap:8px;">
          ${state.oauthConfigured ? '<a href="/auth/google" class="btn btn-sm btn-primary">Connect Google</a>' : ""}
          <button id="btnExitDemo" class="btn btn-sm btn-secondary">Exit Preview</button>
        </div>`;
      document.getElementById("btnExitDemo").addEventListener("click", () => {
        state.demoMode = false;
        state.user = null;
        renderAll();
      });
    } else {
      banner.classList.add("hidden");
    }
  }

  function renderAuthGate() {
    document.body.classList.add("auth-mode");
    const main = document.getElementById("mainContainer");
    const googleHref = state.workosConfigured
      ? "/auth/workos/login?provider=GoogleOAuth"
      : state.oauthConfigured
        ? "/auth/google"
        : "/auth/workos/login?provider=GoogleOAuth";
    const ssoHref = "/auth/workos/login";
    const googleSvg = `<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="var(--auth-google-blue)" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="var(--auth-google-green)" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="var(--auth-google-yellow)" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="var(--auth-google-red)" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>`;

    main.innerHTML = `
      <div class="bci-auth">
        <aside class="bci-auth-hero">
          <div class="bci-auth-hero-top">
            <div class="bci-auth-brand">
              <div class="bci-auth-logo" aria-hidden="true" style="padding:0;overflow:hidden;">
                <img src="/icons/app.svg" alt="" width="38" height="38" style="display:block;border-radius:10px;" />
              </div>
              <span>ApplyOS</span>
            </div>
            <h1>Your Drive-powered career &amp; talent workspace.</h1>
            <ul class="bci-auth-features">
              <li>
                <span class="bci-auth-feat-ico" aria-hidden="true">🗂️</span>
                <div><strong>Google-First Storage</strong><p>Profile, certificates, role folders, and Tracker Sheet live in your own Drive.</p></div>
              </li>
              <li>
                <span class="bci-auth-feat-ico" aria-hidden="true">📄</span>
                <div><strong>Zero-Link PDF Sender</strong><p>Tailored A4 CV and matched certificate PDFs only — URLs blocked automatically.</p></div>
              </li>
              <li>
                <span class="bci-auth-feat-ico" aria-hidden="true">🧠</span>
                <div><strong>HCE Semantic Matching</strong><p>Dual Candidate &amp; Recruiter modes powered by structured OCR and embeddings.</p></div>
              </li>
              <li>
                <span class="bci-auth-feat-ico" aria-hidden="true">🧹</span>
                <div><strong>Auto-Clean Folders</strong><p>Pending role folders are archived and your Tracker updates the moment you apply.</p></div>
              </li>
            </ul>
          </div>
          <div class="bci-auth-hero-foot">
            <button id="btnStartDemo" type="button" class="bci-auth-demo-btn">Explore the demo</button>
            <span class="bci-auth-eco-tag">BroCode Intellect Ecosystem</span>
          </div>
          <div class="bci-auth-orb" aria-hidden="true"></div>
        </aside>

        <main class="bci-auth-panel">
          <div class="bci-auth-card">
            <div class="bci-auth-card-head">
              <span class="bci-auth-badge">ApplyOS</span>
              <h2>Sign in</h2>
            </div>

            ${state.connectionError ? `
              <div role="alert" class="bci-auth-alert bci-auth-alert-err">
                <strong>ApplyOS could not be reached.</strong> ${esc(state.connectionError)}
                <div style="margin-top:8px;"><button id="btnRetryConnection" type="button" class="bci-auth-link">Retry connection</button></div>
              </div>
            ` : ""}

            <form id="magicAuthForm" class="bci-auth-form">
              <div id="magicEmailStep">
                <label class="bci-auth-label">Email
                  <input id="magicEmailInput" class="bci-auth-input" type="email" required placeholder="Your email address" autocomplete="email" autofocus />
                </label>
                <button id="magicStartBtn" type="submit" class="bci-auth-btn bci-auth-btn-primary" style="margin-top:12px;">Continue with one-time code</button>
              </div>
              <div id="magicCodeStep" class="hidden">
                <p class="bci-auth-sub" id="magicCodeHint">Enter the 6-digit code sent to your email.</p>
                <label class="bci-auth-label" style="margin-top:8px;">One-time code
                  <input id="magicCodeInput" class="bci-auth-input bci-auth-otp" type="text" inputmode="numeric" pattern="\\d{6}" maxlength="6" placeholder="000000" autocomplete="one-time-code" />
                </label>
                <button id="magicVerifyBtn" type="submit" class="bci-auth-btn bci-auth-btn-primary" style="margin-top:12px;">Verify &amp; sign in</button>
                <button id="magicBackBtn" type="button" class="bci-auth-link" style="margin-top:8px;align-self:center;">Use a different email</button>
              </div>
            </form>

            <div id="magicAuthStatus" class="bci-auth-alert hidden" role="status"></div>

            <div class="bci-auth-divider" aria-hidden="true"><span>OR</span></div>

            <a href="${googleHref}" class="bci-auth-btn bci-auth-btn-google">${googleSvg}<span>Continue with Google</span></a>

            <div class="bci-auth-footer">
              <span>Don't have an account? <a href="${ssoHref}" class="bci-auth-link">Sign up</a></span>
              <a href="${ssoHref}" class="bci-auth-sso">Continue with BroCode Profile (SSO)</a>
              <div class="bci-auth-legal">
                <a href="/privacy">Privacy Policy</a>
                <span>&bull;</span>
                <a href="/terms">Terms of Service</a>
              </div>
            </div>
          </div>
        </main>
      </div>`;

    document.getElementById("btnStartDemo").addEventListener("click", enableDemoMode);
    const retryButton = document.getElementById("btnRetryConnection");
    if (retryButton) retryButton.addEventListener("click", boot);

    const form = document.getElementById("magicAuthForm");
    const emailStep = document.getElementById("magicEmailStep");
    const codeStep = document.getElementById("magicCodeStep");
    const emailInput = document.getElementById("magicEmailInput");
    const codeInput = document.getElementById("magicCodeInput");
    const codeHint = document.getElementById("magicCodeHint");
    const statusBox = document.getElementById("magicAuthStatus");
    const startBtn = document.getElementById("magicStartBtn");
    const verifyBtn = document.getElementById("magicVerifyBtn");
    const backBtn = document.getElementById("magicBackBtn");

    let activeStep = "email";
    const showStatus = (msg, ok = false) => {
      statusBox.textContent = msg;
      statusBox.className = `bci-auth-alert ${ok ? "bci-auth-alert-ok" : "bci-auth-alert-err"}`;
    };

    backBtn.addEventListener("click", () => {
      activeStep = "email";
      codeStep.classList.add("hidden");
      emailStep.classList.remove("hidden");
      codeInput.value = "";
      codeInput.required = false;
      statusBox.classList.add("hidden");
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      statusBox.classList.add("hidden");
      const email = emailInput.value.trim().toLowerCase();
      if (activeStep === "email") {
        startBtn.disabled = true;
        try {
          const r = await fetch("/auth/workos/magic/start", {
            method: "POST",
            credentials: "same-origin",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ email }),
          });
          const data = await r.json().catch(() => ({}));
          if (!r.ok) {
            showStatus(data.error || "Could not send a one-time code.");
            return;
          }
          activeStep = "verify";
          emailStep.classList.add("hidden");
          codeStep.classList.remove("hidden");
          codeInput.required = true;
          codeHint.textContent = `Enter the 6-digit code sent to ${email}.`;
          showStatus(data.message || "We sent a 6-digit code to your email.", true);
          codeInput.focus();
        } catch {
          showStatus("Network error sending one-time code.");
        } finally {
          startBtn.disabled = false;
        }
      } else {
        const code = codeInput.value.trim();
        verifyBtn.disabled = true;
        try {
          const r = await fetch("/auth/workos/magic/verify", {
            method: "POST",
            credentials: "same-origin",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ email, code }),
          });
          const data = await r.json().catch(() => ({}));
          if (!r.ok) {
            showStatus(data.error || "Invalid or expired one-time code.");
            return;
          }
          location.href = data.redirectUrl || (data.hydrated ? "/?connected=1&workos=1" : "/?workos=1");
        } catch {
          showStatus("Network error verifying code.");
        } finally {
          verifyBtn.disabled = false;
        }
      }
    });
  }

  // --- Pipeline View ---
  function getFilteredJobs() {
    let list = [...(state.user?.jobs || [])];
    const q = state.search.trim().toLowerCase();
    if (q) {
      list = list.filter(j => `${j.company} ${j.role} ${j.location} ${j.target}`.toLowerCase().includes(q));
    }
    if (state.statusFilter !== "all") list = list.filter(j => j.status === state.statusFilter);
    if (state.routeFilter !== "all") list = list.filter(j => j.route === state.routeFilter);

    if (state.sortCol && state.sortDir !== 0) {
      const col = state.sortCol;
      list.sort((a, b) => {
        const av = col === "score" ? Number(a[col] || 0) : String(a[col] || "").toLowerCase();
        const bv = col === "score" ? Number(b[col] || 0) : String(b[col] || "").toLowerCase();
        if (av < bv) return -1 * state.sortDir;
        if (av > bv) return 1 * state.sortDir;
        return 0;
      });
    }
    return list;
  }

  function sortCaret(col) {
    if (state.sortCol !== col || state.sortDir === 0) return '<span class="sort-caret">↕</span>';
    return `<span class="sort-caret">${state.sortDir === 1 ? "↑" : "↓"}</span>`;
  }

  function renderPipeline() {
    const allJobs = state.user?.jobs || [];
    const draftCount = allJobs.filter(j => j.status === "draft").length;
    const portalCount = allJobs.filter(j => j.status === "portal").length;
    const appliedCount = allJobs.filter(j => j.status === "applied").length;
    const appliedNeedsAttention = allJobs.filter(j =>
      j.status === "applied" && (j.folderState !== "removed" || j.sheetSyncState === "pending")
    ).length;
    const activeFolders = allJobs.filter(j => j.folderState !== "removed").length;

    const filtered = getFilteredJobs();
    const totalPages = Math.max(1, Math.ceil(filtered.length / state.pageSize));
    if (state.page > totalPages) state.page = totalPages;
    const start = (state.page - 1) * state.pageSize;
    const pageRows = filtered.slice(start, start + state.pageSize);
    const allPageSelected = pageRows.length > 0 && pageRows.every(j => state.selectedIds.has(j.id));

    const statusBadge = s => s === "applied"
      ? '<span class="badge badge-success">Applied</span>'
      : s === "draft"
      ? '<span class="badge badge-warning">Draft Ready</span>'
      : '<span class="badge badge-info">Portal Pending</span>';

    document.getElementById("mainContainer").innerHTML = `
      <section class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label"><span>Tracked Roles</span></div>
          <div class="kpi-value">${allJobs.length}</div>
          <div class="kpi-meta">${activeFolders} active Drive folder(s)</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label"><span>Email Drafts Ready</span></div>
          <div class="kpi-value" style="color:var(--status-warning);">${draftCount}</div>
          <div class="kpi-meta">Zero-link PDF packs</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label"><span>Portal Queue</span></div>
          <div class="kpi-value" style="color:var(--status-info);">${portalCount}</div>
          <div class="kpi-meta">Tailored folders staged</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label"><span>Applications Recorded</span></div>
          <div class="kpi-value" style="color:var(--status-success);">${appliedCount}</div>
          <div class="kpi-meta">${appliedNeedsAttention} need folder cleanup or tracker sync</div>
        </div>
      </section>

      <section class="card">
        <div class="filter-bar">
          <div class="filter-left">
            <div class="search-wrap">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input id="tableSearch" class="search-input" value="${esc(state.search)}" placeholder="Search company, role, location..." />
            </div>
            <button class="pill ${state.statusFilter === "all" ? "active" : ""}" data-status="all">All</button>
            <button class="pill ${state.statusFilter === "draft" ? "active" : ""}" data-status="draft">Draft Ready</button>
            <button class="pill ${state.statusFilter === "portal" ? "active" : ""}" data-status="portal">Portal</button>
            <button class="pill ${state.statusFilter === "applied" ? "active" : ""}" data-status="applied">Applied</button>
            <select id="routeFilter" class="select" style="width:auto;height:28px;padding:0 8px;font-size:11.5px;">
              <option value="all" ${state.routeFilter === "all" ? "selected" : ""}>All Routes</option>
              <option value="email" ${state.routeFilter === "email" ? "selected" : ""}>Email Only</option>
              <option value="portal" ${state.routeFilter === "portal" ? "selected" : ""}>Portal Only</option>
            </select>
            ${(state.search || state.statusFilter !== "all" || state.routeFilter !== "all") ? '<button id="btnResetFilters" class="pill" style="color:var(--accent);">Reset Filters</button>' : ""}
          </div>
          <button id="btnDensity" class="btn btn-secondary btn-sm">${state.density === "compact" ? "Compact Rows" : "Comfortable Rows"}</button>
        </div>

        <div class="table-wrap ${state.density === "compact" ? "compact" : ""}">
          <table>
            <thead>
              <tr>
                <th style="width:36px;"><input type="checkbox" id="chkAll" ${allPageSelected ? "checked" : ""} aria-label="Select all rows" /></th>
                <th class="sortable" data-sort="company">Company &amp; Role ${sortCaret("company")}</th>
                <th>Location</th>
                <th class="sortable" data-sort="score">Fit ${sortCaret("score")}</th>
                <th>Route</th>
                <th>Drive Folder ID</th>
                <th class="sortable" data-sort="status">Status ${sortCaret("status")}</th>
                <th style="text-align:right;">Action</th>
              </tr>
            </thead>
            <tbody>
              ${pageRows.length ? pageRows.map(j => `
                <tr class="${state.selectedIds.has(j.id) ? "selected" : ""}">
                  <td><input type="checkbox" class="row-chk" data-id="${esc(j.id)}" ${state.selectedIds.has(j.id) ? "checked" : ""} aria-label="Select ${esc(j.company)}" /></td>
                  <td>
                    <div class="cell-primary">${esc(j.company)}</div>
                    <div class="cell-sub">${esc(j.role)}</div>
                  </td>
                  <td>${esc(j.location)}</td>
                  <td>${renderScore(j.score)}</td>
                  <td>${j.route === "email" ? '<span class="badge badge-neutral">Email PDF</span>' : '<span class="badge badge-neutral">Portal</span>'}</td>
                  <td>
                    ${j.folderState === "removed"
                      ? '<span style="color:var(--text-muted);font-size:11.5px;">Trashed</span>'
                      : `<button class="copy-btn" data-copy="${esc(j.driveFolderId)}">${esc((j.driveFolderId || "").slice(0, 10))}… Copy</button>`}
                  </td>
                  <td>
                    ${statusBadge(j.status)}
                    ${j.status === "applied" && (j.folderState !== "removed" || j.sheetSyncState === "pending")
                      ? '<div class="cell-sub">Cleanup or tracker sync pending</div>'
                      : ""}
                  </td>
                  <td style="text-align:right;">
                    <button class="btn btn-sm btn-secondary" data-open-drawer="${esc(j.id)}">Inspect</button>
                  </td>
                </tr>
              `).join("") : `
                <tr>
                  <td colspan="8" style="text-align:center;padding:36px 16px;">
                    <div style="font-weight:600;color:var(--text-primary);margin-bottom:4px;">No matching applications</div>
                    <div class="card-sub" style="margin-bottom:12px;">Try clearing your filters or add a new role to auto-generate its tailored PDF &amp; Drive folder.</div>
                    <button class="btn btn-primary btn-sm" id="btnEmptyAdd">+ Add Role</button>
                  </td>
                </tr>
              `}
            </tbody>
          </table>
        </div>

        <div class="table-footer">
          <span>Showing ${filtered.length ? start + 1 : 0}–${Math.min(start + state.pageSize, filtered.length)} of ${filtered.length}</span>
          <div style="display:flex;align-items:center;gap:8px;">
            <select id="pageSizeSel" class="select" style="width:auto;height:26px;padding:0 6px;font-size:11px;">
              ${[5, 10, 25].map(n => `<option value="${n}" ${state.pageSize === n ? "selected" : ""}>${n} / page</option>`).join("")}
            </select>
            <button id="btnPrevPage" class="btn btn-secondary btn-sm" ${state.page <= 1 ? "disabled" : ""}>Prev</button>
            <span>${state.page} / ${totalPages}</span>
            <button id="btnNextPage" class="btn btn-secondary btn-sm" ${state.page >= totalPages ? "disabled" : ""}>Next</button>
          </div>
        </div>
      </section>`;

    // Bindings
    let searchTimer;
    document.getElementById("tableSearch").addEventListener("input", e => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        state.search = e.target.value;
        state.page = 1;
        syncUrlState();
        renderPipeline();
        const inp = document.getElementById("tableSearch");
        if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
      }, 250);
    });
    document.querySelectorAll("[data-status]").forEach(p => p.addEventListener("click", () => {
      state.statusFilter = p.dataset.status;
      state.page = 1;
      syncUrlState();
      renderPipeline();
    }));
    document.getElementById("routeFilter").addEventListener("change", e => {
      state.routeFilter = e.target.value;
      state.page = 1;
      syncUrlState();
      renderPipeline();
    });
    const resetBtn = document.getElementById("btnResetFilters");
    if (resetBtn) resetBtn.addEventListener("click", () => {
      state.search = ""; state.statusFilter = "all"; state.routeFilter = "all"; state.sortCol = null; state.sortDir = 0; state.page = 1;
      syncUrlState();
      renderPipeline();
    });
    document.getElementById("btnDensity").addEventListener("click", () => {
      state.density = state.density === "compact" ? "comfortable" : "compact";
      try { localStorage.setItem("applyos_density", state.density); } catch {}
      renderPipeline();
    });
    document.querySelectorAll("th.sortable").forEach(th => th.addEventListener("click", () => {
      const col = th.dataset.sort;
      if (state.sortCol !== col) { state.sortCol = col; state.sortDir = 1; }
      else if (state.sortDir === 1) state.sortDir = -1;
      else { state.sortCol = null; state.sortDir = 0; }
      renderPipeline();
    }));
    document.getElementById("chkAll").addEventListener("change", e => {
      pageRows.forEach(j => e.target.checked ? state.selectedIds.add(j.id) : state.selectedIds.delete(j.id));
      renderPipeline();
      updateBulkBar();
    });
    document.querySelectorAll(".row-chk").forEach(chk => chk.addEventListener("change", e => {
      e.target.checked ? state.selectedIds.add(chk.dataset.id) : state.selectedIds.delete(chk.dataset.id);
      renderPipeline();
      updateBulkBar();
    }));
    document.querySelectorAll("[data-copy]").forEach(btn => btn.addEventListener("click", () => copyText(btn.dataset.copy, btn)));
    document.querySelectorAll("[data-open-drawer]").forEach(btn => btn.addEventListener("click", () => openDrawer(btn.dataset.openDrawer)));
    const emptyAdd = document.getElementById("btnEmptyAdd");
    if (emptyAdd) emptyAdd.addEventListener("click", openAddRoleModal);
    document.getElementById("pageSizeSel").addEventListener("change", e => { state.pageSize = Number(e.target.value); state.page = 1; renderPipeline(); });
    document.getElementById("btnPrevPage").addEventListener("click", () => { state.page--; renderPipeline(); });
    document.getElementById("btnNextPage").addEventListener("click", () => { state.page++; renderPipeline(); });
    updateBulkBar();
  }

  function updateBulkBar() {
    const bar = document.getElementById("bulkBar");
    const n = state.selectedIds.size;
    bar.classList.toggle("hidden", n === 0);
    document.getElementById("bulkCount").textContent = `${n} selected`;
  }

  // --- Drive Vault View ---
  function renderDrive() {
    const folders = (state.user?.jobs || []).filter(j => j.folderState !== "removed");
    document.getElementById("mainContainer").innerHTML = `
      <div class="card card-header" style="margin-bottom:14px;">
        <div>
          <h2 class="card-title">Google Drive &rsaquo; Job Applications/</h2>
          <p class="card-sub">Pending folders stay here until application cleanup is complete. Each folder holds a tailored PDF CV and tag-matched certificates retrieved by Drive ID.</p>
        </div>
        <span class="badge badge-info">${folders.length} Active Folder(s)</span>
      </div>
      ${folders.length ? `
        <div class="grid-3">
          ${folders.map(j => `
            <div class="folder-card">
              <div>
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
                  <div style="min-width:0;">
                    <div class="cell-primary" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(j.company)}</div>
                    <div class="cell-sub">${esc(j.role)}</div>
                  </div>
                  ${j.status === "applied"
                    ? '<span class="badge badge-warning">Applied · Cleanup pending</span>'
                    : renderStatusBadge(j.status)}
                </div>
                <div style="margin-top:8px;">
                  <button class="copy-btn" data-copy="${esc(j.driveFolderId)}">${esc(j.driveFolderId)} Copy</button>
                </div>
                <div class="folder-files" style="margin-top:10px;">
                  <div class="file-row" style="color:var(--status-success);font-weight:600;">${ICON_DOC}<span>${esc(j.cvFileName)}</span></div>
                  ${(j.matchedCertNames || []).map(c => `<div class="file-row" style="color:var(--text-secondary);">${ICON_CLIP}<span>${esc(c)}</span></div>`).join("")}
                </div>
              </div>
              <div style="display:flex;gap:8px;justify-content:flex-end;">
                <button class="btn btn-sm btn-danger" data-trash-folder="${esc(j.id)}">Trash Folder</button>
                <button class="btn btn-sm btn-secondary" data-open-drawer="${esc(j.id)}">Open Pack</button>
              </div>
            </div>
          `).join("")}
        </div>
      ` : `<div class="card card-body" style="text-align:center;padding:36px;"><div class="cell-primary">No pending folders</div><p class="card-sub">All applied folders have been trashed automatically.</p></div>`}`;
    document.querySelectorAll("[data-copy]").forEach(btn => btn.addEventListener("click", () => copyText(btn.dataset.copy, btn)));
    document.querySelectorAll("[data-open-drawer]").forEach(btn => btn.addEventListener("click", () => openDrawer(btn.dataset.openDrawer)));
    document.querySelectorAll("[data-trash-folder]").forEach(btn => btn.addEventListener("click", () => handleTrashFolder(btn.dataset.trashFolder, btn)));
  }

  async function handleTrashFolder(jobId, btn) {
    const job = (state.user?.jobs || []).find(j => j.id === jobId);
    if (!job) return false;
    if (!window.confirm(state.demoMode
      ? "Remove this sample folder from the preview?"
      : "Move this application folder to Google Drive Trash?")) return false;
    if (state.demoMode) {
      job.folderState = "removed";
      toast("[Preview] Sample folder marked as trashed. Google Drive was not changed.", "warn");
      renderAll();
      return true;
    }
    if (btn) { btn.disabled = true; btn.textContent = "Moving..."; }
    try {
      const result = await api(`/api/jobs/${encodeURIComponent(job.id)}/folder`, { method: "DELETE" });
      if (Array.isArray(result.warnings)) result.warnings.forEach(message => toast(message, "warn"));
      if (result.job?.folderState === "removed") {
        toast("Application folder moved to Google Drive Trash.");
        await boot();
        return true;
      }
      toast("Google Drive did not confirm that the folder was trashed.", "warn");
      if (btn) { btn.disabled = false; btn.textContent = "Move Folder to Trash"; }
      return false;
    } catch (err) {
      toast(err.message, "err");
      if (btn) { btn.disabled = false; btn.textContent = "Move Folder to Trash"; }
      return false;
    }
  }

  // --- Email & PDF Sender View ---
  function renderComposer() {
    const jobs = state.user?.jobs || [];
    if (!jobs.length) {
      document.getElementById("mainContainer").innerHTML = `<div class="card card-body" style="text-align:center;padding:36px;"><div class="cell-primary">No roles queued yet</div><p class="card-sub">Add a role to stage a zero-link PDF email draft.</p></div>`;
      return;
    }
    if (!jobs.find(j => j.id === state.activeComposerId)) state.activeComposerId = jobs[0].id;
    const job = jobs.find(j => j.id === state.activeComposerId);
    const links = detectLinks(job.body);
    const clean = links.length === 0;

    document.getElementById("mainContainer").innerHTML = `
      <div class="split-grid">
        <div class="card card-body">
          <div class="card-title" style="margin-bottom:10px;">Select Role</div>
          ${jobs.map(j => `
            <button class="queue-item ${j.id === job.id ? "active" : ""}" data-pick="${esc(j.id)}">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong style="font-size:12.5px;">${esc(j.company)}</strong>
                ${renderStatusBadge(j.status)}
              </div>
              <div class="cell-sub" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(j.role)}</div>
            </button>
          `).join("")}
        </div>

        <div class="card card-body">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:14px;padding-bottom:12px;border-bottom:1px solid var(--border-subtle);">
            <div>
              <div style="font-size:15px;font-weight:700;">${esc(job.company)} — ${esc(job.role)}</div>
              <div class="card-sub">${job.route === "email" ? "To: " + esc(job.target) : "Portal Route: " + esc(job.target)}</div>
            </div>
            <span id="cLinkBadge" class="badge ${clean ? "badge-success" : "badge-danger"}">${clean ? "Zero-Link Audit Passed" : links.length + " URL(s) Blocked"}</span>
          </div>

          <div class="field" style="margin-bottom:12px;">
            <label for="cSubject">Subject</label>
            <input id="cSubject" class="input" value="${esc(job.subject || "")}" />
          </div>
          <div class="field" style="margin-bottom:12px;">
            <label for="cBody">Email Body (Plain Text — URLs are blocked automatically)</label>
            <textarea id="cBody" class="textarea mono" rows="8">${esc(job.body || "")}</textarea>
            <div id="cLinkWarn" style="font-size:11.5px;color:var(--status-danger);${clean ? "display:none;" : ""}">Blocked: ${links.map(esc).join(", ")}</div>
          </div>
          <div style="margin-bottom:14px;">
            <div style="font-size:11.5px;color:var(--text-secondary);margin-bottom:6px;">Attached PDFs (${1 + (job.matchedCertNames || []).length})</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;">
              <span class="badge badge-success">${ICON_DOC}<span>${esc(job.cvFileName)}</span></span>
              ${(job.matchedCertNames || []).map(c => `<span class="badge badge-neutral">${ICON_CLIP}<span>${esc(c)}</span></span>`).join("")}
            </div>
          </div>

          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;padding-top:12px;border-top:1px solid var(--border-subtle);">
            <span id="cSaveHint" style="font-size:11.5px;color:var(--text-muted);"></span>
            <div style="display:flex;flex-wrap:wrap;gap:8px;">
              <button id="btnStripUrls" class="btn btn-secondary ${clean ? "hidden" : ""}">Auto-Strip Links</button>
              ${!state.demoMode ? `<a href="/api/jobs/${esc(encodeURIComponent(job.id))}/cv" target="_blank" rel="noopener noreferrer" class="btn btn-secondary">Preview CV PDF</a>` : ""}
              <button id="btnSendJob" class="btn btn-primary" ${job.status === "applied" || job.sendState === "sending" ? "disabled" : ""}>
                ${job.status === "applied" ? "Already Applied" : job.sendState === "sending" ? "Check Gmail Sent" : (job.route === "email" ? "Send PDF Email & Trash Folder" : "Mark Applied & Trash Folder")}
              </button>
            </div>
          </div>
        </div>
      </div>`;

    const syncLinkAudit = () => {
      const found = detectLinks(job.body);
      const isClean = found.length === 0;
      const badge = document.getElementById("cLinkBadge");
      const warn = document.getElementById("cLinkWarn");
      const strip = document.getElementById("btnStripUrls");
      if (badge) {
        badge.className = `badge ${isClean ? "badge-success" : "badge-danger"}`;
        badge.textContent = isClean ? "Zero-Link Audit Passed" : `${found.length} URL(s) Blocked`;
      }
      if (warn) {
        warn.style.display = isClean ? "none" : "";
        warn.textContent = isClean ? "" : `Blocked: ${found.join(", ")}`;
      }
      if (strip) strip.classList.toggle("hidden", isClean);
    };

    const saveDraftHint = async patch => {
      const hint = document.getElementById("cSaveHint");
      const saved = await persistJobPatch(job, patch);
      if (saved && hint) {
        hint.textContent = "Draft synced to Gmail";
        setTimeout(() => { if (hint) hint.textContent = ""; }, 2200);
      }
    };

    document.querySelectorAll("[data-pick]").forEach(b => b.addEventListener("click", () => { state.activeComposerId = b.dataset.pick; renderComposer(); }));
    const subjectEl = document.getElementById("cSubject");
    subjectEl.addEventListener("input", e => { job.subject = e.target.value; });
    subjectEl.addEventListener("blur", () => saveDraftHint({ subject: job.subject }));
    const bodyEl = document.getElementById("cBody");
    bodyEl.addEventListener("input", e => { job.body = e.target.value; syncLinkAudit(); });
    bodyEl.addEventListener("blur", () => saveDraftHint({ body: job.body, subject: job.subject }));
    const stripBtn = document.getElementById("btnStripUrls");
    if (stripBtn) stripBtn.addEventListener("click", async () => {
      job.body = stripLinks(job.body);
      bodyEl.value = job.body;
      syncLinkAudit();
      await saveDraftHint({ body: job.body });
      toast("Stripped all URLs from body.");
    });
    document.getElementById("btnSendJob").addEventListener("click", e => handleSendJob(job, e.currentTarget));
  }

  // --- Profile View (reads/writes profile.json on Drive) ---
  async function renderProfile() {
    if (!state.demoMode && state.authenticated && !state.profile) {
      try {
        const res = await api("/api/profile");
        state.profile = res.profile;
      } catch (err) { toast(err.message, "err"); return; }
    }
    const p = state.profile || state.user?.profile || { name: "", email: "", phone: "", location: "", targetRoles: [], skills: [], bio: "", experience: [] };
    document.getElementById("mainContainer").innerHTML = `
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Master Profile</h2>
            <p class="card-sub">Single source of truth. Every tailored PDF CV and cover email reads from here.</p>
          </div>
          <button class="copy-btn" data-copy="${esc(state.user?.googleRefs?.profileFileId || "")}">${esc(state.user?.googleRefs?.profileFileId || "—")} Copy</button>
        </div>
        <form id="profForm" class="card-body">
          <div class="field full" style="padding:12px;border:1px dashed var(--border-strong);border-radius:var(--radius-sm);margin-bottom:12px;">
            <label for="cvImportFile">Import an existing CV</label>
            <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
              <input id="cvImportFile" type="file" accept=".pdf,.docx,.jpg,.jpeg,.png,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/jpeg,image/png" class="input" style="flex:1;min-width:220px;" />
              <button type="button" id="btnImportCv" class="btn btn-secondary">Extract &amp; Prefill</button>
            </div>
            <p class="card-sub" style="margin-top:6px;">Your original CV is saved in your Google Drive. ApplyOS extracts suggestions; review and edit them before saving your profile.</p>
          </div>
          <div class="form-grid">
            <div class="field"><label for="pfName">Full Name</label><input id="pfName" class="input" required value="${esc(p.name)}" /></div>
            <div class="field"><label for="pfEmail">Email</label><input id="pfEmail" type="email" class="input" required value="${esc(p.email)}" /></div>
            <div class="field"><label for="pfPhone">Phone</label><input id="pfPhone" class="input" value="${esc(p.phone)}" /></div>
            <div class="field"><label for="pfLoc">Location</label><input id="pfLoc" class="input" value="${esc(p.location)}" /></div>
            <div class="field full"><label for="pfTargets">Target Roles (comma-separated)</label><input id="pfTargets" class="input" value="${esc((p.targetRoles || []).join(", "))}" /></div>
            <div class="field full"><label for="pfSkills">Core Skills (comma-separated)</label><input id="pfSkills" class="input" value="${esc((p.skills || []).join(", "))}" /></div>
            <div class="field full"><label for="pfBio">Base Bio</label><textarea id="pfBio" class="textarea" rows="3">${esc(p.bio)}</textarea></div>
            <div class="field full">
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
                <label style="font-size:12px;font-weight:600;color:var(--text-primary);">Work Experience</label>
                <button type="button" id="btnAddExpRow" class="btn btn-sm btn-secondary">+ Add Position</button>
              </div>
              <div id="expRows" style="display:flex;flex-direction:column;gap:10px;">
                ${(p.experience || []).map((exp, idx) => `
                  <div class="folder-card" data-exp-card="${idx}" style="padding:14px;gap:10px;">
                    <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:8px;border-bottom:1px solid var(--border-subtle);">
                      <span style="font-size:12px;font-weight:600;color:var(--text-secondary);">Position #${idx + 1}</span>
                      <button type="button" class="btn btn-sm btn-danger" data-del-exp="${idx}">Remove</button>
                    </div>
                    <div class="form-grid" style="gap:10px;">
                      <div class="field"><label>Company</label><input class="input exp-company" value="${esc(exp.company)}" placeholder="e.g. Northstar Labs" /></div>
                      <div class="field"><label>Role Title</label><input class="input exp-role" value="${esc(exp.role)}" placeholder="e.g. Software Developer" /></div>
                      <div class="field full"><label>Period</label><input class="input exp-period" value="${esc(exp.period)}" placeholder="e.g. 2025 – Present" /></div>
                      <div class="field full"><label>Summary &amp; Key Achievements</label><textarea class="textarea exp-summary" rows="2" placeholder="What you built and delivered...">${esc(exp.summary)}</textarea></div>
                    </div>
                  </div>
                `).join("") || '<div style="font-size:12px;color:var(--text-muted);padding:10px;border:1px dashed var(--border-strong);border-radius:var(--radius-sm);">No experience added yet. Click &ldquo;+ Add Position&rdquo; above.</div>'}
              </div>
            </div>
          </div>
          <div style="display:flex;justify-content:flex-end;margin-top:14px;">
            <button type="submit" class="btn btn-primary">Save Profile</button>
          </div>
        </form>
      </div>`;
    document.querySelectorAll("[data-copy]").forEach(btn => btn.addEventListener("click", () => copyText(btn.dataset.copy, btn)));
    const importCvButton = document.getElementById("btnImportCv");
    if (importCvButton) importCvButton.addEventListener("click", async () => {
      const fileInput = document.getElementById("cvImportFile");
      const file = fileInput && fileInput.files && fileInput.files[0];
      if (!file) { toast("Choose a CV file first.", "err"); return; }
      if (state.demoMode) { toast("CV extraction is available when connected to your account.", "err"); return; }
      const formData = new FormData();
      formData.append("cv", file);
      importCvButton.disabled = true;
      importCvButton.textContent = "Extracting...";
      try {
        const result = await api("/api/profile/import-cv", { method: "POST", body: formData, timeoutMs: 120000 });
        state.profile = { ...p, ...(result.suggestedProfile || {}) };
        renderProfile();
        toast(`Extracted ${(result.fieldsFound || []).length} profile sections. Review the suggestions, then save.`);
      } catch (err) {
        toast(err.message, "err");
        importCvButton.disabled = false;
        importCvButton.textContent = "Extract & Prefill";
      }
    });
    const readExpCards = () => Array.from(document.querySelectorAll("[data-exp-card]")).map(card => ({
      company: card.querySelector(".exp-company").value.trim(),
      role: card.querySelector(".exp-role").value.trim(),
      period: card.querySelector(".exp-period").value.trim(),
      summary: card.querySelector(".exp-summary").value.trim()
    })).filter(x => x.company || x.role || x.summary);

    document.getElementById("btnAddExpRow").addEventListener("click", () => {
      p.experience = [{ company: "", role: "", period: "", summary: "" }, ...readExpCards()];
      state.profile = {
        ...p,
        name: document.getElementById("pfName").value,
        email: document.getElementById("pfEmail").value,
        phone: document.getElementById("pfPhone").value,
        location: document.getElementById("pfLoc").value,
        targetRoles: document.getElementById("pfTargets").value.split(",").map(value => value.trim()).filter(Boolean),
        skills: document.getElementById("pfSkills").value.split(",").map(value => value.trim()).filter(Boolean),
        bio: document.getElementById("pfBio").value
      };
      renderProfile();
    });
    document.querySelectorAll("[data-del-exp]").forEach(btn => btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.delExp);
      const list = readExpCards();
      list.splice(idx, 1);
      p.experience = list;
      state.profile = {
        ...p,
        name: document.getElementById("pfName").value,
        email: document.getElementById("pfEmail").value,
        phone: document.getElementById("pfPhone").value,
        location: document.getElementById("pfLoc").value,
        targetRoles: document.getElementById("pfTargets").value.split(",").map(value => value.trim()).filter(Boolean),
        skills: document.getElementById("pfSkills").value.split(",").map(value => value.trim()).filter(Boolean),
        bio: document.getElementById("pfBio").value
      };
      renderProfile();
    }));
    document.getElementById("profForm").addEventListener("submit", async e => {
      e.preventDefault();
      const experience = readExpCards();
      const updated = {
        name: document.getElementById("pfName").value.trim(),
        email: document.getElementById("pfEmail").value.trim(),
        phone: document.getElementById("pfPhone").value.trim(),
        location: document.getElementById("pfLoc").value.trim(),
        targetRoles: document.getElementById("pfTargets").value.split(",").map(s => s.trim()).filter(Boolean),
        skills: document.getElementById("pfSkills").value.split(",").map(s => s.trim()).filter(Boolean),
        bio: document.getElementById("pfBio").value.trim(),
        experience,
        education: Array.isArray(p.education) ? p.education : []
      };
      if (state.demoMode) {
        state.profile = updated; state.user.name = updated.name;
        toast("Saved profile.json in Preview Mode.");
        renderChrome();
        return;
      }
      const saveBtn = e.target.querySelector("button[type=submit]");
      if (saveBtn) { saveBtn.disabled = true; saveBtn.textContent = "Saving..."; }
      try {
        await api("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(updated) });
        state.profile = updated; state.user.name = updated.name;
        toast("Saved profile.json straight to Google Drive!");
        renderChrome();
      } catch (err) { toast(err.message, "err"); }
      finally { if (saveBtn) { saveBtn.disabled = false; saveBtn.textContent = "Save Profile"; } }
    });
  }

  // --- Certificate Vault View ---
  function renderCerts() {
    const certs = state.user?.certificates || [];
    document.getElementById("mainContainer").innerHTML = `
      <div class="card" style="margin-bottom:14px;">
        <div class="card-header">
          <div>
            <h2 class="card-title">Certificate Vault (<code>ApplyOS/certificates/</code>)</h2>
            <p class="card-sub">PDFs stream straight to Google Drive once. Our DB stores only <code>driveFileId</code> + skill tags.</p>
          </div>
        </div>
        <form id="certUploadForm" class="card-body" style="display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;">
          <div class="field" style="flex:1;min-width:220px;">
            <label for="certFile">${state.demoMode ? "PDF File Name (Preview)" : "PDF File"}</label>
            ${state.demoMode
              ? '<input id="certFile" class="input" required placeholder="e.g. AWS_Cloud_Practitioner.pdf" />'
              : '<input id="certFile" type="file" accept="application/pdf" class="input" required />'}
          </div>
          <div class="field" style="flex:1;min-width:220px;">
            <label for="certTags">Matching Tags (comma-separated)</label>
            <input id="certTags" class="input" required placeholder="e.g. java, spring, cloud, aws" />
          </div>
          <button type="submit" class="btn btn-primary">Register PDF</button>
        </form>
      </div>
      <div class="grid-3">
        ${certs.map(c => `
          <div class="folder-card">
            <div>
              <div class="cell-primary" style="word-break:break-word;">${esc(c.name)}</div>
              <div style="margin-top:6px;"><button class="copy-btn" data-copy="${esc(c.driveFileId)}">${esc(c.driveFileId)} Copy</button></div>
              <div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:10px;">
                ${(c.tags || []).map(t => `<span class="badge badge-info">${esc(t)}</span>`).join("")}
              </div>
            </div>
            <div style="display:flex;justify-content:flex-end;">
              <button class="btn btn-sm btn-danger" data-del-cert="${esc(c.id)}">Remove Pointer</button>
            </div>
          </div>
        `).join("")}
      </div>`;
    document.querySelectorAll("[data-copy]").forEach(btn => btn.addEventListener("click", () => copyText(btn.dataset.copy, btn)));
    document.querySelectorAll("[data-del-cert]").forEach(btn => btn.addEventListener("click", async () => {
      const id = btn.dataset.delCert;
      if (state.demoMode) {
        state.user.certificates = state.user.certificates.filter(c => c.id !== id);
        toast("Removed certificate pointer."); renderCerts(); return;
      }
      try {
        await api(`/api/certificates/${encodeURIComponent(id)}`, { method: "DELETE" });
        toast("Removed certificate pointer."); await boot();
      } catch (err) { toast(err.message, "err"); }
    }));
    document.getElementById("certUploadForm").addEventListener("submit", async e => {
      e.preventDefault();
      const tags = document.getElementById("certTags").value.split(",").map(s => s.trim().toLowerCase()).filter(Boolean);
      if (state.demoMode) {
        const name = document.getElementById("certFile").value.trim();
        state.user.certificates.unshift({ id: "c-" + Date.now(), driveFileId: "demo-cert-" + Math.random().toString(36).slice(2, 9), name: name.endsWith(".pdf") ? name : name + ".pdf", tags });
        toast("Registered certificate pointer in Preview Mode.");
        renderCerts(); return;
      }
      const fd = new FormData();
      fd.append("file", document.getElementById("certFile").files[0]);
      fd.append("tags", tags.join(","));
      const uploadButton = e.target.querySelector("button[type=submit]");
      if (!fd.get("file")) {
        toast("Choose a PDF file before uploading.", "err");
        return;
      }
      if (uploadButton) { uploadButton.disabled = true; uploadButton.textContent = "Uploading..."; }
      try {
        await api("/api/certificates", { method: "POST", body: fd, timeoutMs: 60000 });
        toast("Uploaded PDF to Google Drive Vault!");
        await boot();
      } catch (err) {
        toast(err.message, "err");
      } finally {
        if (uploadButton) { uploadButton.disabled = false; uploadButton.textContent = "Register PDF"; }
      }
    });
  }

  // --- Storage & Sync Overview (Human-Readable UI, Zero Raw JSON) ---
  function renderStorage() {
    const refs = state.user?.googleRefs || {};
    const certs = state.user?.certificates || [];
    const jobs = state.user?.jobs || [];
    const activeFolders = jobs.filter(j => j.folderState !== "removed");

    const resources = [
      { name: "ApplyOS Workspace Folder", where: "Google Drive", id: refs.applyOsFolderId, status: refs.applyOsFolderId ? "Connected" : "Pending", tone: refs.applyOsFolderId ? "badge-success" : "badge-warning" },
      { name: "Candidate Profile Data", where: "Google Drive (Auto-synced)", id: refs.profileFileId, status: refs.profileFileId ? "Synced" : "Pending", tone: refs.profileFileId ? "badge-success" : "badge-warning" },
      { name: "Certificate PDF Vault", where: "Google Drive", id: refs.certVaultFolderId, status: `${certs.length} PDF(s)`, tone: "badge-neutral" },
      { name: "Job Applications Root", where: "Google Drive", id: refs.rootJobsFolderId, status: `${activeFolders.length} Active`, tone: "badge-neutral" },
      { name: "Applications Tracker", where: "Google Sheets", id: refs.trackerSheetId, status: refs.trackerSheetId ? "Live" : "Pending", tone: refs.trackerSheetId ? "badge-success" : "badge-warning" }
    ];

    document.getElementById("mainContainer").innerHTML = `
      <section class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label"><span>PDFs Stored on Our Server</span></div>
          <div class="kpi-value" style="color:var(--status-success);">0 B</div>
          <div class="kpi-meta">Files stay inside your Google Drive</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label"><span>Indexed Certificates</span></div>
          <div class="kpi-value">${certs.length}</div>
          <div class="kpi-meta">Matched automatically by skill tags</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label"><span>Active Role Folders</span></div>
          <div class="kpi-value" style="color:var(--status-info);">${activeFolders.length}</div>
          <div class="kpi-meta">Auto-trashed once applied</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label"><span>Storage &amp; Telemetry</span></div>
          <div class="kpi-value" style="font-size:18px;margin-top:11px;color:var(--accent);">${state.demoMode ? "Preview" : (state.dbMode === "postgres" ? "PostgreSQL" : "Encrypted Local")}</div>
          <div class="kpi-meta">${state.ecosystemConfigured ? "GAIA active" : esc(state.user?.email || "Not connected")}</div>
        </div>
      </section>

      <section class="card" style="margin-bottom:14px;">
        <div class="card-header">
          <div>
            <h2 class="card-title">Connected Google Workspace Resources</h2>
            <p class="card-sub">Every document, profile record, and spreadsheet lives inside your Google account. ApplyOS keeps only lightweight reference IDs to retrieve them on demand.</p>
          </div>
          <span class="badge badge-success" style="flex-shrink:0;">${state.demoMode ? "Preview Connected" : "Google Connected"}</span>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Resource</th>
                <th>Storage Location</th>
                <th>Reference ID</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${resources.map(r => `
                <tr>
                  <td class="cell-primary">${esc(r.name)}</td>
                  <td>${esc(r.where)}</td>
                  <td>${r.id ? `<button class="copy-btn" data-copy="${esc(r.id)}">${esc(r.id)} Copy</button>` : '<span style="color:var(--text-muted);">—</span>'}</td>
                  <td><span class="badge ${r.tone}">${esc(r.status)}</span></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </section>

      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Tracked Application Pointers</h2>
            <p class="card-sub">Lightweight index mapping each job to its Google Drive folder, generated CV, and Sheet row.</p>
          </div>
          <span class="badge badge-neutral">${jobs.length} Record(s)</span>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Company &amp; Role</th>
                <th>Drive Folder</th>
                <th>Attached PDFs</th>
                <th>Sheet Row</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${jobs.length ? jobs.map(j => `
                <tr>
                  <td><div class="cell-primary">${esc(j.company)}</div><div class="cell-sub">${esc(j.role)}</div></td>
                  <td>${j.folderState === "removed" ? '<span class="badge badge-neutral">Trashed</span>' : `<button class="copy-btn" data-copy="${esc(j.driveFolderId)}">${esc((j.driveFolderId || "").slice(0, 12))}… Copy</button>`}</td>
                  <td>${1 + (j.matchedCertNames || []).length} PDF(s)</td>
                  <td>${j.sheetRow ? `Row ${j.sheetRow}` : "—"}</td>
                  <td><span class="badge ${j.status === "applied" ? "badge-success" : j.status === "draft" ? "badge-warning" : "badge-info"}">${esc(j.status === "applied" ? "Applied" : j.status === "draft" ? "Draft Ready" : "Portal Pending")}</span></td>
                </tr>
              `).join("") : '<tr><td colspan="5" style="text-align:center;padding:24px;color:var(--text-muted);">No tracked applications yet.</td></tr>'}
            </tbody>
          </table>
        </div>
      </section>`;
    document.querySelectorAll("[data-copy]").forEach(btn => btn.addEventListener("click", () => copyText(btn.dataset.copy, btn)));
  }

  // --- Drawer ---
  function openDrawer(jobId) {
    const job = (state.user?.jobs || []).find(j => j.id === jobId);
    if (!job) return;
    state.drawerJobId = jobId;
    const links = detectLinks(job.body);
    const clean = links.length === 0;

    document.getElementById("drawerTitle").textContent = job.company;
    document.getElementById("drawerSub").textContent = `${job.role} • ${job.location}`;
    document.getElementById("drawerBody").innerHTML = `
      <div style="display:flex;flex-wrap:wrap;gap:6px;">
        ${renderStatusBadge(job.status)}
        ${job.sendState === "failed" ? '<span class="badge badge-danger">Last email attempt rejected — retry available</span>' : job.sendState === "sending" ? '<span class="badge badge-warning">Email delivery status uncertain — check Gmail Sent</span>' : ""}
        <span class="badge ${scoreBadgeClass(job.score)}">Fit ${job.score}%</span>
        <span class="badge ${clean ? "badge-success" : "badge-danger"}">${clean ? "Zero-Link Clean" : links.length + " URL(s)"}</span>
      </div>
      <div class="field"><label>Drive Folder Pointer</label><div style="display:flex;gap:6px;align-items:center;"><code style="font-size:11px;">${esc(job.driveFolderId)}</code><button class="copy-btn" data-copy="${esc(job.driveFolderId)}">Copy</button></div></div>
      <div class="field"><label>Attached PDF Pack (${1 + (job.matchedCertNames || []).length})</label>
        <div style="display:flex;flex-direction:column;gap:6px;font-size:11.5px;">
          <div class="file-row" style="color:var(--status-success);font-weight:600;">${ICON_DOC}<span>${esc(job.cvFileName)}</span></div>
          ${(job.matchedCertNames || []).map(c => `<div class="file-row" style="color:var(--text-secondary);">${ICON_CLIP}<span>${esc(c)}</span></div>`).join("")}
        </div>
      </div>
      <div class="field"><label>Email Draft Preview</label><textarea id="drBody" class="textarea mono" rows="7">${esc(job.body || "")}</textarea></div>`;
    document.getElementById("drawerFoot").innerHTML = `
      ${!state.demoMode ? `<a href="/api/jobs/${esc(encodeURIComponent(job.id))}/cv" target="_blank" rel="noopener noreferrer" class="btn btn-secondary">Preview PDF</a>` : ""}
      ${job.status !== "applied" ? '<button id="drRetailor" class="btn btn-secondary">Re-Tailor CV</button>' : ""}
      ${!clean ? '<button id="drStrip" class="btn btn-secondary">Strip URLs</button>' : ""}
      ${job.folderState !== "removed" ? '<button id="drTrashFolder" class="btn btn-secondary">Move Folder to Trash</button>' : ""}
      ${job.sheetSyncState === "pending" ? '<button id="drSyncTracker" class="btn btn-secondary">Retry Tracker Sync</button>' : ""}
      <button id="drSend" class="btn btn-primary" ${job.status === "applied" || job.sendState === "sending" ? "disabled" : ""}>${job.status === "applied" ? "Applied" : job.sendState === "sending" ? "Check Gmail Sent" : (job.route === "email" ? (job.sendState === "failed" ? "Retry Send & Trash Folder" : "Send & Trash Folder") : "Mark Applied & Trash")}</button>`;

    document.getElementById("drawerBackdrop").classList.remove("hidden");
    document.getElementById("detailDrawer").classList.remove("hidden");
    const drBody = document.getElementById("drBody");
    drBody.addEventListener("input", e => { job.body = e.target.value; });
    drBody.addEventListener("blur", () => persistJobPatch(job, { body: job.body }));
    document.querySelectorAll("#detailDrawer [data-copy]").forEach(btn => btn.addEventListener("click", () => copyText(btn.dataset.copy, btn)));
    const drRetailor = document.getElementById("drRetailor");
    if (drRetailor) drRetailor.addEventListener("click", () => handleRetailorJob(job, drRetailor));
    const syncTrackerButton = document.getElementById("drSyncTracker");
    if (syncTrackerButton) syncTrackerButton.addEventListener("click", async e => {
      const button = e.currentTarget;
      button.disabled = true;
      button.textContent = "Syncing...";
      try {
        await api(`/api/jobs/${encodeURIComponent(job.id)}/sync`, { method: "POST" });
        toast("Google Sheets tracker synchronized.");
        await boot();
        closeDrawer();
      } catch (err) {
        toast(err.message, "err");
        button.disabled = false;
        button.textContent = "Retry Tracker Sync";
      }
    });
    const trashFolderButton = document.getElementById("drTrashFolder");
    if (trashFolderButton) trashFolderButton.addEventListener("click", async e => {
      const ok = await handleTrashFolder(job.id, e.currentTarget);
      if (ok) closeDrawer();
    });
    const drStrip = document.getElementById("drStrip");
    if (drStrip) drStrip.addEventListener("click", async () => {
      job.body = stripLinks(job.body);
      await persistJobPatch(job, { body: job.body });
      openDrawer(jobId);
      toast("Removed all URLs.");
    });
    document.getElementById("drSend").addEventListener("click", async e => {
      const ok = await handleSendJob(job, e.currentTarget);
      if (ok) closeDrawer();
    });
  }

  async function handleRetailorJob(job, btn) {
    if (state.demoMode) {
      toast(`[Preview] Re-tailored CV for ${job.company} from latest profile.`);
      return;
    }
    if (btn) { btn.disabled = true; btn.textContent = "Re-Tailoring..."; }
    try {
      await api(`/api/jobs/${encodeURIComponent(job.id)}/retailor`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({})
      });
      toast(`Re-tailored CV PDF for ${job.company} on Google Drive!`);
      await boot();
      openDrawer(job.id);
    } catch (err) {
      toast(err.message, "err");
      if (btn) { btn.disabled = false; btn.textContent = "Re-Tailor CV"; }
    }
  }

  function closeDrawer() {
    document.getElementById("drawerBackdrop").classList.add("hidden");
    document.getElementById("detailDrawer").classList.add("hidden");
    state.drawerJobId = null;
  }

  async function persistJobPatch(job, patch) {
    if (state.demoMode || !state.authenticated || job.status === "applied") return false;
    if (job.route === "email" && patch.body !== undefined && detectLinks(patch.body).length) {
      return false; // Avoid saving blocked URLs to Gmail draft; UI highlights them for stripping.
    }
    try {
      await api(`/api/jobs/${encodeURIComponent(job.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch)
      });
      return true;
    } catch (err) {
      toast(err.message, "err");
      return false;
    }
  }

  async function handleSendJob(job, btn) {
    if (job.status === "applied" || job.sendState === "sending") {
      toast("This application is already applied or has a send attempt that needs checking.", "warn");
      return false;
    }
    if (job.route === "email" && detectLinks(job.body).length) {
      toast("Zero-link guardrail blocked send. Strip URLs first.", "err");
      return false;
    }
    if (state.demoMode) {
      job.status = "applied";
      job.folderState = "removed";
      job.appliedAt = new Date().toISOString().slice(0, 10);
      toast(`[Preview] Marked ${job.company} as applied. No email was sent and no Google files were changed.`, "warn");
      renderAll();
      return true;
    }
    if (job.route === "email") {
      const saved = await persistJobPatch(job, { subject: job.subject, body: job.body });
      if (!saved) {
        toast("Your latest email edits could not be saved. Fix the save error before sending.", "err");
        return false;
      }
    }
    const prevText = btn ? btn.textContent : "";
    if (btn) { btn.disabled = true; btn.textContent = job.route === "email" ? "Sending..." : "Updating..."; }
    try {
      const result = await api(`/api/jobs/${encodeURIComponent(job.id)}/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject: job.subject, body: job.body })
      });
      if (Array.isArray(result.warnings)) result.warnings.forEach(message => toast(message, "warn"));
      if (result.job?.status === "applied") toast(`Application to ${job.company} recorded.`);
      else toast("The server did not confirm the application status. Check the pipeline before retrying.", "warn");
      await boot();
      return result.job?.status === "applied";
    } catch (err) {
      toast(err.message, "err");
      if (!state.demoMode) {
        await boot();
      } else if (btn) {
        btn.disabled = false;
        btn.textContent = prevText;
      }
      return false;
    }
  }

  // --- Discover Vacancies Modal ---
  let discoveredList = [];

  function openDiscoverModal() {
    if (!state.user) { enableDemoMode(); }
    document.getElementById("discoverBackdrop").classList.remove("hidden");
    document.getElementById("discoverModal").classList.remove("hidden");
    document.getElementById("dKeywords").focus();
  }
  function closeDiscoverModal() {
    document.getElementById("discoverBackdrop").classList.add("hidden");
    document.getElementById("discoverModal").classList.add("hidden");
  }

  function renderDiscoverResults(jobs, meta = {}) {
    discoveredList = jobs || [];
    const box = document.getElementById("discoverResults");
    if (!discoveredList.length) {
      box.innerHTML = `<div style="text-align:center;padding:24px;color:var(--text-muted);font-size:12.5px;">No new vacancies matched that threshold. Try broader keywords or lowering Min Fit (%).</div>`;
      return;
    }
    const headerNote = meta.totalFetched !== undefined
      ? `<div style="font-size:11.5px;color:var(--text-muted);display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;">
          <span>Showing <strong>${discoveredList.length}</strong> ranked matches (${meta.totalFetched} fetched, ${meta.skippedDuplicates || 0} duplicates skipped)</span>
          ${meta.keywordsUsed ? `<span>Query: <code>${esc(meta.keywordsUsed)}</code></span>` : ""}
        </div>`
      : "";

    box.innerHTML = headerNote + discoveredList.map((j, idx) => `
      <div class="folder-card" style="padding:13px 15px;gap:8px;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;">
          <div style="min-width:0;flex:1;">
            <div class="cell-primary">${esc(j.company)} — ${esc(j.role)}</div>
            <div class="cell-sub">${esc(j.location)} &bull; Source: <span style="text-transform:capitalize;">${esc(j.source)}</span> &bull; Route: <strong>${j.route === "email" ? "Email (auto-draft)" : "Portal"}</strong></div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            ${renderScore(j.score)}
            <span class="badge ${j.route === "email" ? "badge-warning" : "badge-info"}">${j.route === "email" ? "Email PDF" : "Portal"}</span>
          </div>
        </div>
        ${(j.matchedSkills || []).length ? `<div style="display:flex;flex-wrap:wrap;gap:4px;">${j.matchedSkills.slice(0, 8).map(s => `<span class="badge badge-neutral">${esc(s)}</span>`).join("")}</div>` : ""}
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-top:2px;">
          ${j.url ? `<a href="${esc(j.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-ghost">View Listing ↗</a>` : "<span></span>"}
          <button class="btn btn-sm btn-primary" data-import-idx="${idx}">Import &amp; Tailor CV</button>
        </div>
      </div>
    `).join("");

    document.querySelectorAll("[data-import-idx]").forEach(btn => {
      btn.addEventListener("click", () => handleImportDiscovered(Number(btn.dataset.importIdx), btn));
    });
  }

  async function handleImportDiscovered(idx, btn) {
    const item = discoveredList[idx];
    if (!item) return;
    if (state.demoMode) {
      const id = "demo-" + Date.now();
      const matched = (state.user.certificates || []).filter(c => (c.tags || []).some(t => `${item.role} ${item.jd}`.toLowerCase().includes(t)));
      const certs = (matched.length ? matched : (state.user.certificates || []).slice(0, 2)).map(c => c.name);
      state.user.jobs.unshift({
        id,
        company: item.company,
        role: item.role,
        location: item.location,
        route: item.route,
        target: item.target,
        url: item.url,
        jd: item.jd,
        score: item.score,
        status: item.route === "email" ? "draft" : "portal",
        folderState: "pending",
        driveFolderId: "1" + Math.random().toString(36).slice(2, 13),
        cvDriveFileId: "1cv" + Math.random().toString(36).slice(2, 10),
        cvFileName: `${(state.user.name || "User").replace(/\s+/g, "_")}_CV_${item.company.replace(/\s+/g, "_")}.pdf`,
        matchedCertNames: certs,
        subject: `Application: ${item.role} – ${state.user.name}`,
        body: item.route === "email"
          ? `Dear ${item.company} Hiring Team,\n\nI am writing to apply for the ${item.role} position.\n\nPlease find my tailored CV and ${certs.length} matched supporting certificate PDF(s) attached.\n\nKind regards,\n${state.user.name}\n${state.user.email}`
          : `Portal role. Upload your tailored CV PDF and ${certs.length} matched certificates from the ${item.company} Drive folder.`,
        sheetRow: state.user.jobs.length + 10,
        appliedAt: null
      });
      if (btn) { btn.disabled = true; btn.textContent = "Imported ✓"; }
      toast(`[Preview] Imported & tailored ${item.company}!`);
      renderAll();
      return;
    }

    if (btn) { btn.disabled = true; btn.textContent = "Tailoring..."; }
    try {
      await api("/api/discovery/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          company: item.company,
          role: item.role,
          location: item.location,
          route: item.route,
          target: item.target,
          url: item.url || "",
          jd: item.jd || ""
        })
      });
      if (btn) { btn.textContent = "Imported ✓"; }
      toast(`Tailored CV, matched certs & created Drive folder for ${item.company}!`);
      await boot();
    } catch (err) {
      toast(err.message, "err");
      if (btn) { btn.disabled = false; btn.textContent = "Import & Tailor CV"; }
    }
  }

  // --- Add Role Modal ---
  function openAddRoleModal() {
    if (!state.user && !state.demoMode) {
      toast("Connect Google or open Interactive Preview before adding a role.", "warn");
      return;
    }
    document.getElementById("addRoleBackdrop").classList.remove("hidden");
    document.getElementById("addRoleModal").classList.remove("hidden");
    document.getElementById("mCompany").focus();
  }
  function closeAddRoleModal() {
    document.getElementById("addRoleBackdrop").classList.add("hidden");
    document.getElementById("addRoleModal").classList.add("hidden");
  }

  // --- Command Palette (⌘K) ---
  function cmdItems(q) {
    const all = [
      { label: "Go to Pipeline", hint: "View", run: () => switchView("pipeline") },
      { label: "Go to Drive Vault", hint: "View", run: () => switchView("drive") },
      { label: "Go to Email & PDF Sender", hint: "View", run: () => switchView("composer") },
      { label: "Go to Profile (profile.json)", hint: "View", run: () => switchView("profile") },
      { label: "Go to Certificate Vault", hint: "View", run: () => switchView("certs") },
      { label: "Go to Storage & DB Inspector", hint: "View", run: () => switchView("storage") },
      { label: "Discover Live Vacancies", hint: "Action", run: openDiscoverModal },
      { label: "Add New Role & Provision Folder", hint: "Action", run: openAddRoleModal },
      { label: "Toggle Dark / Light Theme", hint: "UI", run: toggleTheme }
    ];
    const t = (q || "").trim().toLowerCase();
    return t ? all.filter(i => i.label.toLowerCase().includes(t)) : all;
  }

  function renderCmdList() {
    const items = cmdItems(document.getElementById("cmdInput").value);
    if (state.cmdIndex >= items.length) state.cmdIndex = 0;
    document.getElementById("cmdList").innerHTML = items.length
      ? items.map((it, idx) => `<button class="cmd-item ${idx === state.cmdIndex ? "selected" : ""}" data-cmd-idx="${idx}"><span>${esc(it.label)}</span><span class="kbd">${esc(it.hint)}</span></button>`).join("")
      : `<div style="padding:14px;text-align:center;color:var(--text-muted);font-size:12px;">No matching commands.</div>`;
    document.querySelectorAll("[data-cmd-idx]").forEach(btn => btn.addEventListener("click", () => {
      const it = items[Number(btn.dataset.cmdIdx)];
      closeCmd(); if (it) it.run();
    }));
  }
  function openCmd() {
    document.getElementById("cmdBackdrop").classList.remove("hidden");
    document.getElementById("cmdModal").classList.remove("hidden");
    const inp = document.getElementById("cmdInput");
    inp.value = ""; state.cmdIndex = 0; renderCmdList(); inp.focus();
  }
  function closeCmd() {
    document.getElementById("cmdBackdrop").classList.add("hidden");
    document.getElementById("cmdModal").classList.add("hidden");
  }

  function toggleTheme() {
    const cur = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", cur);
    try { localStorage.setItem("applyos_theme", cur); } catch {}
  }

  function switchView(v) {
    state.view = v;
    document.getElementById("sidebar").classList.remove("mobile-open");
    document.getElementById("mobileBackdrop").classList.add("hidden");
    syncUrlState();
    renderAll();
  }

  function renderRecruiterVacancies() {
    const main = document.getElementById("mainContainer");
    const vacancies = state.recruiterVacancies || [];
    const selected = state.selectedVacancyId;
    main.innerHTML = `
      <div class="card" style="margin-bottom:16px;">
        <div class="card-header">
          <div>
            <h2 class="card-title" style="font-size:16px;">My Vacancies (Tenant-Scoped)</h2>
            <p class="card-sub">Isolated to <code>recruiter_folder_only</code>. Recruiters see only their own vacancies and matched candidates — no global candidate list.</p>
          </div>
          <span class="badge badge-info" style="flex-shrink:0;">Tenant: ${esc(state.recruiterTenantId || "brocode-intellect")}</span>
        </div>
      </div>

      <div class="card" style="margin-bottom:16px;">
        <div class="card-header">
          <div>
            <h3 class="card-title">Create Vacancy</h3>
            <p class="card-sub">Define a role inside your tenant folder to run consent-gated HCE candidate matching.</p>
          </div>
        </div>
        <form id="recVacancyForm" class="card-body">
          <div class="form-grid">
            <div class="field">
              <label for="rvTitle">Vacancy Title</label>
              <input id="rvTitle" class="input" required placeholder="e.g. Senior Backend Engineer" />
            </div>
            <div class="field">
              <label for="rvDept">Department</label>
              <input id="rvDept" class="input" placeholder="e.g. Engineering" />
            </div>
            <div class="field">
              <label for="rvLoc">Location</label>
              <input id="rvLoc" class="input" placeholder="e.g. Johannesburg / Remote" />
            </div>
            <div class="field">
              <label for="rvSkills">Required Skills (comma-separated)</label>
              <input id="rvSkills" class="input" placeholder="e.g. Java 25, Spring Boot, PostgreSQL" />
            </div>
          </div>
          <div style="display:flex;justify-content:flex-end;margin-top:12px;">
            <button type="submit" class="btn btn-primary">Create Vacancy</button>
          </div>
        </form>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Active Vacancies (${vacancies.length})</h3>
        </div>
        <div class="card-body">
          ${!vacancies.length ? `<p class="card-sub">No vacancies yet in your recruiter folder. Create one above to run consent-gated HCE candidate matching.</p>` : `
            <div style="display:flex;flex-direction:column;gap:10px;">
              ${vacancies.map(v => `
                <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding:12px 14px;border:1px solid var(--border-subtle);border-radius:var(--radius-sm);background:${selected === v.vacancyId ? "var(--bg-selected)" : "var(--bg-surface-elevated)"};">
                  <div>
                    <strong>${esc(v.title)}</strong>
                    <div class="card-sub" style="margin-top:2px;">${esc(v.department || "General")} · ${esc(v.location || "Any")} · ${(v.requiredSkills || []).map(esc).join(", ") || "No skills listed"}</div>
                  </div>
                  <button type="button" class="btn btn-primary btn-sm" data-find-vac="${esc(v.vacancyId)}">Find Candidates</button>
                </div>
              `).join("")}
            </div>
          `}
        </div>
      </div>`;

    const form = document.getElementById("recVacancyForm");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const title = document.getElementById("rvTitle").value.trim();
      const department = document.getElementById("rvDept").value.trim();
      const location = document.getElementById("rvLoc").value.trim();
      const skillsRaw = document.getElementById("rvSkills").value.trim();
      if (state.demoMode) {
        const created = {
          vacancyId: "demo-vac-" + Date.now(),
          title,
          department: department || "General",
          location: location || "Hybrid",
          requiredSkills: skillsRaw ? skillsRaw.split(",").map(s => s.trim()).filter(Boolean) : []
        };
        state.recruiterVacancies = [created, ...(state.recruiterVacancies || [])];
        state.selectedVacancyId = created.vacancyId;
        state.recruiterMatchResult = computeDemoRecruiterMatches(state.recruiterWeights);
        toast("[Preview] Vacancy created in recruiter scope.");
        renderRecruiterVacancies();
        return;
      }
      try {
        const created = await api("/api/ecosystem/recruiter/vacancies", {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-tenant-id": state.recruiterTenantId || "brocode-intellect", "x-candidate-consent": "granted" },
          body: JSON.stringify({
            title,
            department,
            location,
            requiredSkills: skillsRaw,
          }),
        });
        state.recruiterVacancies = [created, ...(state.recruiterVacancies || [])];
        state.selectedVacancyId = created.vacancyId;
        toast("Vacancy created in recruiter scope.");
        renderRecruiterVacancies();
      } catch (err) {
        toast(err.message, "err");
      }
    });

    main.querySelectorAll("[data-find-vac]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.selectedVacancyId = btn.dataset.findVac;
        state.view = "recruiter-matches";
        renderAll();
        runRecruiterMatch(false);
      });
    });
  }

  async function runRecruiterMatch(isPreview) {
    const vacId = state.selectedVacancyId;
    if (!vacId) return;
    const w = state.recruiterWeights || { role: 5, experience: 4, skills: 5, education: 3, location: 2 };
    if (state.demoMode) {
      state.recruiterError = null;
      state.recruiterLoading = false;
      state.recruiterMatchResult = computeDemoRecruiterMatches(w);
      renderRecruiterMatches();
      return;
    }
    state.recruiterLoading = true;
    state.recruiterError = null;
    renderRecruiterMatches();
    try {
      const endpoint = isPreview ? "/api/ecosystem/recruiter/match/preview" : "/api/ecosystem/recruiter/match";
      const res = await api(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-tenant-id": state.recruiterTenantId || "brocode-intellect",
          "x-candidate-consent": "granted",
        },
        body: JSON.stringify({ vacancyId: vacId, ...w }),
      });
      state.recruiterMatchResult = res;
    } catch (err) {
      state.recruiterError = err.message || "HCE matching unavailable.";
    } finally {
      state.recruiterLoading = false;
      renderRecruiterMatches();
    }
  }

  function renderRecruiterMatches() {
    const main = document.getElementById("mainContainer");
    const vacancies = state.recruiterVacancies || [];
    const activeVac = vacancies.find(v => v.vacancyId === state.selectedVacancyId) || null;
    const w = state.recruiterWeights || { role: 5, experience: 4, skills: 5, education: 3, location: 2 };
    const result = state.recruiterMatchResult;
    const ranked = Array.isArray(result?.rankings)
      ? result.rankings
      : Array.isArray(result?.candidates)
        ? result.candidates
        : Array.isArray(result?.matches)
          ? result.matches
          : [];

    const factors = [
      { key: "role", label: "Role Fit" },
      { key: "experience", label: "Experience" },
      { key: "skills", label: "Skills" },
      { key: "education", label: "Education" },
      { key: "location", label: "Location" },
    ];

    main.innerHTML = `
      <div class="card" style="margin-bottom:16px;">
        <div class="card-header">
          <div>
            <h2 class="card-title" style="font-size:16px;">Candidate Matches${activeVac ? ` — ${esc(activeVac.title)}` : ""}</h2>
            <p class="card-sub">Live HCE ranking scoped to this vacancy only. Adjusting weights previews scores without auto-saving.</p>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <select id="rmVacancySelect" class="select" style="width:auto;min-width:220px;">
              ${vacancies.length ? vacancies.map(v => `<option value="${esc(v.vacancyId)}" ${v.vacancyId === state.selectedVacancyId ? "selected" : ""}>${esc(v.title)}</option>`).join("") : `<option value="">Select a vacancy first</option>`}
            </select>
            <button id="btnRunHceMatch" type="button" class="btn btn-primary" ${!activeVac || state.recruiterLoading ? "disabled" : ""}>${state.recruiterLoading ? "Matching..." : "Find Candidates"}</button>
          </div>
        </div>
      </div>

      <div class="card" style="margin-bottom:16px;">
        <div class="card-header">
          <h3 class="card-title">5 Priority Weights (Live Preview — Not Auto-Saved)</h3>
          <button id="btnRecalcPreview" type="button" class="btn btn-secondary btn-sm" ${!activeVac || state.recruiterLoading ? "disabled" : ""}>Recalculate Preview</button>
        </div>
        <div class="card-body">
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:14px;">
            ${factors.map(f => `
              <label style="display:flex;flex-direction:column;gap:6px;font-size:12px;">
                <span style="display:flex;justify-content:space-between;"><strong>${f.label}</strong><span>${w[f.key]}/5</span></span>
                <input type="range" min="1" max="5" step="1" value="${w[f.key]}" data-weight-key="${f.key}" />
              </label>
            `).join("")}
          </div>
        </div>
      </div>

      ${state.recruiterError ? `<div class="card card-body" style="border-color:var(--status-danger-border);color:var(--status-danger);margin-bottom:16px;"><strong>HCE Match Notice:</strong> ${esc(state.recruiterError)}</div>` : ""}

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Ranked Matched Candidates (${ranked.length})</h3>
        </div>
        <div class="card-body">
          ${!ranked.length ? `<p class="card-sub">${activeVac ? "Click <strong>Find Candidates</strong> to query live HCE for this vacancy." : "Create and select a vacancy in <strong>My Vacancies</strong> first."}</p>` : `
            <div style="display:flex;flex-direction:column;gap:12px;">
              ${ranked.map(c => {
                const breakdown = Array.isArray(c.factorScores) ? c.factorScores : Array.isArray(c.factors) ? c.factors : [];
                const fitScore = Number(c.totalWeightedScore ?? c.score ?? 0);
                return `
                  <div style="padding:14px;border:1px solid var(--border-subtle);border-radius:var(--radius-sm);background:var(--bg-surface-elevated);">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
                      <strong>${esc(c.candidateName || c.name || c.candidateId || "Candidate")}</strong>
                      <span class="badge ${scoreBadgeClass(fitScore)}">${fitScore.toFixed(1)}% fit</span>
                    </div>
                    <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;">
                      ${breakdown.map(b => {
                        const status = String(b.status || "UNSPECIFIED").toUpperCase();
                        const isMissing = status === "INSUFFICIENT_INFO" || status === "UNSPECIFIED" || b.vacancySpecified === false;
                        const cls = isMissing ? "badge-info" : status === "MET" ? "badge-success" : "badge-warning";
                        const text = isMissing ? `${b.factor}: Missing Info (no penalty)` : `${b.factor}: ${status}`;
                        return `<span class="badge ${cls}">${esc(text)}</span>`;
                      }).join("")}
                    </div>
                  </div>`;
              }).join("")}
            </div>
          `}
        </div>
      </div>`;

    const sel = document.getElementById("rmVacancySelect");
    if (sel) sel.addEventListener("change", () => { state.selectedVacancyId = sel.value || null; state.recruiterMatchResult = state.demoMode ? computeDemoRecruiterMatches(state.recruiterWeights) : null; renderRecruiterMatches(); });
    const runBtn = document.getElementById("btnRunHceMatch");
    if (runBtn) runBtn.addEventListener("click", () => runRecruiterMatch(false));
    const prevBtn = document.getElementById("btnRecalcPreview");
    if (prevBtn) prevBtn.addEventListener("click", () => runRecruiterMatch(true));
    main.querySelectorAll("[data-weight-key]").forEach(inp => {
      inp.addEventListener("input", () => {
        state.recruiterWeights = { ...(state.recruiterWeights || {}), [inp.dataset.weightKey]: Number(inp.value) };
        const span = inp.parentElement.querySelector("span span");
        if (span) span.textContent = `${inp.value}/5`;
      });
      inp.addEventListener("change", () => { if (state.selectedVacancyId && (state.recruiterMatchResult || state.demoMode)) runRecruiterMatch(true); });
    });
  }

  function renderDrivePermissions() {
    const main = document.getElementById("mainContainer");
    const manifest = state.driveManifest;
    if (!manifest) {
      main.innerHTML = `<div class="card card-body"><p class="card-sub">Loading ecosystem Drive &amp; Permissions manifest...</p></div>`;
      api("/api/ecosystem/drive-manifest").then(m => { state.driveManifest = m; renderDrivePermissions(); }).catch(() => {
        main.innerHTML = `<div class="card card-body"><p class="card-sub">Could not load Drive manifest.</p></div>`;
      });
      return;
    }
    main.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title" style="font-size:16px;">Drive Folders, Permissions &amp; Ecosystem Data Flow</h2>
            <p class="card-sub">Read-only manifest of Google Drive boundaries, allowed operations, and cross-service communication.</p>
          </div>
          <span class="badge badge-info" style="flex-shrink:0;">${esc(manifest.standard || "STD-SEC-001")}</span>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>App</th><th>Drive Scope</th><th>Permissions</th><th>User &amp; Ecosystem Flow</th></tr></thead>
            <tbody>
              ${(manifest.apps || []).map(a => `
                <tr>
                  <td class="cell-primary">${esc(a.app)}</td>
                  <td>${esc(a.driveScope)}</td>
                  <td>${esc(a.permissions)}</td>
                  <td>${esc((a.userCommunication || []).join(" · "))}<div class="cell-sub" style="margin-top:3px;">${esc((a.ecosystemLinks || []).join(" · "))}</div></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  async function renderLogoutPage() {
    document.body.classList.add("auth-mode");
    const main = document.getElementById("mainContainer");
    const wasAuthed = Boolean(state.authenticated || state.user);
    if (wasAuthed) {
      main.innerHTML = `
        <main class="bci-auth-panel" style="min-height:100vh;">
          <div class="bci-auth-card" style="text-align:center;align-items:center;">
            <span class="bci-auth-badge">ApplyOS</span>
            <h2>Signing you out…</h2>
            <p class="bci-auth-sub">Ending your ApplyOS session securely.</p>
          </div>
        </main>`;
      try { await api("/auth/logout", { method: "POST" }); } catch {}
    }
    state.authenticated = false;
    state.user = null;
    state.profile = null;
    state.demoMode = false;
    main.innerHTML = `
      <main class="bci-auth-panel" style="min-height:100vh;">
        <div class="bci-auth-card" style="text-align:center;align-items:center;">
          <span class="bci-auth-badge">ApplyOS</span>
          <h2>You've been signed out</h2>
          <p class="bci-auth-sub">Your ApplyOS session has been closed on this device. Sign back in anytime with Google, a one-time code, or your BroCode Profile.</p>
          <a href="/" id="btnSignInAgain" class="bci-auth-btn bci-auth-btn-primary">Sign in again</a>
          <span class="bci-auth-eco-tag" style="color:var(--text-subtle-dark);margin-top:6px;">BroCode Intellect Ecosystem</span>
        </div>
      </main>`;
  }

  function renderRoleGate() {
    document.body.classList.add("auth-mode");
    const main = document.getElementById("mainContainer");
    main.innerHTML = `
      <main class="bci-auth-panel" style="min-height:100vh;">
        <div class="bci-role-gate">
          <div class="bci-auth-card-head">
            <span class="bci-auth-badge">ApplyOS · First-Time Setup</span>
            <h2 style="margin:6px 0 0;font-size:28px;color:var(--text-crisp);">How will you use ApplyOS?</h2>
            <p class="bci-auth-sub">Choose your account role below. We'll provision only the matching Google Drive workspace folder for you.</p>
          </div>
          <div class="bci-role-grid">
            <button type="button" class="bci-role-card" data-choose-role="candidate">
              <span class="bci-role-ico" aria-hidden="true">🎯</span>
              <strong>I'm a Candidate</strong>
              <p>Manage my job pipeline, tailored CVs, certificate vault, and zero-link PDF applications.</p>
              <small>Google Drive: <code>ApplyOS/</code></small>
            </button>
            <button type="button" class="bci-role-card" data-choose-role="recruiter">
              <span class="bci-role-ico" aria-hidden="true">🧭</span>
              <strong>I'm a Recruiter</strong>
              <p>Create tenant-scoped vacancies, run consent-gated HCE candidate matching, and tune 5 priority weights.</p>
              <small>Google Drive: <code>ApplyOS Recruiter/</code></small>
            </button>
          </div>
          <div id="roleGateStatus" class="bci-auth-alert hidden" role="status"></div>
          <span class="bci-auth-eco-tag" style="color:var(--text-subtle-dark);text-align:center;">BroCode Intellect Ecosystem</span>
        </div>
      </main>`;

    const status = document.getElementById("roleGateStatus");
    const buttons = main.querySelectorAll("[data-choose-role]");
    buttons.forEach(btn => {
      btn.addEventListener("click", async () => {
        const chosen = btn.dataset.chooseRole;
        buttons.forEach(b => { b.disabled = true; });
        status.className = "bci-auth-alert bci-auth-alert-ok";
        status.textContent = `Setting up your ${chosen === "recruiter" ? "ApplyOS Recruiter/" : "ApplyOS/"} Drive workspace…`;
        try {
          const res = await api("/api/account/role", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ role: chosen }),
          });
          state.accountRole = res.accountRole;
          state.mode = res.accountRole;
          if (res.user) state.user = res.user;
          state.view = res.accountRole === "recruiter" ? "recruiter-vacancies" : "pipeline";
          toast(`Workspace ready (${res.accountRole}).`);
          renderAll();
        } catch (err) {
          status.className = "bci-auth-alert bci-auth-alert-err";
          status.textContent = err.message || "Could not save your account role.";
          buttons.forEach(b => { b.disabled = false; });
        }
      });
    });
  }

  function renderAll() {
    renderChrome();
    if (location.pathname === "/logout") {
      void renderLogoutPage();
      return;
    }
    if (!state.user && !state.demoMode) {
      renderAuthGate();
      return;
    }
    if (state.authenticated && state.user && !state.demoMode && !(state.accountRole || state.user.accountRole)) {
      renderRoleGate();
      return;
    }
    document.body.classList.remove("auth-mode");
    const toggle = document.getElementById("modeToggle");
    if (toggle) {
      toggle.classList.toggle("hidden", Boolean(state.authenticated && !state.demoMode && (state.accountRole || state.user?.accountRole)));
    }
    const activeRole = state.demoMode ? state.mode : (state.accountRole || state.user?.accountRole || state.mode || "candidate");
    document.querySelectorAll("[data-mode='candidate']").forEach(el => el.classList.toggle("hidden", activeRole === "recruiter"));
    document.querySelectorAll("[data-mode='recruiter']").forEach(el => el.classList.toggle("hidden", activeRole !== "recruiter"));
    const discBtn = document.getElementById("btnDiscover");
    const newBtn = document.getElementById("btnNewRole");
    if (discBtn) discBtn.classList.toggle("hidden", activeRole === "recruiter");
    if (newBtn) newBtn.classList.toggle("hidden", activeRole === "recruiter");
    if (state.view === "drive-permissions") renderDrivePermissions();
    else if (activeRole === "recruiter") {
      if (state.view === "recruiter-matches") renderRecruiterMatches();
      else renderRecruiterVacancies();
    } else if (state.view === "pipeline") renderPipeline();
    else if (state.view === "drive") renderDrive();
    else if (state.view === "composer") renderComposer();
    else if (state.view === "profile") renderProfile();
    else if (state.view === "certs") renderCerts();
    else if (state.view === "storage") renderStorage();
  }

  // --- Global Event Listeners ---
  document.getElementById("btnLogout").addEventListener("click", () => {
    history.pushState(null, "", "/logout");
    void renderLogoutPage();
  });

  const routeSelect = document.getElementById("mRoute");
  const syncTargetField = () => {
    const isEmail = routeSelect.value === "email";
    const lbl = document.getElementById("mTargetLabel");
    const inp = document.getElementById("mTarget");
    if (lbl) lbl.textContent = isEmail ? "Recruiter Email Address" : "Portal Listing URL or Reference";
    if (inp) {
      inp.type = isEmail ? "email" : "text";
      inp.placeholder = isEmail ? "careers@company.co.za" : "https://portal.example.com/job/123 or Listing #";
    }
  };
  routeSelect.addEventListener("change", syncTargetField);
  syncTargetField();

  document.querySelectorAll(".nav-item").forEach(btn => btn.addEventListener("click", () => switchView(btn.dataset.view)));
  document.getElementById("btnCollapseSidebar").addEventListener("click", () => {
    const sb = document.getElementById("sidebar");
    sb.classList.toggle("collapsed");
    try { localStorage.setItem("applyos_sidebar_collapsed", sb.classList.contains("collapsed") ? "1" : "0"); } catch {}
  });
  document.getElementById("btnMobileMenu").addEventListener("click", () => {
    document.getElementById("sidebar").classList.add("mobile-open");
    document.getElementById("mobileBackdrop").classList.remove("hidden");
  });
  document.getElementById("mobileBackdrop").addEventListener("click", () => {
    document.getElementById("sidebar").classList.remove("mobile-open");
    document.getElementById("mobileBackdrop").classList.add("hidden");
  });
  document.getElementById("btnThemeToggle").addEventListener("click", toggleTheme);
  // Candidate / Recruiter dual-profile toggle
  const btnCand = document.getElementById("btnModeCandidate");
  const btnRec = document.getElementById("btnModeRecruiter");
  if (btnCand && btnRec) {
    const paintMode = (mode) => {
      const isRec = mode === "recruiter";
      state.mode = isRec ? "recruiter" : "candidate";
      btnCand.style.background = isRec ? "transparent" : "var(--accent-soft)";
      btnCand.style.color = isRec ? "var(--text-muted)" : "var(--accent)";
      btnRec.style.background = isRec ? "var(--accent-soft)" : "transparent";
      btnRec.style.color = isRec ? "var(--accent)" : "var(--text-muted)";
      const sub = document.querySelector(".brand-sub");
      if (sub) sub.textContent = isRec ? "Recruiter · HCE" : "Candidate · v1";
      document.querySelectorAll("[data-mode='candidate']").forEach(el => el.classList.toggle("hidden", isRec));
      document.querySelectorAll("[data-mode='recruiter']").forEach(el => el.classList.toggle("hidden", !isRec));
      const discBtn = document.getElementById("btnDiscover");
      const newBtn = document.getElementById("btnNewRole");
      if (discBtn) discBtn.classList.toggle("hidden", isRec);
      if (newBtn) newBtn.classList.toggle("hidden", isRec);
    };
    const setMode = async (mode) => {
      paintMode(mode);
      if (mode === "recruiter" && !["recruiter-vacancies", "recruiter-matches", "drive-permissions"].includes(state.view)) {
        state.view = "recruiter-vacancies";
      } else if (mode === "candidate" && ["recruiter-vacancies", "recruiter-matches"].includes(state.view)) {
        state.view = "pipeline";
      }
      if (!state.demoMode) {
        try {
          await api("/api/ecosystem/mode", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ mode }),
          });
          if (mode === "recruiter") {
            const vacRes = await api("/api/ecosystem/recruiter/vacancies");
            state.recruiterVacancies = vacRes?.vacancies || [];
            state.recruiterTenantId = vacRes?.tenantId || "brocode-intellect";
            if (!state.selectedVacancyId && state.recruiterVacancies.length) state.selectedVacancyId = state.recruiterVacancies[0].vacancyId;
          }
        } catch {}
      }
      renderAll();
    };
    btnCand.addEventListener("click", () => setMode("candidate"));
    btnRec.addEventListener("click", () => setMode("recruiter"));
    api("/api/ecosystem/mode").then((r) => paintMode(r?.mode || "candidate")).catch(() => paintMode("candidate"));
  }
  document.getElementById("btnDiscover").addEventListener("click", openDiscoverModal);
  document.getElementById("btnCloseDiscover").addEventListener("click", closeDiscoverModal);
  document.getElementById("discoverBackdrop").addEventListener("click", closeDiscoverModal);
  document.getElementById("discoverForm").addEventListener("submit", async e => {
    e.preventDefault();
    const keywords = document.getElementById("dKeywords").value.trim();
    const minScore = Number(document.getElementById("dMinScore").value || 55);
    const btn = document.getElementById("btnFetchVacancies");
    const box = document.getElementById("discoverResults");
    btn.disabled = true;
    btn.textContent = "Fetching...";
    box.innerHTML = `<div style="padding:18px;display:flex;flex-direction:column;gap:10px;">${Array(3).fill('<div class="skeleton" style="height:56px;"></div>').join("")}</div>`;

    if (state.demoMode) {
      setTimeout(() => {
        renderDiscoverResults([
          { source: "remotive", company: "CloudScale SA", role: "Full Stack Java & React Developer", location: "Remote (EMEA / ZA)", route: "email", target: "careers@cloudscale.co.za", url: "https://remotive.com", jd: "Java, Spring Boot, React, PostgreSQL", score: 94, matchedSkills: ["Java 25", "Spring Boot 4", "React", "PostgreSQL"] },
          { source: "remoteok", company: "NovaAI Labs", role: "AI / GenAI Backend Engineer", location: "Remote", route: "portal", target: "https://remoteok.com", url: "https://remoteok.com", jd: "GenAI, TypeScript, APIs, SQL", score: 90, matchedSkills: ["GenAI", "TypeScript", "SQL Server"] }
        ], { totalFetched: 18, skippedDuplicates: 2, keywordsUsed: keywords || "Full-Stack Developer" });
        btn.disabled = false;
        btn.textContent = "Pull Vacancies";
      }, 300);
      return;
    }

    try {
      const res = await api("/api/discovery/fetch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keywords, minScore, limit: 20 })
      });
      renderDiscoverResults(res.jobs || [], res);
      if ((res.warnings || []).length) toast(res.warnings[0], "warn");
    } catch (err) {
      box.innerHTML = `<div style="padding:20px;color:var(--status-danger);font-size:12.5px;">${esc(err.message)}</div>`;
      toast(err.message, "err");
    } finally {
      btn.disabled = false;
      btn.textContent = "Pull Vacancies";
    }
  });
  document.getElementById("btnNewRole").addEventListener("click", openAddRoleModal);
  document.getElementById("btnCloseAddRole").addEventListener("click", closeAddRoleModal);
  document.getElementById("btnCancelAddRole").addEventListener("click", closeAddRoleModal);
  document.getElementById("addRoleBackdrop").addEventListener("click", closeAddRoleModal);
  document.getElementById("btnCloseDrawer").addEventListener("click", closeDrawer);
  document.getElementById("drawerBackdrop").addEventListener("click", closeDrawer);
  document.getElementById("btnCmdPalette").addEventListener("click", openCmd);
  document.getElementById("cmdBackdrop").addEventListener("click", closeCmd);
  document.getElementById("cmdInput").addEventListener("input", () => { state.cmdIndex = 0; renderCmdList(); });
  document.getElementById("cmdInput").addEventListener("keydown", e => {
    const items = cmdItems(e.target.value);
    if (e.key === "ArrowDown") { e.preventDefault(); state.cmdIndex = (state.cmdIndex + 1) % Math.max(1, items.length); renderCmdList(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); state.cmdIndex = (state.cmdIndex - 1 + Math.max(1, items.length)) % Math.max(1, items.length); renderCmdList(); }
    else if (e.key === "Enter" && items[state.cmdIndex]) { e.preventDefault(); closeCmd(); items[state.cmdIndex].run(); }
  });

  document.addEventListener("keydown", e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openCmd(); }
    else if (e.key === "Escape") { closeCmd(); closeDrawer(); closeAddRoleModal(); closeDiscoverModal(); }
  });

  document.getElementById("btnBulkClear").addEventListener("click", () => { state.selectedIds.clear(); renderPipeline(); });
  document.getElementById("btnBulkExport").addEventListener("click", () => {
    const rows = (state.user?.jobs || []).filter(j => state.selectedIds.has(j.id));
    const csvCell = value => {
      let text = String(value ?? "");
      if (/^[\s\uFEFF]*[=+\-@]/u.test(text)) text = "'" + text;
      return `"${text.replace(/"/g, '""')}"`;
    };
    const csv = ["Company,Role,Location,Route,Target,Fit,Status,DriveFolderId"]
      .concat(rows.map(j => [j.company, j.role, j.location, j.route, j.target, j.score + "%", j.status, j.driveFolderId].map(csvCell).join(",")))
      .join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a"); a.href = url; a.download = "applyos-selected.csv"; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    toast(`Exported ${rows.length} row(s) to CSV.`);
  });

  document.getElementById("addRoleForm").addEventListener("submit", async e => {
    e.preventDefault();
    const company = document.getElementById("mCompany").value.trim();
    const role = document.getElementById("mRole").value.trim();
    const location = document.getElementById("mLocation").value.trim() || "Hybrid";
    const route = document.getElementById("mRoute").value;
    const target = document.getElementById("mTarget").value.trim();
    const jd = document.getElementById("mJd").value.trim();
    const btn = e.target.querySelector("button[type=submit]");
    if (btn?.disabled) return;
    if (btn) { btn.disabled = true; btn.textContent = "Preparing..."; }

    if (state.demoMode) {
      const hay = `${role} ${jd}`.toLowerCase();
      const matched = (state.user.certificates || []).filter(c => (c.tags || []).some(t => hay.includes(t)));
      const certs = (matched.length ? matched : (state.user.certificates || []).slice(0, 2)).map(c => c.name);
      const id = "demo-" + Date.now();
      state.user.jobs.unshift({
        id, company, role, location, route, target, jd,
        score: Math.min(97, 82 + matched.length * 4),
        status: route === "email" ? "draft" : "portal",
        folderState: "pending",
        driveFolderId: "demo-folder-" + Math.random().toString(36).slice(2, 13),
        cvDriveFileId: "demo-cv-" + Math.random().toString(36).slice(2, 10),
        cvFileName: `${(state.user.name || "User").replace(/\s+/g, "_")}_CV_${company.replace(/\s+/g, "_")}.pdf`,
        matchedCertNames: certs,
        subject: `Application: ${role} – ${state.user.name}`,
        body: route === "email"
          ? `Dear ${company} Hiring Team,\n\nI am writing to apply for the ${role} position.\n\nPlease find my tailored CV and ${certs.length} supporting certificate PDFs attached.\n\nKind regards,\n${state.user.name}\n${state.user.email}`
          : `Portal role. Upload your CV PDF and ${certs.length} matched certificates from the ${company} Drive folder.`,
        sheetRow: state.user.jobs.length + 10,
        appliedAt: null
      });
      state.activeComposerId = id;
      closeAddRoleModal();
      e.target.reset();
      toast(`[Preview] Tailored CV & created folder for ${company}.`);
      renderAll();
      if (btn) { btn.disabled = false; btn.textContent = "Tailor PDF & Create Folder"; }
      return;
    }

    if (btn) btn.textContent = "Provisioning...";
    try {
      await api("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ company, role, location, route, target, jd })
      });
      closeAddRoleModal(); e.target.reset();
      toast(`Tailored PDF & created Drive folder for ${company}!`);
      await boot();
    } catch (err) { toast(err.message, "err"); }
    finally { if (btn) { btn.disabled = false; btn.textContent = "Tailor PDF & Create Folder"; } }
  });

  boot();
})();
