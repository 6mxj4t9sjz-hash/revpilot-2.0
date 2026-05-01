import { useState, useRef, useEffect } from "react";
import RivalIntelPage from "./RivalIntel.jsx";
import RelayPage from "./components/Relay.jsx";
import { ai, hasKey, parseJSON } from "./utils/ai.js";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,400&family=JetBrains+Mono:wght@400;500&display=swap');

  .rp-root {
    --bg: #070b12;
    --surface: #0d1420;
    --surface2: #111827;
    --border: rgba(255,255,255,0.06);
    --border2: rgba(255,255,255,0.11);
    --sky: #0ea5e9;
    --sky-dim: rgba(14,165,233,0.13);
    --violet: #8b5cf6;
    --violet-dim: rgba(139,92,246,0.13);
    --emerald: #10b981;
    --emerald-dim: rgba(16,185,129,0.11);
    --amber: #f59e0b;
    --rose: #f43f5e;
    --text: rgba(255,255,255,0.88);
    --muted: rgba(255,255,255,0.42);
    --dim: rgba(255,255,255,0.18);
    --ff-display: 'Syne', sans-serif;
    --ff-body: 'DM Sans', sans-serif;
    --ff-mono: 'JetBrains Mono', monospace;
    font-family: var(--ff-body);
    font-size: 14px;
    color: var(--text);
    background: var(--bg);
    display: flex;
    height: 100vh;
    overflow: hidden;
  }

  .rp-sidebar {
    width: 214px; flex-shrink: 0;
    background: var(--surface);
    border-right: 1px solid var(--border);
    display: flex; flex-direction: column;
    padding: 18px 0;
  }
  .rp-logo {
    display: flex; align-items: center; gap: 9px;
    padding: 0 18px 20px;
    font-family: var(--ff-display); font-weight: 800; font-size: 16px; letter-spacing: -.02em;
    border-bottom: 1px solid var(--border); margin-bottom: 10px;
  }
  .rp-logo-icon {
    width: 28px; height: 28px; border-radius: 7px;
    background: linear-gradient(135deg,var(--sky),var(--violet));
    display: flex; align-items: center; justify-content: center; font-size: 13px;
  }
  .rp-nav { display: flex; flex-direction: column; gap: 1px; }
  .rp-nav-item {
    display: flex; align-items: center; gap: 9px;
    padding: 8px 18px; font-size: 13px; font-weight: 500;
    color: var(--muted); cursor: pointer;
    border: none; background: transparent; text-align: left; width: 100%;
    font-family: var(--ff-body);
    transition: color .15s, background .15s;
    position: relative;
  }
  .rp-nav-item:hover { color: var(--text); background: rgba(255,255,255,0.03); }
  .rp-nav-item.active { color: var(--sky); background: var(--sky-dim); }
  .rp-nav-item.active::before {
    content: ''; position: absolute; left: 0; top: 5px; bottom: 5px;
    width: 3px; background: var(--sky); border-radius: 0 2px 2px 0;
  }
  .rp-nav-icon { width: 17px; text-align: center; font-size: 14px; }
  .rp-sidebar-footer { margin-top: auto; padding: 14px 18px 0; border-top: 1px solid var(--border); }
  .rp-ai-badge {
    display: flex; align-items: center; gap: 8px;
    background: var(--violet-dim); border: 1px solid rgba(139,92,246,.18);
    border-radius: 8px; padding: 9px 11px; font-size: 11px; color: #a78bfa;
  }
  @keyframes rp-pulse { 0%,100%{opacity:1} 50%{opacity:.35} }
  .rp-ai-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--violet); animation: rp-pulse 2s infinite; flex-shrink:0; }

  .rp-main { flex: 1; display: flex; flex-direction: column; overflow: hidden; }
  .rp-topbar {
    display: flex; align-items: center; justify-content: space-between;
    padding: 14px 26px; border-bottom: 1px solid var(--border);
    background: var(--surface); flex-shrink: 0;
  }
  .rp-page-title { font-family: var(--ff-display); font-size: 17px; font-weight: 700; letter-spacing: -.02em; }
  .rp-chips { display: flex; gap: 8px; align-items: center; }
  .rp-chip {
    padding: 4px 11px; border-radius: 100px; font-size: 11px; font-weight: 600;
    font-family: var(--ff-mono); letter-spacing: .04em;
  }
  .chip-sky { background: var(--sky-dim); color: var(--sky); border: 1px solid rgba(14,165,233,.2); }
  .chip-emerald { background: var(--emerald-dim); color: var(--emerald); border: 1px solid rgba(16,185,129,.2); }
  .chip-violet { background: var(--violet-dim); color: #a78bfa; border: 1px solid rgba(139,92,246,.2); }
  .chip-amber { background: rgba(245,158,11,.1); color: var(--amber); border: 1px solid rgba(245,158,11,.2); }

  .rp-content { flex: 1; overflow-y: auto; padding: 22px 26px; scrollbar-width: thin; scrollbar-color: var(--border2) transparent; }
  .rp-content::-webkit-scrollbar { width: 5px; }
  .rp-content::-webkit-scrollbar-thumb { background: var(--border2); border-radius: 99px; }

  @keyframes rp-fade { from{opacity:0;transform:translateY(7px)} to{opacity:1;transform:none} }
  .rp-fade { animation: rp-fade .22s ease; }

  .rp-card {
    background: rgba(255,255,255,.025); border: 1px solid var(--border);
    border-radius: 12px; padding: 18px 20px;
  }
  .rp-card-title {
    font-family: var(--ff-display); font-size: 11px; font-weight: 600;
    color: var(--muted); text-transform: uppercase; letter-spacing: .08em; margin-bottom: 13px;
  }

  .g4 { display: grid; grid-template-columns: repeat(4,1fr); gap: 13px; margin-bottom: 18px; }
  .g3 { display: grid; grid-template-columns: repeat(3,1fr); gap: 13px; margin-bottom: 18px; }
  .g2 { display: grid; grid-template-columns: 1fr 1fr; gap: 13px; margin-bottom: 18px; }

  .rp-stat { background: rgba(255,255,255,.025); border: 1px solid var(--border); border-radius: 12px; padding: 16px 18px; }
  .rp-stat-label { font-size: 10px; color: var(--muted); text-transform: uppercase; letter-spacing: .06em; margin-bottom: 7px; }
  .rp-stat-val { font-family: var(--ff-display); font-size: 25px; font-weight: 800; letter-spacing: -.03em; margin-bottom: 3px; }
  .rp-stat-sub { font-size: 11px; color: var(--muted); }
  .up { color: var(--emerald); } .down { color: var(--rose); }

  .rp-bar-wrap { height: 4px; background: rgba(255,255,255,.08); border-radius: 99px; overflow: hidden; }
  .rp-bar-fill { height: 100%; border-radius: 99px; }

  .rp-table { width: 100%; border-collapse: collapse; font-size: 13px; }
  .rp-table thead th { text-align: left; padding: 7px 11px; color: var(--dim); font-weight: 500; font-size: 10px; text-transform: uppercase; letter-spacing: .06em; border-bottom: 1px solid var(--border); }
  .rp-table tbody tr { border-bottom: 1px solid var(--border); transition: background .1s; }
  .rp-table tbody tr:last-child { border-bottom: none; }
  .rp-table tbody tr:hover { background: rgba(255,255,255,.02); }
  .rp-table tbody td { padding: 9px 11px; vertical-align: middle; }

  .rp-tag { display: inline-block; padding: 2px 7px; border-radius: 4px; font-size: 10px; font-weight: 600; font-family: var(--ff-mono); letter-spacing: .04em; }

  .rp-btn {
    display: inline-flex; align-items: center; gap: 5px;
    padding: 7px 14px; border-radius: 8px; font-size: 13px; font-weight: 500;
    cursor: pointer; border: none; font-family: var(--ff-body); transition: all .15s;
  }
  .btn-sky { background: var(--sky); color: #fff; }
  .btn-sky:hover { background: #38bdf8; }
  .btn-sky:disabled { opacity: .5; cursor: not-allowed; }
  .btn-ghost { background: rgba(255,255,255,.05); color: var(--muted); border: 1px solid var(--border2); }
  .btn-ghost:hover { background: rgba(255,255,255,.08); color: var(--text); }
  .btn-ghost:disabled { opacity: .5; cursor: not-allowed; }

  .rp-tab-row { display: flex; gap: 2px; margin-bottom: 18px; background: rgba(255,255,255,.03); border-radius: 10px; padding: 3px; width: fit-content; }
  .rp-tab { padding: 6px 14px; border-radius: 8px; font-size: 12px; font-weight: 600; cursor: pointer; border: none; background: transparent; color: var(--muted); font-family: var(--ff-body); transition: all .15s; }
  .rp-tab.active { background: rgba(255,255,255,.07); color: #fff; }

  .rp-chat-box { background: var(--surface2); border: 1px solid var(--border); border-radius: 11px; height: 260px; overflow-y: auto; padding: 14px; display: flex; flex-direction: column; gap: 10px; scrollbar-width: thin; }
  .rp-msg { display: flex; gap: 9px; }
  .rp-msg-user { flex-direction: row-reverse; }
  .rp-avatar { width: 26px; height: 26px; border-radius: 50%; flex-shrink: 0; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 600; }
  .av-ai { background: var(--violet-dim); border: 1px solid rgba(139,92,246,.3); color: #a78bfa; }
  .av-user { background: var(--sky-dim); border: 1px solid rgba(14,165,233,.3); color: var(--sky); }
  .rp-bubble { max-width: 76%; padding: 9px 13px; border-radius: 9px; font-size: 12px; line-height: 1.55; }
  .bubble-ai { background: rgba(255,255,255,.04); border: 1px solid var(--border); }
  .bubble-user { background: rgba(14,165,233,.09); border: 1px solid rgba(14,165,233,.2); }

  @keyframes rp-dot { 0%,80%,100%{transform:translateY(0);opacity:.35} 40%{transform:translateY(-4px);opacity:1} }
  .rp-typing span { display: inline-block; width: 5px; height: 5px; border-radius: 50%; background: var(--muted); margin: 0 2px; animation: rp-dot 1.2s infinite; }
  .rp-typing span:nth-child(2) { animation-delay: .2s; }
  .rp-typing span:nth-child(3) { animation-delay: .4s; }

  .rp-expand { background: rgba(14,165,233,.03); border-top: 1px solid rgba(14,165,233,.1); }
  .rp-expand td { padding: 14px 18px !important; }

  .rp-prop { background: rgba(255,255,255,.025); border: 1px solid var(--border); border-radius: 10px; padding: 15px; cursor: default; transition: all .15s; margin-bottom: 9px; }
  .rp-prop:hover { border-color: var(--border2); background: rgba(255,255,255,.04); }
  .rp-prop-title { font-family: var(--ff-display); font-size: 14px; font-weight: 700; margin-bottom: 3px; }
  .rp-prop-meta { font-size: 11px; color: var(--muted); }

  .rp-fi { background: rgba(255,255,255,.025); border: 1px solid var(--border); border-radius: 7px; padding: 9px 13px; font-size: 12px; color: var(--muted); line-height: 1.45; margin-bottom: 6px; }

  .rp-dc { background: rgba(255,255,255,.025); border: 1px solid var(--border); border-radius: 10px; padding: 15px; margin-bottom: 10px; }

  .rp-barchart { display: flex; gap: 10px; align-items: flex-end; height: 110px; padding: 0 2px; }
  .rp-bc-col { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 5px; }
  .rp-bc-bar { width: 100%; border-radius: 4px 4px 0 0; }
  .rp-bc-label { font-size: 10px; color: var(--muted); font-family: var(--ff-mono); }
  .rp-bc-val { font-size: 10px; color: var(--muted); font-family: var(--ff-mono); }

  .rp-upload-area { width: 100%; height: 150px; background: rgba(255,255,255,.03); border: 1px solid var(--border2); border-radius: 8px; padding: 12px; color: var(--text); font-family: var(--ff-mono); font-size: 12px; resize: vertical; outline: none; line-height: 1.6; }
  .rp-upload-area:focus { border-color: rgba(14,165,233,.4); }
  .rp-chat-input { flex: 1; background: rgba(255,255,255,.04); border: 1px solid var(--border2); border-radius: 8px; padding: 8px 13px; color: var(--text); font-family: var(--ff-body); font-size: 13px; outline: none; }
  .rp-chat-input:focus { border-color: rgba(14,165,233,.4); }

  .rp-alert { padding: 9px 13px; border-radius: 8px; font-size: 12px; margin-bottom: 7px; line-height: 1.45; }

  .rp-nav-sep { height: 1px; background: var(--border); margin: 6px 12px; }
  .rp-nav-group-label { font-size: 9px; font-weight: 700; color: var(--dim); text-transform: uppercase; letter-spacing: .12em; padding: 10px 18px 4px; display: block; }
  .rp-nav-group-toggle { display: flex; align-items: center; justify-content: space-between; width: 100%; padding: 10px 18px 4px; background: none; border: none; cursor: pointer; font-family: var(--ff-body); }
  .rp-nav-group-label-inline { font-size: 9px; font-weight: 700; color: var(--dim); text-transform: uppercase; letter-spacing: .12em; }
  .rp-nav-group-caret { font-size: 12px; color: var(--dim); transition: all .15s; }
  .rp-nav-group-toggle:hover .rp-nav-group-label-inline,
  .rp-nav-group-toggle:hover .rp-nav-group-caret { color: var(--muted); }
  .rp-nav-item.rp-nav-disabled { opacity: 0.35; cursor: not-allowed; pointer-events: none; }

  .rp-relay-panel { padding: 0 !important; }

  .rp-err { margin-top: 8px; padding: 8px 12px; border-radius: 7px; font-size: 11px; color: #f43f5e; background: rgba(244,63,94,.08); border: 1px solid rgba(244,63,94,.18); }
  .rp-no-key { padding: 10px 14px; border-radius: 8px; background: rgba(244,63,94,.08); border: 1px solid rgba(244,63,94,.2); font-size: 12px; color: #f43f5e; line-height: 1.6; margin-bottom: 14px; }

  @keyframes rp-spin { to { transform: rotate(360deg); } }
  .rp-spinner { width: 14px; height: 14px; border: 2px solid rgba(255,255,255,.15); border-top-color: currentColor; border-radius: 50%; animation: rp-spin .65s linear infinite; flex-shrink: 0; }

  .rp-email-modal { position: fixed; inset: 0; z-index: 100; background: rgba(0,0,0,.65); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; padding: 20px; }
  .rp-email-modal-inner { background: var(--surface); border: 1px solid var(--border2); border-radius: 14px; width: 100%; max-width: 520px; overflow: hidden; }

  .rp-gen-bar { display: flex; gap: 9px; align-items: center; padding: 12px 14px; background: rgba(14,165,233,.04); border: 1px solid rgba(14,165,233,.15); border-radius: 10px; margin-bottom: 14px; }
  .rp-select { background: rgba(255,255,255,.05); border: 1px solid var(--border2); border-radius: 7px; padding: 7px 11px; color: var(--text); font-family: var(--ff-body); font-size: 13px; outline: none; cursor: pointer; }
  .rp-select option { background: #111827; }
`;

// ── Helpers ───────────────────────────────────────────────────────────────────

const parseVal = (s) => parseFloat(String(s).replace(/[^0-9.]/g, "")) || 0;
const fmtVal   = (n) => n >= 1e6 ? `£${(n / 1e6).toFixed(2)}M` : n >= 1000 ? `£${Math.round(n / 1000)}K` : `£${n}`;

function Spinner() {
  return <span className="rp-spinner" />;
}

function NoKeyWarning() {
  return (
    <div className="rp-no-key">
      <strong>API key not configured.</strong> Add{" "}
      <code style={{ fontFamily: "var(--ff-mono)", background: "rgba(255,255,255,.06)", padding: "1px 5px", borderRadius: 3 }}>VITE_ANTHROPIC_API_KEY</code>
      {" "}to your <code style={{ fontFamily: "var(--ff-mono)", background: "rgba(255,255,255,.06)", padding: "1px 5px", borderRadius: 3 }}>.env</code> file and restart the dev server.
    </div>
  );
}

// ── Primitive components ──────────────────────────────────────────────────────

const Tag = ({ children, color = "sky" }) => {
  const styles = {
    sky:     { background: "rgba(14,165,233,.1)",  color: "#0ea5e9", border: "1px solid rgba(14,165,233,.2)" },
    emerald: { background: "rgba(16,185,129,.1)",  color: "#10b981", border: "1px solid rgba(16,185,129,.2)" },
    violet:  { background: "rgba(139,92,246,.13)", color: "#a78bfa", border: "1px solid rgba(139,92,246,.2)" },
    amber:   { background: "rgba(245,158,11,.1)",  color: "#f59e0b", border: "1px solid rgba(245,158,11,.2)" },
    rose:    { background: "rgba(244,63,94,.1)",   color: "#f43f5e", border: "1px solid rgba(244,63,94,.2)" },
    ghost:   { background: "rgba(255,255,255,.05)",color: "rgba(255,255,255,.42)", border: "1px solid rgba(255,255,255,.1)" },
  };
  return <span className="rp-tag" style={styles[color]}>{children}</span>;
};

const ScoreBar = ({ pct, color = "#0ea5e9", width = 56 }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
    <span style={{ fontFamily: "var(--ff-mono)", fontSize: 12, color: pct >= 70 ? "var(--sky)" : pct >= 50 ? "var(--amber)" : "var(--rose)", minWidth: 22 }}>{pct}</span>
    <div className="rp-bar-wrap" style={{ width }}>
      <div className="rp-bar-fill" style={{ width: `${pct}%`, background: color }} />
    </div>
  </div>
);

const Stat = ({ label, value, sub, subColor, valueColor, children }) => (
  <div className="rp-stat">
    <div className="rp-stat-label">{label}</div>
    <div className="rp-stat-val" style={valueColor ? { color: valueColor } : {}}>{value}</div>
    {sub && <div className="rp-stat-sub" style={subColor ? { color: subColor } : {}}>{sub}</div>}
    {children}
  </div>
);

const Card = ({ children, style }) => <div className="rp-card" style={style}>{children}</div>;
const CardTitle = ({ children }) => <div className="rp-card-title">{children}</div>;

// ── Seed data ─────────────────────────────────────────────────────────────────

const INITIAL_LEADS = [
  { co:"Finbridge Capital", contact:"Marcus Webb",    val:"£240,000", stage:"NEGOTIATION", stageColor:"emerald", ind:"Finance",    score:87, pri:"URGENT", priColor:"rose"  },
  { co:"Synthex Labs",      contact:"Priya Nair",     val:"£185,000", stage:"PROPOSAL",    stageColor:"violet",  ind:"Tech & SaaS", score:79, pri:"HIGH",   priColor:"sky"   },
  { co:"Acme Technologies", contact:"Sarah Chen",     val:"£120,000", stage:"QUALIFY",     stageColor:"amber",   ind:"Tech & SaaS", score:71, pri:"MED",    priColor:"amber" },
  { co:"Orbital SaaS",      contact:"Jonah Freed",    val:"£98,000",  stage:"QUALIFY",     stageColor:"amber",   ind:"Tech & SaaS", score:58, pri:"MED",    priColor:"amber" },
  { co:"Meridian Health",   contact:"Dr. Adaeze Obi", val:"£67,000",  stage:"PROSPECT",    stageColor:"rose",    ind:"Healthcare",  score:44, pri:"LOW",    priColor:"ghost" },
];

const INITIAL_PROPOSALS = [
  { id:1, title:"Enterprise CRM Integration — Finbridge Capital", meta:"Generated 2h ago · Marcus Webb · £240,000", body:"This proposal outlines a comprehensive enterprise CRM integration designed to unify Finbridge's client data across 7 business units, reducing reconciliation overhead by an estimated 40%. Our platform offers real-time data sync, role-based access controls, and a dedicated implementation team to ensure zero downtime migration.", emailBody:"Hi Marcus,\n\nPlease find attached our proposal for the enterprise CRM integration. We're excited about the opportunity to streamline Finbridge's data infrastructure.\n\nHappy to walk through the details on a call this week.\n\nBest,", hasEmail:true },
  { id:2, title:"API Platform Proposal — Synthex Labs",           meta:"Generated yesterday · Priya Nair · £185,000",  body:"Synthex requires a developer-first integration layer supporting real-time webhook delivery, OAuth2 authentication, and enterprise-grade SLA guarantees across their microservices architecture. This proposal details our API platform capabilities, including 99.99% uptime SLA, sub-50ms latency, and dedicated developer support.", emailBody:null, hasEmail:false },
  { id:3, title:"Data Analytics Suite — Acme Technologies",       meta:"Generated 3 days ago · Sarah Chen · £120,000", body:"A full data analytics implementation with real-time dashboards, predictive modelling, and automated reporting pipelines tailored to Acme's existing Snowflake infrastructure. Includes 90-day onboarding, training sessions, and a custom KPI framework aligned to Acme's growth targets.", emailBody:null, hasEmail:false },
];

const INITIAL_REPORTS = [{
  id: 1,
  title: "Q2 2025 Revenue Performance",
  generated: "1 day ago",
  wins: ["Closed Finbridge at £240K, 8% above target", "Pipeline grew 31% QoQ in SaaS vertical", "Demo-to-proposal conversion improved to 67%"],
  risks: ["4 deals >60d stalled with no next step", "Healthcare vertical underperforming by 28%", "Average deal cycle extended by 12 days"],
  summary: "Strong SaaS momentum offsets healthcare drag. Q3 priority: accelerate 4 stalled enterprise deals and reactivate Meridian Health with a refreshed ROI narrative.",
}];

const INITIAL_DECISIONS = [
  { rank:1, type:"PRIORITISE", typeColor:"var(--rose)",   bc:"rgba(244,63,94,.18)",   title:"Close Finbridge Capital This Week",  ev:"£196K", evColor:"var(--emerald)", rationale:"Deal is in negotiation at 82% close probability. Every week of delay risks competitive displacement. Fast-track legal review." },
  { rank:2, type:"QUICK WIN",  typeColor:"var(--emerald)",bc:"rgba(16,185,129,.15)",  title:"Expand Orbital SaaS Seat Count",     ev:"£28K",  evColor:"var(--emerald)", rationale:"Existing customer with expansion signals. Offer a 3-seat add-on with a 10% loyalty discount. Single email to close." },
  { rank:3, type:"ADVANCE",    typeColor:"#a78bfa",       bc:"rgba(139,92,246,.15)",  title:"Accelerate Synthex Labs Proposal",   ev:"£146K", evColor:"var(--emerald)", rationale:"Proposal open 5 days. Book a technical call to address integration blockers before a competing vendor gains traction." },
  { rank:4, type:"REVIVE",     typeColor:"var(--amber)",  bc:"rgba(245,158,11,.15)",  title:"Re-engage Meridian Health",          ev:"£29K",  evColor:"var(--amber)",   rationale:"Score is low at 44 but deal value warrants re-engagement. Send a healthcare-specific ROI case study." },
];

const INITIAL_AUDIT = {
  score: 64,
  leaks: [
    "🔴 Hero CTA fold placement causes 38% drop-off on mobile — move above scroll line",
    "🟡 Pricing page lacks urgency signals — add time-limited social proof banner",
    "🟡 Demo form has 9 fields — reduce to 4 to increase completion by ~60%",
  ],
  trustGaps: [
    "No visible security badges near payment step — add SOC 2 and GDPR logos",
    "Testimonials lack role/company specificity — replace with named case studies",
  ],
  abTests: [
    '🧪 Test headline: "Ship in 24h" vs "Enterprise-ready in one week"',
    '🧪 Test sticky vs inline CTA — predicted +12% demo bookings',
    '🧪 Remove navigation from landing page — reduces exit rate by est. 22%',
  ],
  ctaImprovements: [
    'Replace "Learn More" with "See a live demo in 2 min" — specificity drives clicks',
    'Add micro-copy beneath CTA: "No credit card · Setup in 5 minutes"',
  ],
};

// ── CSV → scored leads ────────────────────────────────────────────────────────

async function scoreLeadsFromCSV(csvText) {
  const text = await ai(
    `You are a sales scoring expert. Parse a CSV of leads and score each one.
Return ONLY a valid JSON array — no markdown, no extra text.
Each object must have: co, contact, val (formatted as "£X,XXX"), stage (UPPERCASE), stageColor (emerald for Negotiation/Closed Won, violet for Proposal, amber for Qualify/Discovery, rose for Prospect/Lead), ind, score (integer 0–100), pri (URGENT/HIGH/MED/LOW), priColor (rose for URGENT, sky for HIGH, amber for MED, ghost for LOW).
Score based on: deal stage weight (Negotiation=90+, Proposal=70-85, Qualify=50-70, Prospect=30-50), deal value (higher = higher score), and industry fit for B2B SaaS.
Set priority: score 80+→URGENT, 60-79→HIGH, 40-59→MED, below 40→LOW.`,
    `Score these leads:\n\n${csvText}`,
    2000
  );
  return parseJSON(text);
}

// ── Pages ─────────────────────────────────────────────────────────────────────

function DashboardPage({ leads }) {
  const totalEV   = leads.reduce((s, l) => s + parseVal(l.val), 0);
  const avgScore  = leads.length ? Math.round(leads.reduce((s, l) => s + l.score, 0) / leads.length) : 0;
  const stalled   = leads.filter(l => l.score < 50);
  const stalledEV = stalled.reduce((s, l) => s + parseVal(l.val), 0);
  const topLeads  = [...leads].sort((a, b) => b.score - a.score).slice(0, 5);

  const urgentActions = leads
    .filter(l => l.pri === "URGENT" || l.pri === "HIGH")
    .slice(0, 4)
    .map(l => {
      if (l.pri === "URGENT") return { c:"var(--rose)", bg:"rgba(244,63,94,.06)", b:"rgba(244,63,94,.15)", icon:"⚠", title:`STALLED — ${l.co}`, body:`Score ${l.score}. Prioritise immediately — deal at risk of going cold.` };
      return { c:"var(--sky)", bg:"rgba(14,165,233,.06)", b:"rgba(14,165,233,.15)", icon:"→", title:`FOLLOW UP — ${l.co}`, body:`${l.stage} stage. Book next step to keep momentum.` };
    });

  return (
    <div className="rp-fade">
      <div className="g4">
        <Stat label="Pipeline EV" value={fmtVal(totalEV)} sub={`${leads.length} active leads`} valueColor="var(--sky)" />
        <Stat label="Active Leads" value={leads.length} sub={`${leads.filter(l=>l.score>=70).length} scoring ≥ 70`} subColor="var(--emerald)" />
        <Stat label="Avg Lead Score" value={<>{avgScore}<span style={{fontSize:13,color:"var(--muted)"}}>/100</span></>} sub={avgScore >= 65 ? "Pipeline health: Good" : avgScore >= 45 ? "Pipeline health: Fair" : "Pipeline health: At risk"} />
        <Stat label="At-Risk Revenue" value={fmtVal(stalledEV)} sub={`${stalled.length} deals scoring < 50`} subColor="var(--rose)" valueColor="var(--rose)" />
      </div>
      <div className="g2">
        <Card>
          <CardTitle>Top Opportunities</CardTitle>
          {topLeads.length === 0
            ? <p style={{fontSize:12,color:"var(--muted)"}}>No leads yet — import a CSV in Pipeline.</p>
            : (
              <table className="rp-table">
                <thead><tr><th>Company</th><th>Value</th><th>Score</th><th>Stage</th></tr></thead>
                <tbody>
                  {topLeads.map(l => (
                    <tr key={l.co}>
                      <td>{l.co}</td>
                      <td style={{color:"var(--emerald)",fontFamily:"var(--ff-mono)"}}>{l.val}</td>
                      <td><ScoreBar pct={l.score} color={l.score>=70?"var(--sky)":l.score>=50?"var(--amber)":"var(--rose)"} /></td>
                      <td><Tag color={l.stageColor}>{l.stage}</Tag></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          }
        </Card>
        <Card>
          <CardTitle>Urgent Actions</CardTitle>
          {urgentActions.length === 0
            ? <p style={{fontSize:12,color:"var(--muted)"}}>No urgent actions — pipeline looks healthy.</p>
            : urgentActions.map(({ c,bg,b,icon,title,body }) => (
              <div key={title} className="rp-alert" style={{background:bg,border:`1px solid ${b}`,marginBottom:7}}>
                <div style={{fontSize:12,fontWeight:600,color:c,marginBottom:3}}>{icon} {title}</div>
                <div style={{fontSize:12,color:"var(--muted)"}}>{body}</div>
              </div>
            ))
          }
        </Card>
      </div>
    </div>
  );
}

function PipelinePage({ leads, setLeads }) {
  const [expanded, setExpanded]   = useState(null);
  const [importing, setImporting] = useState(false);
  const [importErr, setImportErr] = useState("");
  const fileRef = useRef(null);

  const handleFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImporting(true);
    setImportErr("");
    try {
      const text = await file.text();
      const scored = await scoreLeadsFromCSV(text);
      setLeads(scored);
      setExpanded(null);
    } catch (err) {
      setImportErr(err.message);
    }
    setImporting(false);
    e.target.value = "";
  };

  const clearAll = () => {
    if (window.confirm("Clear all leads? This cannot be undone.")) {
      setLeads([]);
      setExpanded(null);
    }
  };

  return (
    <div className="rp-fade">
      <input ref={fileRef} type="file" accept=".csv,.txt" style={{display:"none"}} onChange={handleFile} />
      <div style={{display:"flex",gap:10,marginBottom:18,alignItems:"center"}}>
        <button className="rp-btn btn-sky" disabled={importing} onClick={() => fileRef.current?.click()}>
          {importing ? <><Spinner /> Scoring…</> : "⬆ Import CSV"}
        </button>
        <button className="rp-btn btn-ghost" onClick={clearAll} disabled={leads.length === 0}>🗑 Clear All</button>
        <div style={{marginLeft:"auto",display:"flex",gap:8}}>
          <span className="rp-chip chip-sky">{leads.length} leads</span>
          <span className="rp-chip chip-emerald">{leads.filter(l=>l.score>=45).length} scoring ≥ 45</span>
        </div>
      </div>
      {importErr && <div className="rp-err">{importErr}</div>}
      <Card>
        {leads.length === 0
          ? (
            <div style={{textAlign:"center",padding:"40px 20px",color:"var(--muted)"}}>
              <div style={{fontSize:32,marginBottom:10}}>📂</div>
              <p style={{fontSize:13}}>No leads yet. Import a CSV to get started.</p>
              <p style={{fontSize:11,marginTop:4,opacity:.6}}>Columns: Company, Contact, Deal Value, Stage, Industry</p>
            </div>
          ) : (
            <table className="rp-table">
              <thead><tr><th>Company</th><th>Contact</th><th>Deal Value</th><th>Stage</th><th>Industry</th><th>Score</th><th>Priority</th></tr></thead>
              <tbody>
                {leads.map((l, i) => [
                  <tr key={l.co} onClick={() => setExpanded(expanded === i ? null : i)} style={{cursor:"pointer"}}>
                    <td><strong>{l.co}</strong></td>
                    <td style={{color:"var(--muted)"}}>{l.contact}</td>
                    <td style={{color:"var(--emerald)",fontFamily:"var(--ff-mono)"}}>{l.val}</td>
                    <td><Tag color={l.stageColor}>{l.stage}</Tag></td>
                    <td style={{color:"var(--muted)"}}>{l.ind}</td>
                    <td><ScoreBar pct={l.score} color={l.score>=70?"var(--sky)":l.score>=50?"var(--amber)":"var(--rose)"} /></td>
                    <td><Tag color={l.priColor}>{l.pri}</Tag></td>
                  </tr>,
                  expanded === i && (
                    <tr key={`${l.co}-exp`} className="rp-expand">
                      <td colSpan={7}>
                        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:16,fontSize:12}}>
                          <div><div style={{color:"var(--muted)",marginBottom:4}}>Recommended Action</div><div>{l.score>=70?"Push to close — high probability deal.":l.score>=50?"Schedule follow-up call to advance stage.":"Re-engage with value-focused outreach."}</div></div>
                          <div><div style={{color:"var(--muted)",marginBottom:4}}>Stage Insight</div><div style={{color:"#a78bfa"}}>{l.stage==="NEGOTIATION"?"In final stages — focus on removing blockers.":l.stage==="PROPOSAL"?"Proposal sent — follow up within 5 days.":l.stage==="QUALIFY"?"Qualification in progress — identify decision-maker.":"Early-stage — qualify budget and timeline."}</div></div>
                          <div><div style={{color:"var(--muted)",marginBottom:4}}>Expected Value</div><div style={{color:"var(--emerald)",fontFamily:"var(--ff-mono)",fontSize:16,fontWeight:700}}>£{Math.round(parseVal(l.val) * l.score / 100).toLocaleString()}</div></div>
                        </div>
                      </td>
                    </tr>
                  )
                ])}
              </tbody>
            </table>
          )
        }
      </Card>
    </div>
  );
}

function LeadsPage({ leads }) {
  return (
    <div className="rp-fade">
      <div style={{display:"flex",gap:10,marginBottom:18,alignItems:"center"}}>
        <span className="rp-chip chip-sky">{leads.length} leads</span>
        <span className="rp-chip chip-emerald">{leads.filter(l=>l.score>=45).length} scoring ≥ 45</span>
        <span style={{marginLeft:"auto",fontSize:11,color:"var(--muted)"}}>
          Use <span style={{color:"var(--sky)"}}>Relay</span> to generate new leads with AI
        </span>
      </div>
      <Card>
        {leads.length === 0
          ? (
            <div style={{textAlign:"center",padding:"40px 20px",color:"var(--muted)"}}>
              <div style={{fontSize:32,marginBottom:10}}>👥</div>
              <p style={{fontSize:13}}>No leads yet. Import a CSV in Pipeline or generate leads with Relay.</p>
            </div>
          ) : (
            <table className="rp-table">
              <thead><tr><th>Company</th><th>Contact</th><th>Value</th><th>Stage</th><th>Industry</th><th>Score</th><th>Priority</th></tr></thead>
              <tbody>
                {leads.map(l => (
                  <tr key={l.co}>
                    <td><strong>{l.co}</strong></td>
                    <td style={{color:"var(--muted)"}}>{l.contact}</td>
                    <td style={{color:"var(--emerald)",fontFamily:"var(--ff-mono)"}}>{l.val}</td>
                    <td><Tag color={l.stageColor}>{l.stage}</Tag></td>
                    <td style={{color:"var(--muted)"}}>{l.ind}</td>
                    <td><ScoreBar pct={l.score} color={l.score>=70?"var(--sky)":l.score>=50?"var(--amber)":"var(--rose)"} /></td>
                    <td><Tag color={l.priColor}>{l.pri}</Tag></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        }
      </Card>
    </div>
  );
}

function ProposalsPage({ leads }) {
  const [proposals, setProposals]       = useState(INITIAL_PROPOSALS);
  const [generating, setGenerating]     = useState(false);
  const [showGen, setShowGen]           = useState(false);
  const [selectedCo, setSelectedCo]     = useState("");
  const [customCo, setCustomCo]         = useState("");
  const [genErr, setGenErr]             = useState("");
  const [copied, setCopied]             = useState(null);
  const [emailModal, setEmailModal]     = useState(null);
  const nextId = useRef(100);

  const generate = async () => {
    const company = selectedCo || customCo.trim();
    if (!company) return;
    setGenerating(true);
    setGenErr("");
    const lead = leads.find(l => l.co === company) || { co: company };
    try {
      const body = await ai(
        "You are an expert B2B enterprise proposal writer. Write professional, specific, compelling proposals. No placeholders — write actual content.",
        `Write a detailed enterprise proposal for ${lead.co}.
Deal value: ${lead.val || "TBD"}. Stage: ${lead.stage || "Proposal"}. Industry: ${lead.ind || "Technology"}.
Contact: ${lead.contact || "the decision-maker"}.

Include: executive summary (2 sentences), proposed solution (3-4 sentences with specifics), key deliverables (3 bullet points), implementation timeline, and why we are the right partner. Write 4 focused paragraphs total.`,
        1800
      );
      const emailBody = await ai(
        "You are an expert sales email writer. Write concise, professional emails.",
        `Write a short email (under 90 words) to send alongside the proposal to ${lead.contact || "the decision-maker"} at ${lead.co}. Reference the attached proposal, express enthusiasm, and suggest a brief call to discuss. End with a soft CTA.`
      );
      setProposals(p => [{
        id: nextId.current++,
        title: `Enterprise Proposal — ${lead.co}`,
        meta: `Generated just now · ${lead.contact || "Contact"} · ${lead.val || "TBD"}`,
        body,
        emailBody,
        hasEmail: true,
      }, ...p]);
      setShowGen(false);
      setSelectedCo("");
      setCustomCo("");
    } catch (err) {
      setGenErr(err.message);
    }
    setGenerating(false);
  };

  const copyText = (text, id) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const download = (title, body) => {
    const blob = new Blob([body], { type: "text/plain" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href = url;
    a.download = `${title.replace(/[^a-z0-9]/gi, "_")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const deleteProposal = (id) => setProposals(p => p.filter(x => x.id !== id));

  return (
    <div className="rp-fade">
      {emailModal && (
        <div className="rp-email-modal" onClick={() => setEmailModal(null)}>
          <div className="rp-email-modal-inner" onClick={e => e.stopPropagation()}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"14px 18px",borderBottom:"1px solid var(--border)"}}>
              <div style={{fontFamily:"var(--ff-display)",fontSize:14,fontWeight:700}}>Email Draft</div>
              <div style={{display:"flex",gap:8}}>
                <button className="rp-btn btn-ghost" style={{fontSize:11,padding:"4px 9px"}} onClick={() => copyText(emailModal, "email-modal")}>
                  {copied === "email-modal" ? "✓ Copied" : "⎘ Copy"}
                </button>
                <button className="rp-btn btn-ghost" style={{fontSize:11,padding:"4px 9px"}} onClick={() => setEmailModal(null)}>✕ Close</button>
              </div>
            </div>
            <pre style={{padding:"16px 18px",whiteSpace:"pre-wrap",fontFamily:"var(--ff-body)",fontSize:13,lineHeight:1.65,color:"var(--text)",margin:0}}>{emailModal}</pre>
          </div>
        </div>
      )}

      <div style={{display:"flex",gap:10,marginBottom:showGen?0:18,alignItems:"center"}}>
        <button className="rp-btn btn-sky" onClick={() => setShowGen(s => !s)} disabled={generating}>
          ✦ Generate Proposal
        </button>
        <span style={{marginLeft:"auto"}} className="rp-chip chip-violet">{proposals.length} proposals</span>
      </div>

      {showGen && (
        <div className="rp-gen-bar" style={{marginTop:12}}>
          {!hasKey() && <NoKeyWarning />}
          <select className="rp-select" value={selectedCo} onChange={e => { setSelectedCo(e.target.value); setCustomCo(""); }}>
            <option value="">— Select a lead —</option>
            {leads.map(l => <option key={l.co} value={l.co}>{l.co} ({l.val})</option>)}
            <option value="__custom">Custom company…</option>
          </select>
          {selectedCo === "__custom" && (
            <input
              className="rp-chat-input" style={{flex:1,maxWidth:220}}
              placeholder="Company name"
              value={customCo} onChange={e => setCustomCo(e.target.value)}
            />
          )}
          <button className="rp-btn btn-sky" onClick={generate}
            disabled={generating || (!selectedCo && !customCo.trim()) || selectedCo === "__custom" && !customCo.trim()}>
            {generating ? <><Spinner /> Generating…</> : "Generate →"}
          </button>
          <button className="rp-btn btn-ghost" onClick={() => { setShowGen(false); setGenErr(""); }}>Cancel</button>
          {genErr && <span style={{fontSize:11,color:"var(--rose)"}}>{genErr}</span>}
        </div>
      )}

      <div style={{marginTop: showGen ? 14 : 0}}>
        {proposals.map(p => (
          <div key={p.id} className="rp-prop">
            <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:12}}>
              <div>
                <div className="rp-prop-title">{p.title}</div>
                <div className="rp-prop-meta">{p.meta}</div>
              </div>
              {p.hasEmail && <Tag color="sky">WITH EMAIL DRAFT</Tag>}
            </div>
            <div style={{margin:"10px 0 0",fontSize:12,color:"var(--muted)",lineHeight:1.5,borderTop:"1px solid var(--border)",paddingTop:9,whiteSpace:"pre-wrap"}}>{p.body}</div>
            <div style={{marginTop:9,display:"flex",gap:7}}>
              <button className="rp-btn btn-ghost" style={{fontSize:11,padding:"4px 9px"}} onClick={() => copyText(p.body, p.id)}>
                {copied === p.id ? "✓ Copied" : "⎘ Copy"}
              </button>
              <button className="rp-btn btn-ghost" style={{fontSize:11,padding:"4px 9px"}} onClick={() => download(p.title, p.body)}>↓ Download</button>
              {p.hasEmail && p.emailBody && (
                <button className="rp-btn btn-ghost" style={{fontSize:11,padding:"4px 9px"}} onClick={() => setEmailModal(p.emailBody)}>✉ View Email</button>
              )}
              <button className="rp-btn btn-ghost" style={{fontSize:11,padding:"4px 9px",marginLeft:"auto",color:"var(--rose)"}} onClick={() => deleteProposal(p.id)}>🗑</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function FunnelPage() {
  const [domain, setDomain]     = useState("");
  const [auditing, setAuditing] = useState(false);
  const [audit, setAudit]       = useState(INITIAL_AUDIT);
  const [auditErr, setAuditErr] = useState("");

  const runAudit = async () => {
    const target = domain.trim();
    if (!target) return;
    setAuditing(true);
    setAuditErr("");
    try {
      const text = await ai(
        `You are a conversion rate optimisation expert with deep knowledge of B2B SaaS funnels.
Return ONLY valid JSON — no markdown, no text outside the JSON:
{
  "score": <integer 0-100>,
  "leaks": ["specific finding with emoji prefix 🔴/🟡 and estimated impact"],
  "trustGaps": ["specific trust issue"],
  "abTests": ["🧪 specific hypothesis with predicted uplift"],
  "ctaImprovements": ["specific CTA rewrite or improvement"]
}
Each array should have 2-4 items. Be specific and commercially actionable. Use realistic percentage estimates.`,
        `Analyse the conversion funnel and website for: ${target}\n\nProvide specific, realistic findings based on common B2B SaaS patterns for this type of business.`,
        1500
      );
      const parsed = parseJSON(text);
      setAudit(parsed);
    } catch (err) {
      setAuditErr(err.message);
    }
    setAuditing(false);
  };

  return (
    <div className="rp-fade">
      {!hasKey() && <NoKeyWarning />}
      <div style={{display:"flex",gap:9,marginBottom:18,alignItems:"center"}}>
        <input
          className="rp-chat-input" style={{maxWidth:320}}
          value={domain} onChange={e => setDomain(e.target.value)}
          onKeyDown={e => e.key === "Enter" && runAudit()}
          placeholder="Website URL or product description…"
        />
        <button className="rp-btn btn-sky" onClick={runAudit} disabled={auditing || !domain.trim()}>
          {auditing ? <><Spinner /> Auditing…</> : "⌥ Run Audit"}
        </button>
        <span style={{marginLeft:"auto"}} className="rp-chip chip-amber">Score: {audit.score}/100</span>
      </div>
      {auditErr && <div className="rp-err">{auditErr}</div>}
      <div className="g2">
        <div>
          <Card style={{marginBottom:13}}>
            <CardTitle>Conversion Leaks</CardTitle>
            {audit.leaks.map(t => <div key={t} className="rp-fi">{t}</div>)}
          </Card>
          <Card>
            <CardTitle>Trust Gaps</CardTitle>
            {audit.trustGaps.map(t => <div key={t} className="rp-fi">{t}</div>)}
          </Card>
        </div>
        <div>
          <Card style={{marginBottom:13}}>
            <CardTitle>A/B Test Hypotheses</CardTitle>
            {audit.abTests.map(t => <div key={t} className="rp-fi">{t}</div>)}
          </Card>
          <Card>
            <CardTitle>CTA Improvements</CardTitle>
            {audit.ctaImprovements.map(t => <div key={t} className="rp-fi">{t}</div>)}
          </Card>
        </div>
      </div>
    </div>
  );
}

function ReportsPage({ leads }) {
  const [reports, setReports]     = useState(INITIAL_REPORTS);
  const [generating, setGenerating] = useState(false);
  const [genErr, setGenErr]         = useState("");
  const [copied, setCopied]         = useState(null);
  const nextId = useRef(200);

  const generate = async () => {
    setGenerating(true);
    setGenErr("");
    try {
      const summary = leads.length
        ? leads.map(l => `${l.co}: ${l.val}, ${l.stage}, score ${l.score}`).join("\n")
        : "No pipeline data available.";
      const text = await ai(
        `You are a revenue reporting expert for a B2B SaaS company.
Return ONLY valid JSON — no markdown, no text outside the JSON:
{
  "title": "Q2 2025 Revenue Performance",
  "wins": ["specific win 1", "specific win 2", "specific win 3"],
  "risks": ["specific risk 1", "specific risk 2", "specific risk 3"],
  "summary": "2-sentence executive summary with specific numbers and a clear Q3 priority"
}`,
        `Pipeline data:\n${summary}\n\nGenerate a quarterly revenue performance report based on this data.`,
        1200
      );
      const parsed = parseJSON(text);
      setReports(r => [{ id: nextId.current++, generated: "Just now", ...parsed }, ...r]);
    } catch (err) {
      setGenErr(err.message);
    }
    setGenerating(false);
  };

  const copyReport = (report) => {
    const text = `${report.title}\n\nKey Wins:\n${report.wins.map(w => `• ${w}`).join("\n")}\n\nRisks:\n${report.risks.map(r => `• ${r}`).join("\n")}\n\nExecutive Summary:\n${report.summary}`;
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(report.id);
    setTimeout(() => setCopied(null), 2000);
  };

  const deleteReport = (id) => setReports(r => r.filter(x => x.id !== id));

  return (
    <div className="rp-fade">
      {!hasKey() && <NoKeyWarning />}
      <div style={{display:"flex",gap:10,marginBottom:18,alignItems:"center"}}>
        <button className="rp-btn btn-sky" onClick={generate} disabled={generating}>
          {generating ? <><Spinner /> Generating…</> : "◑ Generate Report"}
        </button>
        <span style={{marginLeft:"auto"}} className="rp-chip chip-violet">{reports.length} report{reports.length !== 1 ? "s" : ""}</span>
      </div>
      {genErr && <div className="rp-err">{genErr}</div>}
      {reports.map(report => (
        <Card key={report.id} style={{borderColor:"rgba(139,92,246,.2)",marginBottom:14}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:15}}>
            <div>
              <div style={{fontFamily:"var(--ff-display)",fontSize:15,fontWeight:700}}>{report.title}</div>
              <div style={{fontSize:11,color:"var(--muted)",marginTop:3}}>Generated {report.generated}</div>
            </div>
            <div style={{display:"flex",gap:7}}>
              <button className="rp-btn btn-ghost" style={{fontSize:11,padding:"4px 9px"}} onClick={() => copyReport(report)}>
                {copied === report.id ? "✓ Copied" : "⎘ Copy"}
              </button>
              <button className="rp-btn btn-ghost" style={{fontSize:11,padding:"4px 9px",color:"var(--rose)"}} onClick={() => deleteReport(report.id)}>🗑</button>
            </div>
          </div>
          <div className="g2" style={{marginBottom:13}}>
            <div>
              <div style={{fontSize:10,color:"var(--muted)",textTransform:"uppercase",letterSpacing:".06em",marginBottom:7,display:"flex",alignItems:"center",gap:5}}><span style={{color:"var(--emerald)"}}>●</span> Key Wins</div>
              {report.wins.map(t => <div key={t} style={{fontSize:12,color:"var(--muted)",marginBottom:4}}>• {t}</div>)}
            </div>
            <div>
              <div style={{fontSize:10,color:"var(--muted)",textTransform:"uppercase",letterSpacing:".06em",marginBottom:7,display:"flex",alignItems:"center",gap:5}}><span style={{color:"var(--rose)"}}>●</span> Risks</div>
              {report.risks.map(t => <div key={t} style={{fontSize:12,color:"var(--muted)",marginBottom:4}}>• {t}</div>)}
            </div>
          </div>
          <div style={{padding:"11px 13px",background:"rgba(139,92,246,.06)",border:"1px solid rgba(139,92,246,.15)",borderRadius:8,fontSize:12,color:"#a78bfa"}}>
            <strong style={{fontFamily:"var(--ff-display)"}}>Executive Summary:</strong> {report.summary}
          </div>
        </Card>
      ))}
    </div>
  );
}

function DecisionsPage({ leads }) {
  const [decisions, setDecisions]   = useState(INITIAL_DECISIONS);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshErr, setRefreshErr] = useState("");

  const refresh = async () => {
    setRefreshing(true);
    setRefreshErr("");
    try {
      const summary = leads.length
        ? leads.map(l => `${l.co}: ${l.val}, ${l.stage}, score ${l.score}, priority ${l.pri}`).join("\n")
        : "No pipeline data — use general B2B SaaS revenue strategy.";
      const text = await ai(
        `You are an AI revenue strategist. Analyse the pipeline and return ONLY a valid JSON array of exactly 4 strategic decisions.
Each object: { "rank": <1-4>, "type": "PRIORITISE|QUICK WIN|ADVANCE|REVIVE", "typeColor": <css color>, "bc": <css rgba border>, "title": <action title under 8 words>, "ev": <"£XXK">, "evColor": <"var(--emerald)" or "var(--amber)">, "rationale": <1-2 sentences> }
typeColor/bc: PRIORITISE→"var(--rose)"/"rgba(244,63,94,.18)", QUICK WIN→"var(--emerald)"/"rgba(16,185,129,.15)", ADVANCE→"#a78bfa"/"rgba(139,92,246,.15)", REVIVE→"var(--amber)"/"rgba(245,158,11,.15)".
Rank by expected value impact. Be specific about company names and amounts from the pipeline.`,
        `Pipeline:\n${summary}`,
        1200
      );
      setDecisions(parseJSON(text));
    } catch (err) {
      setRefreshErr(err.message);
    }
    setRefreshing(false);
  };

  return (
    <div className="rp-fade">
      {!hasKey() && <NoKeyWarning />}
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:18}}>
        <div style={{fontSize:12,color:"var(--muted)"}}>AI-ranked strategic decisions based on current pipeline</div>
        <button className="rp-btn btn-ghost" style={{fontSize:12}} onClick={refresh} disabled={refreshing}>
          {refreshing ? <><Spinner /> Analysing…</> : "↻ Refresh Analysis"}
        </button>
      </div>
      {refreshErr && <div className="rp-err">{refreshErr}</div>}
      <div className="g2">
        {[decisions.slice(0, 2), decisions.slice(2, 4)].map((col, ci) => (
          <div key={ci}>
            {col.map(d => (
              <div key={d.title} className="rp-dc" style={{borderColor:d.bc}}>
                <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:12,marginBottom:8}}>
                  <div>
                    <div style={{fontSize:10,fontWeight:600,color:d.typeColor,letterSpacing:".06em",marginBottom:4}}>{d.rank} · {d.type}</div>
                    <div style={{fontFamily:"var(--ff-display)",fontSize:14,fontWeight:700}}>{d.title}</div>
                  </div>
                  <div style={{textAlign:"right",flexShrink:0}}>
                    <div style={{fontFamily:"var(--ff-mono)",fontSize:18,fontWeight:700,color:d.evColor}}>{d.ev}</div>
                    <div style={{fontSize:10,color:"var(--muted)"}}>expected value</div>
                  </div>
                </div>
                <div style={{fontSize:12,color:"var(--muted)",lineHeight:1.5}}>{d.rationale}</div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function RevOsPage({ leads, setLeads }) {
  const [tab, setTab] = useState("overview");
  const [messages, setMessages] = useState([
    { role:"ai", text:"Hey — I've analysed your pipeline. Ask me anything about your deals, what to prioritise, or how to hit your targets." },
  ]);
  const [input, setInput]           = useState("");
  const [typing, setTyping]         = useState(false);
  const [analysisRunning, setAnalysisRunning] = useState(false);
  const [analysisText, setAnalysisText]       = useState(null);
  const [csvInput, setCsvInput]     = useState(`Company,Contact,Deal Value,Stage,Industry\nFinbridge Capital,Marcus Webb,240000,Negotiation,Finance\nSynthex Labs,Priya Nair,185000,Proposal,Tech & SaaS`);
  const [scoring, setScoring]       = useState(false);
  const [scoreErr, setScoreErr]     = useState("");
  const chatRef = useRef(null);

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [messages, typing]);

  const pipelineCtx = () =>
    leads.length
      ? leads.slice(0, 10).map(l => `${l.co}: ${l.val}, ${l.stage}, score ${l.score}`).join("; ")
      : "No pipeline data loaded yet.";

  const sendMsg = async () => {
    const val = input.trim();
    if (!val) return;
    setMessages(m => [...m, { role:"user", text:val }]);
    setInput("");
    setTyping(true);
    try {
      const reply = await ai(
        `You are RevPilot AI, an expert revenue operations copilot. Be concise (2-4 sentences), specific, and commercially actionable. Current pipeline: ${pipelineCtx()}.`,
        val
      );
      setMessages(m => [...m, { role:"ai", text:reply }]);
    } catch (e) {
      setMessages(m => [...m, { role:"ai", text:`⚠ ${e.message}` }]);
    }
    setTyping(false);
  };

  const runAnalysis = async () => {
    setAnalysisRunning(true);
    setAnalysisText(null);
    try {
      const text = await ai(
        "You are a revenue operations analyst. Give a concise pipeline health summary in 2-3 sentences. Include specific numbers, biggest risk, and single highest-impact action.",
        `Pipeline: ${pipelineCtx()}`
      );
      setAnalysisText(text);
    } catch (e) {
      setAnalysisText(`⚠ ${e.message}`);
    }
    setAnalysisRunning(false);
  };

  const uploadAndScore = async () => {
    if (!csvInput.trim()) return;
    setScoring(true);
    setScoreErr("");
    try {
      const scored = await scoreLeadsFromCSV(csvInput);
      setLeads(scored);
      setTab("overview");
    } catch (err) {
      setScoreErr(err.message);
    }
    setScoring(false);
  };

  const totalEV   = leads.reduce((s, l) => s + parseVal(l.val), 0);
  const weightedEV = leads.reduce((s, l) => s + parseVal(l.val) * l.score / 100, 0);
  const target     = totalEV > 0 ? Math.round((weightedEV / totalEV) * 100) : 0;

  const TABS = [["overview","◈ Overview"],["intel","✦ AI Intel"],["deals","⊶ Deals"],["upload","⬆ Upload"]];

  return (
    <div className="rp-fade">
      <div className="rp-tab-row">
        {TABS.map(([id,label]) => (
          <button key={id} className={`rp-tab${tab===id?" active":""}`} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>

      {tab === "overview" && (
        <div>
          <div className="g3">
            <Stat label="Total Pipeline" value={fmtVal(totalEV)} sub={`Across ${leads.length} active deals`} valueColor="var(--sky)" />
            <Stat label="Weighted EV" value={fmtVal(weightedEV)} sub="Score-adjusted expected value" subColor="var(--emerald)" />
            <div className="rp-stat">
              <div className="rp-stat-label">Pipeline Confidence</div>
              <div className="rp-stat-val">{target}<span style={{fontSize:13,color:"var(--muted)"}}>%</span></div>
              <div style={{marginTop:8}}><div className="rp-bar-wrap"><div className="rp-bar-fill" style={{width:`${target}%`,background:"linear-gradient(90deg,var(--sky),var(--violet))"}}/></div></div>
            </div>
          </div>
          <div className="g2">
            <Card>
              <CardTitle>Pipeline by Stage</CardTitle>
              {(() => {
                const stages = ["PROSPECT","QUALIFY","PROPOSAL","NEGOTIATION"];
                const stageTotals = stages.map(s => ({
                  label: s,
                  val: leads.filter(l => l.stage?.toUpperCase().startsWith(s.slice(0,4))).reduce((sum,l)=>sum+parseVal(l.val),0)
                }));
                const max = Math.max(...stageTotals.map(s=>s.val), 1);
                return (
                  <div className="rp-barchart" style={{marginTop:8}}>
                    {stageTotals.map(({label,val},i) => (
                      <div key={label} className="rp-bc-col">
                        <div className="rp-bc-val">{fmtVal(val)}</div>
                        <div className="rp-bc-bar" style={{height: Math.max(8, Math.round((val/max)*84)), background:`rgba(14,165,233,${0.25+(i+1)*0.15})`}}/>
                        <div className="rp-bc-label">{label.slice(0,7)}</div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </Card>
            <Card>
              <CardTitle>Priority Actions</CardTitle>
              {leads.filter(l=>l.pri==="URGENT"||l.pri==="HIGH").slice(0,4).map(l => (
                <div key={l.co} style={{display:"flex",alignItems:"flex-start",gap:9,fontSize:12,marginBottom:8}}>
                  <span style={{color:l.priColor==="rose"?"var(--rose)":l.priColor==="sky"?"var(--sky)":"var(--amber)",flexShrink:0,marginTop:2}}>●</span>
                  <div><strong>{l.co}</strong> — {l.stage} stage, score {l.score}. {l.score>=80?"Push to close.":"Advance to next stage."}</div>
                </div>
              ))}
              {leads.filter(l=>l.pri==="URGENT"||l.pri==="HIGH").length === 0 && (
                <p style={{fontSize:12,color:"var(--muted)"}}>No urgent items — pipeline is in good shape.</p>
              )}
            </Card>
          </div>
        </div>
      )}

      {tab === "intel" && (
        <div className="g2">
          <Card style={{borderColor:"rgba(139,92,246,.2)"}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:13}}>
              <CardTitle>Pipeline Intelligence</CardTitle>
              <button className="rp-btn btn-ghost" style={{fontSize:11,padding:"4px 9px"}} onClick={runAnalysis} disabled={analysisRunning}>
                {analysisRunning ? <><Spinner /> Analysing…</> : "↻ Analyse"}
              </button>
            </div>
            {!hasKey() && <NoKeyWarning />}
            {analysisRunning && (
              <div style={{display:"flex",alignItems:"center",gap:8,color:"var(--muted)",fontSize:13}}>
                <div className="rp-typing"><span/><span/><span/></div> Analysing pipeline…
              </div>
            )}
            {!analysisRunning && analysisText && (
              <div style={{padding:"10px 13px",background:"var(--violet-dim)",border:"1px solid rgba(139,92,246,.2)",borderRadius:8,color:"#c4b5fd",fontSize:13,lineHeight:1.6}}>
                <strong style={{color:"#a78bfa"}}>Analysis:</strong> {analysisText}
              </div>
            )}
            {!analysisRunning && !analysisText && (
              <div>
                <div style={{marginBottom:10,padding:"10px 13px",background:"var(--violet-dim)",border:"1px solid rgba(139,92,246,.2)",borderRadius:8,color:"#c4b5fd",fontSize:13}}>
                  <strong style={{color:"#a78bfa"}}>Ready:</strong> Click Analyse for a live AI assessment of your pipeline health, risks, and highest-impact actions.
                </div>
              </div>
            )}
          </Card>
          <div>
            <Card>
              <CardTitle>Ask Rev OS</CardTitle>
              {!hasKey() && <NoKeyWarning />}
              <div className="rp-chat-box" ref={chatRef}>
                {messages.map((m, i) => (
                  <div key={i} className={`rp-msg${m.role==="user"?" rp-msg-user":""}`}>
                    <div className={`rp-avatar ${m.role==="ai"?"av-ai":"av-user"}`}>{m.role==="ai"?"✦":"U"}</div>
                    <div className={`rp-bubble ${m.role==="ai"?"bubble-ai":"bubble-user"}`}>{m.text}</div>
                  </div>
                ))}
                {typing && (
                  <div className="rp-msg">
                    <div className="rp-avatar av-ai">✦</div>
                    <div className="rp-bubble bubble-ai"><div className="rp-typing"><span/><span/><span/></div></div>
                  </div>
                )}
              </div>
              <div style={{display:"flex",gap:9,marginTop:11}}>
                <input className="rp-chat-input" value={input} placeholder="Ask about your pipeline…"
                  onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&!typing&&sendMsg()} />
                <button className="rp-btn btn-sky" onClick={sendMsg} disabled={typing || !input.trim()}>→</button>
              </div>
            </Card>
          </div>
        </div>
      )}

      {tab === "deals" && (
        <Card>
          {leads.length === 0
            ? <p style={{fontSize:12,color:"var(--muted)",textAlign:"center",padding:24}}>No deals loaded. Use the Upload tab to import pipeline data.</p>
            : (
              <table className="rp-table">
                <thead><tr><th>Company</th><th>Value</th><th>Stage</th><th>Close %</th><th>Priority</th><th>Score</th></tr></thead>
                <tbody>
                  {leads.map(l => (
                    <tr key={l.co}>
                      <td><strong>{l.co}</strong></td>
                      <td style={{color:"var(--emerald)",fontFamily:"var(--ff-mono)"}}>{l.val}</td>
                      <td><Tag color={l.stageColor}>{l.stage}</Tag></td>
                      <td style={{fontFamily:"var(--ff-mono)",color:l.score>=60?"var(--sky)":"var(--muted)"}}>{l.score}%</td>
                      <td><Tag color={l.priColor}>{l.pri}</Tag></td>
                      <td><ScoreBar pct={l.score} color={l.score>=70?"var(--sky)":l.score>=50?"var(--amber)":"var(--rose)"} width={48}/></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          }
        </Card>
      )}

      {tab === "upload" && (
        <Card style={{maxWidth:580}}>
          <CardTitle>Import Deal CSV</CardTitle>
          {!hasKey() && <NoKeyWarning />}
          <textarea className="rp-upload-area" value={csvInput} onChange={e => setCsvInput(e.target.value)} />
          <div style={{marginTop:11,display:"flex",gap:9,alignItems:"center"}}>
            <button className="rp-btn btn-sky" onClick={uploadAndScore} disabled={scoring || !csvInput.trim()}>
              {scoring ? <><Spinner /> Scoring leads…</> : "⬆ Upload & Score"}
            </button>
            <button className="rp-btn btn-ghost" onClick={() => setCsvInput("")}>🗑 Clear</button>
          </div>
          {scoreErr && <div className="rp-err">{scoreErr}</div>}
          <div style={{marginTop:13,padding:"9px 12px",background:"rgba(14,165,233,.06)",border:"1px solid rgba(14,165,233,.15)",borderRadius:8,fontSize:12,color:"var(--muted)"}}>
            Accepts flexible headers — <span style={{color:"var(--sky)",fontFamily:"var(--ff-mono)"}}>company/account/organisation</span>, <span style={{color:"var(--sky)",fontFamily:"var(--ff-mono)"}}>deal value/ARR/budget</span>. Claude scores and prioritises each lead automatically.
          </div>
        </Card>
      )}
    </div>
  );
}

// ── Shell ──────────────────────────────────────────────────────────────────────

const CORE_NAV = [
  { id:"dashboard", label:"Dashboard"  },
  { id:"pipeline",  label:"Pipeline"   },
  { id:"leads",     label:"Leads"      },
  { id:"relay",     label:"Relay"      },
  { id:"revos",     label:"Revenue OS" },
];
const TOOLS_NAV = [
  { id:"proposals", label:"Proposals" },
];
const INSIGHTS_NAV = [
  { id:"decisions",  label:"Decisions"    },
  { id:"funnel",     label:"Funnel Audit"  },
  { id:"rivalintel", label:"Rival Intel"   },
];
const REPORTING_NAV = [
  { id:"reports", label:"Reports" },
];
const SYSTEM_NAV = [
  { id:"settings",     icon:"⊛", label:"Settings",    disabled:true },
  { id:"integrations",            label:"Integrations", disabled:true },
  { id:"team",                    label:"Team",          disabled:true },
];

const PAGE_TITLES = {
  dashboard:"Dashboard", pipeline:"Pipeline", leads:"Leads", relay:"Relay",
  proposals:"Proposals", funnel:"Funnel Audit", reports:"Revenue Reports",
  decisions:"Decision Intelligence", revos:"Revenue OS", rivalintel:"Rival Intel",
};

export default function RevPilotPreview() {
  const [page, setPage]     = useState("revos");
  const [leads, setLeads]   = useState(INITIAL_LEADS);
  const [collapsed, setCollapsed] = useState({ tools: true, insights: true, reporting: true });
  const toggle = key => setCollapsed(s => ({ ...s, [key]: !s[key] }));

  const totalEV = leads.reduce((s, l) => s + parseVal(l.val), 0);

  const pageContent = {
    dashboard:  <DashboardPage  leads={leads} />,
    pipeline:   <PipelinePage   leads={leads} setLeads={setLeads} />,
    leads:      <LeadsPage      leads={leads} />,
    relay:      <RelayPage />,
    proposals:  <ProposalsPage  leads={leads} />,
    funnel:     <FunnelPage />,
    reports:    <ReportsPage    leads={leads} />,
    decisions:  <DecisionsPage  leads={leads} />,
    revos:      <RevOsPage      leads={leads} setLeads={setLeads} />,
    rivalintel: <RivalIntelPage />,
  };

  const renderNav = items => items.map(n => (
    <button key={n.id}
      className={`rp-nav-item${page===n.id?" active":""}${n.disabled?" rp-nav-disabled":""}`}
      onClick={() => !n.disabled && setPage(n.id)}>
      {n.icon && <span className="rp-nav-icon">{n.icon}</span>}
      {n.label}
    </button>
  ));

  return (
    <>
      <style>{css}</style>
      <div className="rp-root">
        <div className="rp-sidebar">
          <div className="rp-logo">
            <div className="rp-logo-icon">⚡</div>
            Rev<span style={{color:"var(--sky)"}}>Pilot</span>
          </div>

          <div style={{flex:1,overflowY:"auto"}}>
            <div>
              <span className="rp-nav-group-label">Core</span>
              <nav className="rp-nav">{renderNav(CORE_NAV)}</nav>
            </div>
            <div className="rp-nav-sep" />
            <div>
              <button className="rp-nav-group-toggle" onClick={() => toggle("tools")}>
                <span className="rp-nav-group-label-inline">Tools</span>
                <span className="rp-nav-group-caret">{collapsed.tools ? "›" : "⌄"}</span>
              </button>
              {!collapsed.tools && <nav className="rp-nav">{renderNav(TOOLS_NAV)}</nav>}
            </div>
            <div className="rp-nav-sep" />
            <div>
              <button className="rp-nav-group-toggle" onClick={() => toggle("insights")}>
                <span className="rp-nav-group-label-inline">Insights</span>
                <span className="rp-nav-group-caret">{collapsed.insights ? "›" : "⌄"}</span>
              </button>
              {!collapsed.insights && <nav className="rp-nav">{renderNav(INSIGHTS_NAV)}</nav>}
            </div>
            <div className="rp-nav-sep" />
            <div>
              <button className="rp-nav-group-toggle" onClick={() => toggle("reporting")}>
                <span className="rp-nav-group-label-inline">Reporting</span>
                <span className="rp-nav-group-caret">{collapsed.reporting ? "›" : "⌄"}</span>
              </button>
              {!collapsed.reporting && <nav className="rp-nav">{renderNav(REPORTING_NAV)}</nav>}
            </div>
            <div className="rp-nav-sep" />
            <div>
              <span className="rp-nav-group-label">System</span>
              <nav className="rp-nav">{renderNav(SYSTEM_NAV)}</nav>
            </div>
          </div>

          <div className="rp-sidebar-footer">
            <div className="rp-ai-badge">
              <div className="rp-ai-dot" />
              <div>
                <div style={{fontWeight:600,fontSize:11}}>Claude Active</div>
                <div style={{color:"rgba(167,139,250,.55)",marginTop:1,fontSize:10}}>AI copilot ready</div>
              </div>
            </div>
          </div>
        </div>

        <div className="rp-main">
          <div className="rp-topbar">
            <div className="rp-page-title">{PAGE_TITLES[page]}</div>
            <div className="rp-chips">
              <span className="rp-chip chip-emerald">● Live</span>
              <span className="rp-chip chip-sky">{fmtVal(totalEV)} Pipeline</span>
              <span className="rp-chip chip-violet">✦ AI On</span>
            </div>
          </div>
          <div className={`rp-content${page==="relay"?" rp-relay-panel":""}`}>
            {pageContent[page]}
          </div>
        </div>
      </div>
    </>
  );
}
