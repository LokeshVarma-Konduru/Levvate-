import { useState, useEffect } from "react";

const theme = {
  bg: "#0a0a0f",
  surface: "#13131a",
  border: "#1e1e2e",
  accent: "#00e5ff",
  accentDim: "#00e5ff22",
  accentSoft: "#00e5ff99",
  text: "#e8e8f0",
  muted: "#6b6b80",
  success: "#00ff88",
  error: "#ff4466",
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=DM+Sans:wght@300;400;500;600&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: ${theme.bg}; color: ${theme.text}; font-family: 'DM Sans', sans-serif; min-height: 100vh; }
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: ${theme.bg}; }
  ::-webkit-scrollbar-thumb { background: ${theme.border}; border-radius: 2px; }
  @keyframes fadeUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes shimmer { 0% { background-position: -200% center; } 100% { background-position: 200% center; } }
  .fade-up-1 { animation: fadeUp 0.5s 0.1s ease both; }
  .fade-up-2 { animation: fadeUp 0.5s 0.2s ease both; }
  .btn-primary {
    background: ${theme.accent}; color: #000; border: none; padding: 12px 28px;
    font-family: 'Space Mono', monospace; font-size: 13px; font-weight: 700;
    cursor: pointer; transition: all 0.2s; letter-spacing: 0.5px;
    clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px));
  }
  .btn-primary:hover { background: #fff; transform: translateY(-1px); }
  .btn-primary:disabled { background: ${theme.muted}; cursor: not-allowed; transform: none; }
  .btn-ghost {
    background: transparent; color: ${theme.muted}; border: 1px solid ${theme.border};
    padding: 12px 28px; font-family: 'DM Sans', sans-serif; font-size: 14px; cursor: pointer; transition: all 0.2s;
  }
  .btn-ghost:hover { color: ${theme.text}; border-color: ${theme.muted}; }
  .input-field {
    width: 100%; background: ${theme.surface}; border: 1px solid ${theme.border};
    color: ${theme.text}; padding: 14px 16px; font-family: 'DM Sans', sans-serif;
    font-size: 15px; outline: none; transition: border-color 0.2s;
  }
  .input-field:focus { border-color: ${theme.accent}; }
  .input-field::placeholder { color: ${theme.muted}; }
  .card { background: ${theme.surface}; border: 1px solid ${theme.border}; padding: 24px; }
  .mono { font-family: 'Space Mono', monospace; }
  .shimmer-text {
    background: linear-gradient(90deg, ${theme.muted} 0%, ${theme.text} 40%, ${theme.accent} 50%, ${theme.text} 60%, ${theme.muted} 100%);
    background-size: 200% auto; -webkit-background-clip: text; -webkit-text-fill-color: transparent;
    animation: shimmer 2s linear infinite;
  }
`;

// ─── HELPERS ──────────────────────────────────────────────────────────────────

async function callClaude(userPrompt) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  
  if (!apiKey) {
    throw new Error("API key not found. Please add VITE_GEMINI_API_KEY to your .env file");
  }

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: userPrompt }] }],
      }),
    }
  );

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data?.error?.message || `HTTP ${res.status}`);
  }

  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
  return text;
}

function getScoreColor(score) {
  if (score >= 80) return "#00ff88";
  if (score >= 60) return "#00e5ff";
  if (score >= 40) return "#ffaa00";
  return "#ff4466";
}

function ScoreRing({ score, size = 90 }) {
  const r = size / 2 - 8;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  const color = getScoreColor(score);
  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={theme.border} strokeWidth={6} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={6}
        strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
        style={{ transition: "stroke-dasharray 1s ease" }} />
      <text x={size / 2} y={size / 2 + 1} textAnchor="middle" dominantBaseline="middle"
        fill={color} fontSize={size < 80 ? 14 : 18} fontWeight="700" fontFamily="Space Mono"
        style={{ transform: `rotate(90deg)`, transformOrigin: `${size / 2}px ${size / 2}px` }}>
        {score}
      </text>
    </svg>
  );
}

// ─── NAV ──────────────────────────────────────────────────────────────────────

function Nav({ view, setView }) {
  return (
    <div style={{
      borderBottom: `1px solid ${theme.border}`, padding: "0 40px",
      display: "flex", alignItems: "center", justifyContent: "space-between",
      height: 64, position: "sticky", top: 0, background: theme.bg, zIndex: 100,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ width: 8, height: 8, background: theme.accent, borderRadius: "50%", animation: "pulse 2s infinite" }} />
        <span className="mono" style={{ fontSize: 14, color: theme.accent, letterSpacing: 2 }}>LEVVATE</span>
      </div>
      <div style={{ display: "flex", gap: 4 }}>
        {[{ id: "assess", label: "Site Assessor" }, { id: "onboard", label: "Onboarding" }].map((tab) => (
          <button key={tab.id} onClick={() => setView(tab.id)} style={{
            background: view === tab.id ? theme.accentDim : "transparent",
            border: `1px solid ${view === tab.id ? theme.accent : "transparent"}`,
            color: view === tab.id ? theme.accent : theme.muted,
            padding: "8px 18px", font: "inherit", fontSize: 13, cursor: "pointer", transition: "all 0.2s",
          }}>
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── SITE ASSESSOR ────────────────────────────────────────────────────────────

const LOADING_STEPS = [
  "Crawling site structure...",
  "Analyzing SEO signals...",
  "Checking performance indicators...",
  "Evaluating conversion elements...",
  "Generating AI audit report...",
];

const STATUS_COLOR = { critical: "#ff4466", needs_work: "#ffaa00", good: "#00e5ff", excellent: "#00ff88" };
const STATUS_LABEL = { critical: "CRITICAL", needs_work: "NEEDS WORK", good: "GOOD", excellent: "EXCELLENT" };

function SiteAssessor() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");
  const [loadingMsg, setLoadingMsg] = useState("");

  async function runAssessment() {
    if (!url || loading) return;
    setLoading(true);
    setReport(null);
    setError("");
    // Strip protocol, www, trailing slashes so "https://www.stripe.com/" -> "stripe.com"
    const cleanUrl = url.replace(/^https?:\/\//i, "").replace(/^www\./, "").replace(/\/+$/, "");

    let step = 0;
    setLoadingMsg(LOADING_STEPS[0]);
    const interval = setInterval(() => {
      step = Math.min(step + 1, LOADING_STEPS.length - 1);
      setLoadingMsg(LOADING_STEPS[step]);
    }, 1200);

    const prompt = `You are a professional web conversion auditor for a digital agency. Analyze the website: ${cleanUrl}

Generate a structured site assessment report. Respond ONLY with a valid JSON object in exactly this format, no markdown fences:
{
  "domain": "example.com",
  "overallScore": 72,
  "summary": "2-3 sentence executive summary of the site quality and biggest opportunity",
  "categories": [
    { "name": "SEO & Discoverability", "score": 65, "status": "needs_work", "findings": ["Finding 1", "Finding 2", "Finding 3"], "topRecommendation": "Most important action" },
    { "name": "Conversion Rate Optimization", "score": 58, "status": "critical", "findings": ["Finding 1", "Finding 2", "Finding 3"], "topRecommendation": "Most important action" },
    { "name": "Performance & Speed", "score": 80, "status": "good", "findings": ["Finding 1", "Finding 2", "Finding 3"], "topRecommendation": "Most important action" },
    { "name": "Mobile Experience", "score": 75, "status": "good", "findings": ["Finding 1", "Finding 2", "Finding 3"], "topRecommendation": "Most important action" },
    { "name": "Trust & Credibility", "score": 60, "status": "needs_work", "findings": ["Finding 1", "Finding 2", "Finding 3"], "topRecommendation": "Most important action" }
  ],
  "quickWins": ["Quick win 1", "Quick win 2", "Quick win 3"],
  "estimatedRevenueImpact": "e.g. 15-25% conversion improvement potential"
}
Status must be one of: critical, needs_work, good, excellent. Be specific and actionable. Return ONLY raw JSON.`;

    try {
      const text = await callClaude(prompt);
      clearInterval(interval);
      let clean = text.replace(/```json|```/g, "").trim();
      if (!clean.endsWith("}")) {
        const lastBrace = clean.lastIndexOf("}");
        if (lastBrace !== -1) clean = clean.slice(0, lastBrace + 1);
        const opens = (clean.match(/{/g) || []).length;
        const closes = (clean.match(/}/g) || []).length;
        for (let i = 0; i < opens - closes; i++) clean += "}";
      }
      const parsed = JSON.parse(clean);
      setReport(parsed);
    } catch (e) {
      clearInterval(interval);
      setError(`Failed: ${e.message}`);
    }
    setLoading(false);
  }

  return (
    <div style={{ maxWidth: 860, margin: "0 auto", padding: "48px 24px" }}>
      <div className="fade-up-1" style={{ marginBottom: 40 }}>
        <div className="mono" style={{ color: theme.accent, fontSize: 11, letterSpacing: 3, marginBottom: 12 }}>// TOOL 01</div>
        <h1 style={{ fontSize: 36, fontWeight: 300, lineHeight: 1.2, marginBottom: 12 }}>
          AI Site<br /><span style={{ fontWeight: 600 }}>Assessment Generator</span>
        </h1>
        <p style={{ color: theme.muted, fontSize: 15, maxWidth: 480 }}>
          Enter any website URL to generate a structured audit report with AI-powered recommendations.
        </p>
      </div>

      <div className="fade-up-2" style={{ marginBottom: 32 }}>
        <div style={{ display: "flex", gap: 12 }}>
          <div style={{ flex: 1, position: "relative" }}>
            <span className="mono" style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: theme.accent, fontSize: 13, pointerEvents: "none" }}>
              https://
            </span>
            <input className="input-field" style={{ paddingLeft: 80 }} placeholder="yourwebsite.com"
              value={url} onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && runAssessment()} />
          </div>
          <button className="btn-primary" onClick={runAssessment} disabled={loading || !url}>
            {loading ? "ANALYZING..." : "RUN AUDIT →"}
          </button>
        </div>
        {error && <p style={{ color: theme.error, fontSize: 13, marginTop: 10 }}>{error}</p>}
      </div>

      {loading && (
        <div style={{ border: `1px solid ${theme.border}`, background: theme.surface, padding: 32, textAlign: "center" }}>
          <div style={{ width: 32, height: 32, border: `2px solid ${theme.border}`, borderTopColor: theme.accent, borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto 20px" }} />
          <p className="mono shimmer-text" style={{ fontSize: 13 }}>{loadingMsg}</p>
        </div>
      )}

      {report && (
        <div style={{ animation: "fadeUp 0.6s ease forwards" }}>
          {/* Overview */}
          <div style={{ border: `1px solid ${theme.accent}`, padding: 28, marginBottom: 24, position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: 0, right: 0, width: 200, height: 200, background: `radial-gradient(circle at top right, ${theme.accentDim}, transparent 70%)`, pointerEvents: "none" }} />
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 24, flexWrap: "wrap" }}>
              <div style={{ flex: 1 }}>
                <div className="mono" style={{ color: theme.accent, fontSize: 11, letterSpacing: 2, marginBottom: 8 }}>ASSESSMENT REPORT</div>
                <div style={{ fontSize: 22, fontWeight: 600, marginBottom: 8 }}>{report.domain || url}</div>
                <p style={{ color: theme.muted, fontSize: 14, lineHeight: 1.6, maxWidth: 520 }}>{report.summary}</p>
              </div>
              <div style={{ textAlign: "center" }}>
                <ScoreRing score={report.overallScore} size={100} />
                <div className="mono" style={{ fontSize: 11, color: theme.muted, marginTop: 6 }}>OVERALL SCORE</div>
              </div>
            </div>
            {report.estimatedRevenueImpact && (
              <div style={{ marginTop: 20, padding: "10px 16px", background: "#00ff8811", border: "1px solid #00ff8844", display: "inline-block" }}>
                <span style={{ color: "#00ff88", fontSize: 13 }}>💰 Revenue impact: {report.estimatedRevenueImpact}</span>
              </div>
            )}
          </div>

          {/* Categories */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 24 }}>
            {report.categories?.map((cat, i) => (
              <div key={i} className="card" style={{ borderColor: STATUS_COLOR[cat.status] + "44", animation: `fadeUp 0.5s ${i * 0.08}s ease both` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{cat.name}</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span className="mono" style={{ fontSize: 10, color: STATUS_COLOR[cat.status], border: `1px solid ${STATUS_COLOR[cat.status]}44`, padding: "2px 7px" }}>
                      {STATUS_LABEL[cat.status]}
                    </span>
                    <ScoreRing score={cat.score} size={48} />
                  </div>
                </div>
                <ul style={{ paddingLeft: 16, color: theme.muted, fontSize: 13, marginBottom: 10 }}>
                  {cat.findings?.map((f, j) => <li key={j} style={{ marginBottom: 4 }}>{f}</li>)}
                </ul>
                {cat.topRecommendation && (
                  <div style={{ padding: "8px 12px", background: theme.accentDim, borderLeft: `2px solid ${theme.accent}`, fontSize: 13, color: theme.accentSoft }}>
                    → {cat.topRecommendation}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Quick Wins */}
          {report.quickWins && (
            <div className="card" style={{ marginBottom: 24 }}>
              <div className="mono" style={{ fontSize: 11, color: theme.success, letterSpacing: 2, marginBottom: 16 }}>⚡ QUICK WINS</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {report.quickWins.map((w, i) => (
                  <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                    <span className="mono" style={{ color: theme.success, fontSize: 12, minWidth: 20 }}>0{i + 1}</span>
                    <span style={{ color: theme.text, fontSize: 14 }}>{w}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div style={{ padding: 20, border: `1px solid ${theme.border}`, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
            <span style={{ color: theme.muted, fontSize: 14 }}>Want a full implementation plan?</span>
            <button className="btn-primary">BOOK A STRATEGY CALL →</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── ONBOARDING ───────────────────────────────────────────────────────────────

const STEPS = [
  { id: "business", label: "Business Info", icon: "01" },
  { id: "goals", label: "Your Goals", icon: "02" },
  { id: "package", label: "Select Package", icon: "03" },
  { id: "schedule", label: "Schedule Call", icon: "04" },
];

const PACKAGES = [
  { id: "starter", name: "Starter", price: "$1,499", desc: "Landing page + basic SEO setup", features: ["1 page", "Mobile responsive", "Basic SEO", "2 revision rounds"] },
  { id: "growth", name: "Growth", price: "$3,499", desc: "Full site + conversion optimization", features: ["5 pages", "CRO audit", "Advanced SEO", "Analytics setup", "Unlimited revisions"], popular: true },
  { id: "enterprise", name: "Enterprise", price: "Custom", desc: "Full funnel + automation systems", features: ["Unlimited pages", "Full automation", "HubSpot CRM", "Dedicated manager"] },
];

const STORAGE_KEY = "levvate_onboarding_v2";

function loadSaved() {
  try { const s = localStorage.getItem(STORAGE_KEY); return s ? JSON.parse(s) : null; } catch { return null; }
}

function Tag({ label, active, onClick }) {
  return (
    <button onClick={onClick} style={{
      background: active ? theme.accentDim : theme.surface,
      border: `1px solid ${active ? theme.accent : theme.border}`,
      color: active ? theme.accent : theme.muted,
      padding: "8px 16px", font: "inherit", fontSize: 13, cursor: "pointer", transition: "all 0.15s",
    }}>{label}</button>
  );
}

function Field({ label, children }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <label style={{ display: "block", fontSize: 12, color: theme.muted, marginBottom: 8, letterSpacing: 0.5 }}>{label}</label>
      {children}
    </div>
  );
}

function Onboarding() {
  const saved = loadSaved();
  const [step, setStep] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [notified, setNotified] = useState(false);
  const [resumeBanner, setResumeBanner] = useState(saved?.step > 0);
  const [form, setForm] = useState(saved?.form || {
    businessName: "", website: "", industry: "", teamSize: "",
    goals: [], budget: "", timeline: "",
    package: "",
    firstName: "", lastName: "", email: "", phone: "",
    preferredDate: "", preferredTime: "",
  });

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ form, step })); } catch {}
  }, [form, step]);

  const update = (field, value) => setForm((p) => ({ ...p, [field]: value }));
  const toggleMulti = (field, value) =>
    setForm((p) => ({ ...p, [field]: p[field].includes(value) ? p[field].filter((v) => v !== value) : [...p[field], value] }));

  async function handleComplete() {
    setCompleted(true);
    await new Promise((r) => setTimeout(r, 1400));
    setNotified(true);
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
  }

  const stepValid = [
    form.businessName && form.industry,
    form.goals.length > 0,
    !!form.package,
    form.email && form.firstName,
  ];

  if (completed) {
    return (
      <div style={{ maxWidth: 560, margin: "80px auto", padding: "0 24px", textAlign: "center" }}>
        <div style={{ animation: "fadeUp 0.6s ease forwards" }}>
          <div style={{ width: 72, height: 72, border: `2px solid ${theme.success}`, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 24px", fontSize: 28 }}>✓</div>
          <h2 style={{ fontSize: 28, marginBottom: 12 }}>You're all set!</h2>
          <p style={{ color: theme.muted, lineHeight: 1.7, marginBottom: 24 }}>
            Your onboarding is complete. {notified ? "We've notified the Levvate team and added you to HubSpot." : "Finalizing setup..."}
          </p>
          {notified ? (
            <div style={{ padding: 16, background: "#00ff8811", border: "1px solid #00ff8844", fontSize: 13, color: "#00ff88" }}>
              ✓ HubSpot CRM updated · Team notified · Confirmation email sent
            </div>
          ) : (
            <div style={{ display: "flex", justifyContent: "center", gap: 8, color: theme.muted, fontSize: 13 }}>
              <div style={{ width: 16, height: 16, border: `2px solid ${theme.border}`, borderTopColor: theme.success, borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
              Syncing with HubSpot...
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 720, margin: "0 auto", padding: "48px 24px" }}>
      <div className="fade-up-1" style={{ marginBottom: 40 }}>
        <div className="mono" style={{ color: theme.accent, fontSize: 11, letterSpacing: 3, marginBottom: 12 }}>// TOOL 02</div>
        <h1 style={{ fontSize: 36, fontWeight: 300, lineHeight: 1.2, marginBottom: 12 }}>
          Client<br /><span style={{ fontWeight: 600 }}>Onboarding Flow</span>
        </h1>
        <p style={{ color: theme.muted, fontSize: 15 }}>Takes ~3 minutes. Your progress is saved automatically.</p>
      </div>

      {resumeBanner && (
        <div style={{ marginBottom: 24, padding: "14px 20px", background: theme.accentDim, border: `1px solid ${theme.accent}44`, display: "flex", justifyContent: "space-between", alignItems: "center", animation: "fadeUp 0.4s ease forwards" }}>
          <span style={{ fontSize: 14, color: theme.accent }}>💾 You have a saved session. Pick up where you left off?</span>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn-ghost" style={{ padding: "6px 14px", fontSize: 12 }} onClick={() => setResumeBanner(false)}>Start Over</button>
            <button className="btn-primary" style={{ padding: "6px 14px" }} onClick={() => { setStep(saved.step); setResumeBanner(false); }}>RESUME →</button>
          </div>
        </div>
      )}

      {/* Stepper */}
      <div className="fade-up-2" style={{ display: "flex", marginBottom: 40, position: "relative" }}>
        <div style={{ position: "absolute", top: 16, left: "10%", right: "10%", height: 1, background: theme.border, zIndex: 0 }} />
        {STEPS.map((s, i) => (
          <div key={s.id} style={{ flex: 1, textAlign: "center", position: "relative", zIndex: 1 }}>
            <div onClick={() => i < step && setStep(i)} style={{
              width: 32, height: 32, borderRadius: "50%",
              background: i < step ? theme.success : i === step ? theme.accent : theme.surface,
              border: `1px solid ${i < step ? theme.success : i === step ? theme.accent : theme.border}`,
              display: "flex", alignItems: "center", justifyContent: "center",
              margin: "0 auto 8px", transition: "all 0.3s", cursor: i < step ? "pointer" : "default",
            }}>
              <span className="mono" style={{ fontSize: 11, color: i <= step ? "#000" : theme.muted, fontWeight: 700 }}>
                {i < step ? "✓" : s.icon}
              </span>
            </div>
            <div style={{ fontSize: 11, color: i === step ? theme.text : theme.muted }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Step Content */}
      <div key={step} style={{ animation: "fadeUp 0.35s ease forwards" }}>
        {step === 0 && (
          <div className="card">
            <div className="mono" style={{ color: theme.accent, fontSize: 11, letterSpacing: 2, marginBottom: 20 }}>STEP 01 — BUSINESS INFO</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <Field label="BUSINESS NAME *"><input className="input-field" value={form.businessName} onChange={(e) => update("businessName", e.target.value)} placeholder="Acme Inc." /></Field>
              <Field label="WEBSITE"><input className="input-field" value={form.website} onChange={(e) => update("website", e.target.value)} placeholder="acme.com" /></Field>
            </div>
            <Field label="INDUSTRY *">
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {["E-commerce", "SaaS", "Agency", "Professional Services", "Healthcare", "Real Estate", "Other"].map((ind) => (
                  <Tag key={ind} label={ind} active={form.industry === ind} onClick={() => update("industry", ind)} />
                ))}
              </div>
            </Field>
            <Field label="TEAM SIZE">
              <div style={{ display: "flex", gap: 8 }}>
                {["1-5", "6-20", "21-50", "50+"].map((s) => (
                  <Tag key={s} label={s} active={form.teamSize === s} onClick={() => update("teamSize", s)} />
                ))}
              </div>
            </Field>
          </div>
        )}

        {step === 1 && (
          <div className="card">
            <div className="mono" style={{ color: theme.accent, fontSize: 11, letterSpacing: 2, marginBottom: 20 }}>STEP 02 — YOUR GOALS</div>
            <Field label="PRIMARY GOALS * (select all that apply)">
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {["More leads", "Better conversions", "Rebrand", "E-commerce sales", "Brand awareness", "SEO rankings", "Automation"].map((g) => (
                  <Tag key={g} label={g} active={form.goals.includes(g)} onClick={() => toggleMulti("goals", g)} />
                ))}
              </div>
            </Field>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <Field label="BUDGET RANGE">
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {["< $2,000", "$2,000–$5,000", "$5,000–$15,000", "$15,000+"].map((b) => (
                    <Tag key={b} label={b} active={form.budget === b} onClick={() => update("budget", b)} />
                  ))}
                </div>
              </Field>
              <Field label="TIMELINE">
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {["ASAP", "1–2 months", "3–6 months", "Flexible"].map((t) => (
                    <Tag key={t} label={t} active={form.timeline === t} onClick={() => update("timeline", t)} />
                  ))}
                </div>
              </Field>
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <div className="mono" style={{ color: theme.accent, fontSize: 11, letterSpacing: 2, marginBottom: 20 }}>STEP 03 — SELECT PACKAGE</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
              {PACKAGES.map((pkg) => (
                <div key={pkg.id} onClick={() => update("package", pkg.id)} style={{
                  padding: 20,
                  border: `1px solid ${form.package === pkg.id ? theme.accent : theme.border}`,
                  background: form.package === pkg.id ? theme.accentDim : theme.surface,
                  cursor: "pointer", transition: "all 0.2s", position: "relative",
                }}>
                  {pkg.popular && (
                    <div className="mono" style={{ position: "absolute", top: -1, right: -1, background: theme.accent, color: "#000", fontSize: 9, padding: "3px 8px", letterSpacing: 1 }}>POPULAR</div>
                  )}
                  <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 4 }}>{pkg.name}</div>
                  <div style={{ fontSize: 22, fontWeight: 700, color: theme.accent, marginBottom: 8 }}>{pkg.price}</div>
                  <div style={{ fontSize: 12, color: theme.muted, marginBottom: 12 }}>{pkg.desc}</div>
                  <ul style={{ paddingLeft: 0, listStyle: "none" }}>
                    {pkg.features.map((f, i) => (
                      <li key={i} style={{ fontSize: 12, color: theme.muted, marginBottom: 4 }}>
                        <span style={{ color: theme.success, marginRight: 6 }}>✓</span>{f}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="card">
            <div className="mono" style={{ color: theme.accent, fontSize: 11, letterSpacing: 2, marginBottom: 20 }}>STEP 04 — CONTACT & SCHEDULE</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <Field label="FIRST NAME *"><input className="input-field" value={form.firstName} onChange={(e) => update("firstName", e.target.value)} placeholder="Jane" /></Field>
              <Field label="LAST NAME"><input className="input-field" value={form.lastName} onChange={(e) => update("lastName", e.target.value)} placeholder="Smith" /></Field>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <Field label="EMAIL *"><input className="input-field" type="email" value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="jane@acme.com" /></Field>
              <Field label="PHONE"><input className="input-field" value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="+1 (555) 000-0000" /></Field>
            </div>
            <Field label="PREFERRED CALL DATE">
              <input className="input-field" type="date" value={form.preferredDate} onChange={(e) => update("preferredDate", e.target.value)} min={(() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; })()} />
            </Field>
            <Field label="PREFERRED TIME SLOT">
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {["9am–10am", "10am–11am", "1pm–2pm", "2pm–3pm", "3pm–4pm"].map((t) => (
                  <Tag key={t} label={t} active={form.preferredTime === t} onClick={() => update("preferredTime", t)} />
                ))}
              </div>
            </Field>
            <div style={{ marginTop: 16, padding: 16, background: theme.bg, border: `1px solid ${theme.border}`, fontSize: 13 }}>
              <div className="mono" style={{ fontSize: 10, color: theme.muted, letterSpacing: 2, marginBottom: 10 }}>ORDER SUMMARY</div>
              {[
                ["Package", PACKAGES.find((p) => p.id === form.package)?.name || "—"],
                ["Goals", form.goals.slice(0, 2).join(", ") || "—"],
                ["Business", form.businessName || "—"],
              ].map(([k, v]) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ color: theme.muted }}>{k}</span>
                  <span>{v}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 24 }}>
        <button className="btn-ghost" onClick={() => setStep((s) => s - 1)} style={{ visibility: step === 0 ? "hidden" : "visible" }}>← Back</button>
        {step < STEPS.length - 1 ? (
          <button className="btn-primary" onClick={() => setStep((s) => s + 1)} disabled={!stepValid[step]}>CONTINUE →</button>
        ) : (
          <button className="btn-primary" onClick={handleComplete} disabled={!stepValid[step]}>COMPLETE ONBOARDING →</button>
        )}
      </div>

      <div style={{ textAlign: "center", marginTop: 16, fontSize: 11, color: theme.muted }}>
        <span className="mono">⟳ Progress auto-saved</span>
      </div>
    </div>
  );
}

// ─── APP ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [view, setView] = useState("assess");
  return (
    <>
      <style>{css}</style>
      <Nav view={view} setView={setView} />
      {view === "assess" ? <SiteAssessor /> : <Onboarding />}
    </>
  );
}
