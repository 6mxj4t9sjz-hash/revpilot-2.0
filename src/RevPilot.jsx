import { useState, useRef, useEffect } from "react";
import RivalIntelPage from "./RivalIntel.jsx";
import RelayPage from "./components/Relay.jsx";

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

  /* ── sidebar ── */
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

  /* ── main ── */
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

  /* ── content ── */
  .rp-content { flex: 1; overflow-y: auto; padding: 22px 26px; scrollbar-width: thin; scrollbar-color: var(--border2) transparent; }
  .rp-content::-webkit-scrollbar { width: 5px; }
  .rp-content::-webkit-scrollbar-thumb { background: var(--border2); border-radius: 99px; }

  /* ── fade in ── */
  @keyframes rp-fade { from{opacity:0;transform:translateY(7px)} to{opacity:1;transform:none} }
  .rp-fade { animation: rp-fade .22s ease; }

  /* ── card ── */
  .rp-card {
    background: rgba(255,255,255,.025); border: 1px solid var(--border);
    border-radius: 12px; padding: 18px 20px;
  }
  .rp-card-title {
    font-family: var(--ff-display); font-size: 11px; font-weight: 600;
    color: var(--muted); text-transform: uppercase; letter-spacing: .08em; margin-bottom: 13px;
  }

  /* ── grids ── */
  .g4 { display: grid; grid-template-columns: repeat(4,1fr); gap: 13px; margin-bottom: 18px; }
  .g3 { display: grid; grid-template-columns: repeat(3,1fr); gap: 13px; margin-bottom: 18px; }
  .g2 { display: grid; grid-template-columns: 1fr 1fr; gap: 13px; margin-bottom: 18px; }

  /* ── stat ── */
  .rp-stat { background: rgba(255,255,255,.025); border: 1px solid var(--border); border-radius: 12px; padding: 16px 18px; }
  .rp-stat-label { font-size: 10px; color: var(--muted); text-transform: uppercase; letter-spacing: .06em; margin-bottom: 7px; }
  .rp-stat-val { font-family: var(--ff-display); font-size: 25px; font-weight: 800; letter-spacing: -.03em; margin-bottom: 3px; }
  .rp-stat-sub { font-size: 11px; color: var(--muted); }
  .up { color: var(--emerald); } .down { color: var(--rose); }

  /* ── score bar ── */
  .rp-bar-wrap { height: 4px; background: rgba(255,255,255,.08); border-radius: 99px; overflow: hidden; }
  .rp-bar-fill { height: 100%; border-radius: 99px; }

  /* ── table ── */
  .rp-table { width: 100%; border-collapse: collapse; font-size: 13px; }
  .rp-table thead th { text-align: left; padding: 7px 11px; color: var(--dim); font-weight: 500; font-size: 10px; text-transform: uppercase; letter-spacing: .06em; border-bottom: 1px solid var(--border); }
  .rp-table tbody tr { border-bottom: 1px solid var(--border); transition: background .1s; }
  .rp-table tbody tr:last-child { border-bottom: none; }
  .rp-table tbody tr:hover { background: rgba(255,255,255,.02); }
  .rp-table tbody td { padding: 9px 11px; vertical-align: middle; }

  /* ── tag ── */
  .rp-tag { display: inline-block; padding: 2px 7px; border-radius: 4px; font-size: 10px; font-weight: 600; font-family: var(--ff-mono); letter-spacing: .04em; }

  /* ── btn ── */
  .rp-btn {
    display: inline-flex; align-items: center; gap: 5px;
    padding: 7px 14px; border-radius: 8px; font-size: 13px; font-weight: 500;
    cursor: pointer; border: none; font-family: var(--ff-body); transition: all .15s;
  }
  .btn-sky { background: var(--sky); color: #fff; }
  .btn-sky:hover { background: #38bdf8; }
  .btn-ghost { background: rgba(255,255,255,.05); color: var(--muted); border: 1px solid var(--border2); }
  .btn-ghost:hover { background: rgba(255,255,255,.08); color: var(--text); }

  /* ── tabs ── */
  .rp-tab-row { display: flex; gap: 2px; margin-bottom: 18px; background: rgba(255,255,255,.03); border-radius: 10px; padding: 3px; width: fit-content; }
  .rp-tab { padding: 6px 14px; border-radius: 8px; font-size: 12px; font-weight: 600; cursor: pointer; border: none; background: transparent; color: var(--muted); font-family: var(--ff-body); transition: all .15s; }
  .rp-tab.active { background: rgba(255,255,255,.07); color: #fff; }

  /* ── chat ── */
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

  /* ── expand row ── */
  .rp-expand { background: rgba(14,165,233,.03); border-top: 1px solid rgba(14,165,233,.1); }
  .rp-expand td { padding: 14px 18px !important; }

  /* ── proposal card ── */
  .rp-prop { background: rgba(255,255,255,.025); border: 1px solid var(--border); border-radius: 10px; padding: 15px; cursor: pointer; transition: all .15s; margin-bottom: 9px; }
  .rp-prop:hover { border-color: var(--border2); background: rgba(255,255,255,.04); }
  .rp-prop-title { font-family: var(--ff-display); font-size: 14px; font-weight: 700; margin-bottom: 3px; }
  .rp-prop-meta { font-size: 11px; color: var(--muted); }

  /* ── funnel item ── */
  .rp-fi { background: rgba(255,255,255,.025); border: 1px solid var(--border); border-radius: 7px; padding: 9px 13px; font-size: 12px; color: var(--muted); line-height: 1.45; margin-bottom: 6px; }

  /* ── decision card ── */
  .rp-dc { background: rgba(255,255,255,.025); border: 1px solid var(--border); border-radius: 10px; padding: 15px; margin-bottom: 10px; }

  /* ── bar chart (CSS) ── */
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

  /* ── tiered sidebar sections ── */
  .rp-nav-sep { height: 1px; background: var(--border); margin: 6px 12px; }
  .rp-nav-group-label { font-size: 9px; font-weight: 700; color: var(--dim); text-transform: uppercase; letter-spacing: .12em; padding: 10px 18px 4px; display: block; }
  .rp-nav-group-toggle { display: flex; align-items: center; justify-content: space-between; width: 100%; padding: 10px 18px 4px; background: none; border: none; cursor: pointer; font-family: var(--ff-body); }
  .rp-nav-group-label-inline { font-size: 9px; font-weight: 700; color: var(--dim); text-transform: uppercase; letter-spacing: .12em; }
  .rp-nav-group-caret { font-size: 12px; color: var(--dim); transition: all .15s; }
  .rp-nav-group-toggle:hover .rp-nav-group-label-inline,
  .rp-nav-group-toggle:hover .rp-nav-group-caret { color: var(--muted); }
  .rp-nav-item.rp-nav-disabled { opacity: 0.35; cursor: not-allowed; pointer-events: none; }

  /* ── relay panel: flush, no padding ── */
  .rp-relay-panel { padding: 0 !important; }
`;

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

// ── Pages ─────────────────────────────────────────────────────────────────────

function DashboardPage() {
  return (
    <div className="rp-fade">
      <div className="g4">
        <Stat label="Pipeline EV" value="£1.24M" sub="↑ 18% vs last quarter" subColor="var(--emerald)" valueColor="var(--sky)" />
        <Stat label="Active Leads" value="47" sub="↑ 6 this week" subColor="var(--emerald)" />
        <Stat label="Avg Lead Score" value={<>63<span style={{fontSize:13,color:"var(--muted)"}}>/100</span></>} sub="Pipeline health: Good" />
        <Stat label="Missed Revenue" value="£340K" sub="4 deals stalled >30d" subColor="var(--rose)" valueColor="var(--rose)" />
      </div>
      <div className="g2">
        <Card>
          <CardTitle>Top Opportunities</CardTitle>
          <table className="rp-table">
            <thead><tr><th>Company</th><th>Value</th><th>Score</th><th>Stage</th></tr></thead>
            <tbody>
              {[
                ["Finbridge Capital","£240K",87,"NEGOTIATE","emerald"],
                ["Synthex Labs","£185K",79,"PROPOSAL","violet"],
                ["Acme Technologies","£120K",71,"QUALIFY","amber"],
                ["Orbital SaaS","£98K",58,"QUALIFY","amber"],
                ["Meridian Health","£67K",44,"PROSPECT","rose"],
              ].map(([co,val,score,stage,stageColor]) => (
                <tr key={co}>
                  <td>{co}</td>
                  <td style={{color:"var(--emerald)",fontFamily:"var(--ff-mono)"}}>{val}</td>
                  <td><ScoreBar pct={score} color={score>=70?"var(--sky)":score>=50?"var(--amber)":"var(--rose)"} /></td>
                  <td><Tag color={stageColor}>{stage}</Tag></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
        <Card>
          <CardTitle>Urgent Actions</CardTitle>
          {[
            { c:"var(--rose)",  bg:"rgba(244,63,94,.06)",  b:"rgba(244,63,94,.15)",  icon:"⚠", title:"STALLED — Finbridge Capital",  body:"No activity in 18 days. Send contract summary to Marcus Webb." },
            { c:"var(--sky)",   bg:"rgba(14,165,233,.06)", b:"rgba(14,165,233,.15)", icon:"→", title:"FOLLOW UP — Synthex Labs",       body:"Proposal sent 5d ago. Schedule a technical deep-dive call." },
            { c:"var(--emerald)",bg:"rgba(16,185,129,.06)",b:"rgba(16,185,129,.15)", icon:"✓", title:"QUICK WIN — Orbital SaaS",       body:"Expansion opportunity. Offer 3-seat add-on to existing deal." },
            { c:"var(--amber)", bg:"rgba(245,158,11,.06)", b:"rgba(245,158,11,.15)", icon:"◉", title:"REVIVE — Meridian Health",        body:"Low score but high value. Re-engage with ROI case study." },
          ].map(({ c,bg,b,icon,title,body }) => (
            <div key={title} className="rp-alert" style={{background:bg,border:`1px solid ${b}`,marginBottom:7}}>
              <div style={{fontSize:12,fontWeight:600,color:c,marginBottom:3}}>{icon} {title}</div>
              <div style={{fontSize:12,color:"var(--muted)"}}>{body}</div>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

const LEADS = [
  { co:"Finbridge Capital", contact:"Marcus Webb",  val:"£240,000", stage:"NEGOTIATION", stageColor:"emerald", ind:"Finance",    score:87, pri:"URGENT", priColor:"rose"  },
  { co:"Synthex Labs",      contact:"Priya Nair",   val:"£185,000", stage:"PROPOSAL",    stageColor:"violet",  ind:"Tech & SaaS", score:79, pri:"HIGH",   priColor:"sky"   },
  { co:"Acme Technologies", contact:"Sarah Chen",   val:"£120,000", stage:"QUALIFY",     stageColor:"amber",   ind:"Tech & SaaS", score:71, pri:"MED",    priColor:"amber" },
  { co:"Orbital SaaS",      contact:"Jonah Freed",  val:"£98,000",  stage:"QUALIFY",     stageColor:"amber",   ind:"Tech & SaaS", score:58, pri:"MED",    priColor:"amber" },
  { co:"Meridian Health",   contact:"Dr. Adaeze Obi",val:"£67,000", stage:"PROSPECT",    stageColor:"rose",    ind:"Healthcare",  score:44, pri:"LOW",    priColor:"ghost" },
];

const INSIGHTS = [
  { action:"Send contract redline summary and schedule signing call this week.", ai:"High-value FinTech deal in late stage. Procurement cycle risk — get legal aligned before month-end.", ev:"£196,800" },
  { action:"Book a technical deep-dive to address integration concerns.", ai:"SaaS company evaluating 3 vendors. Differentiate on API flexibility and onboarding speed.", ev:"£146,150" },
];

function PipelinePage() {
  const [expanded, setExpanded] = useState(null);
  return (
    <div className="rp-fade">
      <div style={{display:"flex",gap:10,marginBottom:18,alignItems:"center"}}>
        <button className="rp-btn btn-sky">⬆ Import CSV</button>
        <button className="rp-btn btn-ghost">🗑 Clear All</button>
        <div style={{marginLeft:"auto",display:"flex",gap:8}}>
          <span className="rp-chip chip-sky">47 leads</span>
          <span className="rp-chip chip-emerald">23 scoring ≥ 45</span>
        </div>
      </div>
      <Card>
        <table className="rp-table">
          <thead><tr><th>Company</th><th>Contact</th><th>Deal Value</th><th>Stage</th><th>Industry</th><th>Score</th><th>Priority</th></tr></thead>
          <tbody>
            {LEADS.map((l, i) => [
              <tr key={l.co} onClick={() => setExpanded(expanded === i ? null : i)} style={{cursor: i < 2 ? "pointer" : "default"}}>
                <td><strong>{l.co}</strong></td>
                <td style={{color:"var(--muted)"}}>{l.contact}</td>
                <td style={{color:"var(--emerald)",fontFamily:"var(--ff-mono)"}}>{l.val}</td>
                <td><Tag color={l.stageColor}>{l.stage}</Tag></td>
                <td style={{color:"var(--muted)"}}>{l.ind}</td>
                <td><ScoreBar pct={l.score} color={l.score>=70?"var(--sky)":l.score>=50?"var(--amber)":"var(--rose)"} /></td>
                <td><Tag color={l.priColor}>{l.pri}</Tag></td>
              </tr>,
              expanded === i && i < 2 && (
                <tr key={`${l.co}-exp`} className="rp-expand">
                  <td colSpan={7}>
                    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:16,fontSize:12}}>
                      <div><div style={{color:"var(--muted)",marginBottom:4}}>Next Best Action</div><div>{INSIGHTS[i].action}</div></div>
                      <div><div style={{color:"var(--muted)",marginBottom:4}}>AI Insight</div><div style={{color:"#a78bfa"}}>{INSIGHTS[i].ai}</div></div>
                      <div><div style={{color:"var(--muted)",marginBottom:4}}>Expected Value</div><div style={{color:"var(--emerald)",fontFamily:"var(--ff-mono)",fontSize:16,fontWeight:700}}>{INSIGHTS[i].ev}</div></div>
                    </div>
                  </td>
                </tr>
              )
            ])}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

function ProposalsPage() {
  return (
    <div className="rp-fade">
      <div style={{display:"flex",gap:10,marginBottom:18,alignItems:"center"}}>
        <button className="rp-btn btn-sky">✦ Generate Proposal</button>
        <span style={{marginLeft:"auto"}} className="rp-chip chip-violet">3 proposals</span>
      </div>
      {[
        { title:"Enterprise CRM Integration — Finbridge Capital", meta:"Generated 2h ago · Marcus Webb · £240,000", body:"This proposal outlines a comprehensive enterprise CRM integration designed to unify Finbridge's client data across 7 business units, reducing reconciliation overhead by an estimated 40%...", hasEmail: true, accent:"sky" },
        { title:"API Platform Proposal — Synthex Labs",           meta:"Generated yesterday · Priya Nair · £185,000",  body:"Synthex requires a developer-first integration layer supporting real-time webhook delivery, OAuth2 authentication, and enterprise-grade SLA guarantees across their microservices architecture...", hasEmail:false, accent:null },
        { title:"Data Analytics Suite — Acme Technologies",       meta:"Generated 3 days ago · Sarah Chen · £120,000", body:"A full data analytics implementation with real-time dashboards, predictive modelling, and automated reporting pipelines tailored to Acme's existing Snowflake infrastructure...", hasEmail:false, accent:null },
      ].map(p => (
        <div key={p.title} className="rp-prop" style={p.accent?{borderColor:`rgba(14,165,233,.2)`,background:`rgba(14,165,233,.04)`}:{}}>
          <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:12}}>
            <div>
              <div className="rp-prop-title">{p.title}</div>
              <div className="rp-prop-meta">{p.meta}</div>
            </div>
            {p.hasEmail && <Tag color="sky">WITH EMAIL DRAFT</Tag>}
          </div>
          <div style={{margin:"10px 0 0",fontSize:12,color:"var(--muted)",lineHeight:1.5,borderTop:"1px solid var(--border)",paddingTop:9}}>{p.body}</div>
          <div style={{marginTop:9,display:"flex",gap:7}}>
            <button className="rp-btn btn-ghost" style={{fontSize:11,padding:"4px 9px"}}>⎘ Copy</button>
            <button className="rp-btn btn-ghost" style={{fontSize:11,padding:"4px 9px"}}>↓ Download</button>
            {p.hasEmail && <button className="rp-btn btn-ghost" style={{fontSize:11,padding:"4px 9px"}}>✉ View Email</button>}
          </div>
        </div>
      ))}
    </div>
  );
}

function FunnelPage() {
  return (
    <div className="rp-fade">
      <div style={{display:"flex",gap:10,marginBottom:18,alignItems:"center"}}>
        <button className="rp-btn btn-sky">⌥ Run New Audit</button>
        <span style={{marginLeft:"auto"}} className="rp-chip chip-amber">Score: 64/100</span>
      </div>
      <div className="g2">
        <div>
          <Card style={{marginBottom:13}}>
            <CardTitle>Conversion Leaks</CardTitle>
            {["🔴 Hero CTA fold placement causes 38% drop-off on mobile — move above scroll line","🟡 Pricing page lacks urgency signals — add time-limited social proof banner","🟡 Demo form has 9 fields — reduce to 4 to increase completion by ~60%"].map(t=><div key={t} className="rp-fi">{t}</div>)}
          </Card>
          <Card>
            <CardTitle>Trust Gaps</CardTitle>
            {["No visible security badges near payment step — add SOC 2 and GDPR logos","Testimonials lack role/company specificity — replace with named case studies"].map(t=><div key={t} className="rp-fi">{t}</div>)}
          </Card>
        </div>
        <div>
          <Card style={{marginBottom:13}}>
            <CardTitle>A/B Test Hypotheses</CardTitle>
            {['🧪 Test headline: "Ship in 24h" vs "Enterprise-ready in one week"','🧪 Test sticky vs inline CTA — predicted +12% demo bookings','🧪 Remove navigation from landing page — reduces exit rate by est. 22%'].map(t=><div key={t} className="rp-fi">{t}</div>)}
          </Card>
          <Card>
            <CardTitle>CTA Improvements</CardTitle>
            {['Replace "Learn More" with "See a live demo in 2 min" — specificity drives clicks','Add micro-copy beneath CTA: "No credit card · Setup in 5 minutes"'].map(t=><div key={t} className="rp-fi">{t}</div>)}
          </Card>
        </div>
      </div>
    </div>
  );
}

function ReportsPage() {
  return (
    <div className="rp-fade">
      <div style={{display:"flex",gap:10,marginBottom:18,alignItems:"center"}}>
        <button className="rp-btn btn-sky">◑ Generate Report</button>
        <span style={{marginLeft:"auto"}} className="rp-chip chip-violet">2 reports</span>
      </div>
      <Card style={{borderColor:"rgba(139,92,246,.2)"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:15}}>
          <div>
            <div style={{fontFamily:"var(--ff-display)",fontSize:15,fontWeight:700}}>Q2 2025 Revenue Performance</div>
            <div style={{fontSize:11,color:"var(--muted)",marginTop:3}}>Generated 1 day ago</div>
          </div>
          <div style={{display:"flex",gap:7}}>
            <button className="rp-btn btn-ghost" style={{fontSize:11,padding:"4px 9px"}}>⎘ Copy</button>
            <button className="rp-btn btn-ghost" style={{fontSize:11,padding:"4px 9px"}}>🗑</button>
          </div>
        </div>
        <div className="g2" style={{marginBottom:13}}>
          <div>
            <div style={{fontSize:10,color:"var(--muted)",textTransform:"uppercase",letterSpacing:".06em",marginBottom:7,display:"flex",alignItems:"center",gap:5}}><span style={{color:"var(--emerald)"}}>●</span> Key Wins</div>
            {["Closed Finbridge at £240K, 8% above target","Pipeline grew 31% QoQ in SaaS vertical","Demo-to-proposal conversion improved to 67%"].map(t=><div key={t} style={{fontSize:12,color:"var(--muted)",marginBottom:4}}>• {t}</div>)}
          </div>
          <div>
            <div style={{fontSize:10,color:"var(--muted)",textTransform:"uppercase",letterSpacing:".06em",marginBottom:7,display:"flex",alignItems:"center",gap:5}}><span style={{color:"var(--rose)"}}>●</span> Risks</div>
            {["4 deals >60d stalled with no next step","Healthcare vertical underperforming by 28%","Average deal cycle extended by 12 days"].map(t=><div key={t} style={{fontSize:12,color:"var(--muted)",marginBottom:4}}>• {t}</div>)}
          </div>
        </div>
        <div style={{padding:"11px 13px",background:"rgba(139,92,246,.06)",border:"1px solid rgba(139,92,246,.15)",borderRadius:8,fontSize:12,color:"#a78bfa"}}>
          <strong style={{fontFamily:"var(--ff-display)"}}>Executive Summary:</strong> Strong SaaS momentum offsets healthcare drag. Q3 priority: accelerate 4 stalled enterprise deals and reactivate Meridian Health with a refreshed ROI narrative.
        </div>
      </Card>
    </div>
  );
}

function DecisionsPage() {
  const decisions = [
    { rank:1, type:"PRIORITISE", typeColor:"var(--rose)",  bc:"rgba(244,63,94,.18)",  title:"Close Finbridge Capital This Week",   ev:"£196K", evColor:"var(--emerald)", rationale:"Deal is in negotiation at 82% close probability. Every week of delay risks competitive displacement. Fast-track legal review." },
    { rank:2, type:"QUICK WIN",  typeColor:"var(--emerald)",bc:"rgba(16,185,129,.15)", title:"Expand Orbital SaaS Seat Count",       ev:"£28K",  evColor:"var(--emerald)", rationale:"Existing customer with expansion signals. Offer a 3-seat add-on with a 10% loyalty discount. Single email to close." },
    { rank:3, type:"ADVANCE",    typeColor:"#a78bfa",       bc:"rgba(139,92,246,.15)", title:"Accelerate Synthex Labs Proposal",     ev:"£146K", evColor:"var(--emerald)", rationale:"Proposal open 5 days. Book a technical call to address integration blockers before a competing vendor gains traction." },
    { rank:4, type:"REVIVE",     typeColor:"var(--amber)",  bc:"rgba(245,158,11,.15)", title:"Re-engage Meridian Health",            ev:"£29K",  evColor:"var(--amber)",   rationale:"Score is low at 44 but deal value warrants re-engagement. Send a healthcare-specific ROI case study." },
  ];
  return (
    <div className="rp-fade">
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:18}}>
        <div style={{fontSize:12,color:"var(--muted)"}}>AI-ranked strategic decisions based on current pipeline</div>
        <button className="rp-btn btn-ghost" style={{fontSize:12}}>↻ Refresh Analysis</button>
      </div>
      <div className="g2">
        {[decisions.slice(0,2), decisions.slice(2,4)].map((col, ci) => (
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

const AI_REPLIES = [
  "Finbridge is your highest-priority close this week. Their deal has been in Negotiate for 18 days — well above the 10-day benchmark. Get legal aligned today.",
  "The SaaS vertical is your strongest performer. I'd focus 60% of outreach there while reviving healthcare deals with an updated ROI case study.",
  "Your win rate improves significantly above a deal score of 70. The 5 deals scoring 55–70 right now are your best conversion opportunities.",
  "Synthex is comparing you against two competitors. Your strongest differentiator is API flexibility — lead with that in the next call, not pricing.",
  "Deals that go 14+ days without contact in Negotiate have a 40% lower close rate. You have 2 at risk — act today to protect £342K of pipeline.",
];

function RevOsPage() {
  const [tab, setTab] = useState("overview");
  const [messages, setMessages] = useState([
    { role:"ai", text:"Hey — I've analysed your pipeline. You have £2.41M across 12 deals. The biggest risk is concentration: Finbridge represents 36% of your weighted EV. Want me to suggest a diversification strategy?" },
    { role:"user", text:"Which deals should I focus on this week?" },
    { role:"ai", text:"This week: 1) Finbridge — push contract to legal today, highest EV at risk. 2) Synthex — book a technical call, they're evaluating 3 vendors. 3) Orbital upsell — one email closes £28K. That's ~£270K of actionable value in 3 moves." },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [aiReplyIdx, setAiReplyIdx] = useState(0);
  const [analysisRunning, setAnalysisRunning] = useState(false);
  const [analysisText, setAnalysisText] = useState(null);
  const chatRef = useRef(null);

  useEffect(() => { if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight; }, [messages, typing]);

  const sendMsg = () => {
    const val = input.trim();
    if (!val) return;
    setMessages(m => [...m, { role:"user", text:val }]);
    setInput("");
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setMessages(m => [...m, { role:"ai", text: AI_REPLIES[aiReplyIdx % AI_REPLIES.length] }]);
      setAiReplyIdx(i => i + 1);
    }, 1300);
  };

  const runAnalysis = () => {
    setAnalysisRunning(true);
    setAnalysisText(null);
    setTimeout(() => {
      setAnalysisRunning(false);
      setAnalysisText("Pipeline health score is 71/100. Negotiate-stage velocity up 18% this week. Finbridge + Synthex = £342K closeable this quarter. CloudStack needs an owner assigned — no next step recorded. At current velocity: on track for £650–720K, ~87% of target.");
    }, 1900);
  };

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
            <Stat label="Total Pipeline" value="£2.41M" sub="Across 12 active deals" valueColor="var(--sky)" />
            <Stat label="Weighted EV" value="£887K" sub="↑ 24% vs last month" subColor="var(--emerald)" />
            <div className="rp-stat">
              <div className="rp-stat-label">Revenue Target</div>
              <div className="rp-stat-val">73<span style={{fontSize:13,color:"var(--muted)"}}>%</span></div>
              <div style={{marginTop:8}}><div className="rp-bar-wrap"><div className="rp-bar-fill" style={{width:"73%",background:"linear-gradient(90deg,var(--sky),var(--violet))"}}/></div></div>
            </div>
          </div>
          <div className="g2">
            <Card>
              <CardTitle>Pipeline by Stage</CardTitle>
              <div className="rp-barchart" style={{marginTop:8}}>
                {[["Prospect","£340K",32],["Qualify","£520K",50],["Propose","£680K",65],["Negotiate","£870K",84]].map(([label,val,h])=>(
                  <div key={label} className="rp-bc-col">
                    <div className="rp-bc-val">{val}</div>
                    <div className="rp-bc-bar" style={{height:h,background:`rgba(14,165,233,${0.25+h/280})`}}/>
                    <div className="rp-bc-label">{label}</div>
                  </div>
                ))}
              </div>
            </Card>
            <Card>
              <CardTitle>Priority Actions</CardTitle>
              {[
                { c:"var(--rose)",    co:"Finbridge Capital",  body:"Contract stalled 18d. Escalate to legal today." },
                { c:"var(--amber)",   co:"Synthex Labs",       body:"Follow up on proposal sent 5d ago." },
                { c:"var(--sky)",     co:"CloudStack Inc",     body:"New inbound at £195K. Score and qualify by EOW." },
                { c:"var(--emerald)", co:"Orbital SaaS",       body:"Seat expansion — one email closes £28K." },
              ].map(({c,co,body}) => (
                <div key={co} style={{display:"flex",alignItems:"flex-start",gap:9,fontSize:12,marginBottom:8}}>
                  <span style={{color:c,flexShrink:0,marginTop:2}}>●</span>
                  <div><strong>{co}</strong> — {body}</div>
                </div>
              ))}
            </Card>
          </div>
        </div>
      )}

      {tab === "intel" && (
        <div className="g2">
          <Card style={{borderColor:"rgba(139,92,246,.2)"}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:13}}>
              <CardTitle>Pipeline Intelligence</CardTitle>
              <button className="rp-btn btn-ghost" style={{fontSize:11,padding:"4px 9px"}} onClick={runAnalysis}>↻ Analyse</button>
            </div>
            {analysisRunning ? (
              <div style={{display:"flex",alignItems:"center",gap:8,color:"var(--muted)",fontSize:13}}>
                <div className="rp-typing"><span/><span/><span/></div> Analysing with GPT-4o…
              </div>
            ) : analysisText ? (
              <div style={{padding:"10px 13px",background:"var(--violet-dim)",border:"1px solid rgba(139,92,246,.2)",borderRadius:8,color:"#c4b5fd",fontSize:13,lineHeight:1.6}}>
                <strong style={{color:"#a78bfa"}}>Updated:</strong> {analysisText}
              </div>
            ) : (
              <div>
                <div style={{marginBottom:10,padding:"10px 13px",background:"var(--violet-dim)",border:"1px solid rgba(139,92,246,.2)",borderRadius:8,color:"#c4b5fd",fontSize:13}}>
                  <strong style={{color:"#a78bfa"}}>Strategic Summary:</strong> Your pipeline is top-heavy — 36% of EV sits in one deal. Healthy diversification requires activating 2–3 mid-market prospects this quarter.
                </div>
                <div style={{fontSize:12,color:"var(--muted)",marginBottom:7}}><span style={{color:"var(--emerald)"}}>↑</span> SaaS vertical conversion up 14% — double down on tech outreach.</div>
                <div style={{fontSize:12,color:"var(--muted)",marginBottom:7}}><span style={{color:"var(--rose)"}}>↓</span> Negotiate-stage deals averaging 31 days — 8 above benchmark.</div>
                <div style={{fontSize:12,color:"var(--muted)"}}><span style={{color:"var(--amber)"}}>◎</span> Healthcare has 3 cold leads totalling £240K. Reactivate with ROI narrative.</div>
              </div>
            )}
          </Card>
          <div>
            <Card>
              <CardTitle>Ask Rev OS</CardTitle>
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
                <input className="rp-chat-input" value={input} placeholder="Ask about your pipeline…" onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&sendMsg()} />
                <button className="rp-btn btn-sky" onClick={sendMsg}>→</button>
              </div>
            </Card>
          </div>
        </div>
      )}

      {tab === "deals" && (
        <Card>
          <table className="rp-table">
            <thead><tr><th>Company</th><th>Value</th><th>Stage</th><th>Close %</th><th>Priority</th><th>Score</th></tr></thead>
            <tbody>
              {[
                ["Finbridge Capital","£240K","NEGOTIATE","emerald","82%","CRITICAL","rose",87],
                ["CloudStack Inc",   "£195K","QUALIFY",  "sky",   "34%","HIGH",    "sky", 55],
                ["Synthex Labs",     "£185K","PROPOSAL", "violet","65%","HIGH",    "sky", 79],
                ["Acme Technologies","£120K","QUALIFY",  "amber", "58%","MED",     "amber",71],
                ["Orbital SaaS",     "£98K", "QUALIFY",  "amber", "47%","MED",     "amber",58],
                ["Meridian Health",  "£67K", "PROSPECT", "rose",  "18%","LOW",     "ghost",44],
              ].map(([co,val,stage,sc,pct,pri,pc,score]) => (
                <tr key={co}>
                  <td><strong>{co}</strong></td>
                  <td style={{color:"var(--emerald)",fontFamily:"var(--ff-mono)"}}>{val}</td>
                  <td><Tag color={sc}>{stage}</Tag></td>
                  <td style={{fontFamily:"var(--ff-mono)",color:parseFloat(pct)>=60?"var(--sky)":"var(--muted)"}}>{pct}</td>
                  <td><Tag color={pc}>{pri}</Tag></td>
                  <td><ScoreBar pct={score} color={score>=70?"var(--sky)":score>=50?"var(--amber)":"var(--rose)"} width={48}/></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {tab === "upload" && (
        <Card style={{maxWidth:580}}>
          <CardTitle>Import Deal CSV</CardTitle>
          <textarea className="rp-upload-area" defaultValue={`Company,Contact,Deal Value,Stage,Industry\nFinbridge Capital,Marcus Webb,240000,Negotiation,Finance\nSynthex Labs,Priya Nair,185000,Proposal,Tech & SaaS`} />
          <div style={{marginTop:11,display:"flex",gap:9,alignItems:"center"}}>
            <button className="rp-btn btn-sky">⬆ Upload & Score</button>
            <button className="rp-btn btn-ghost">🗑 Clear Deals</button>
          </div>
          <div style={{marginTop:13,padding:"9px 12px",background:"rgba(14,165,233,.06)",border:"1px solid rgba(14,165,233,.15)",borderRadius:8,fontSize:12,color:"var(--muted)"}}>
            Accepts flexible headers — <span style={{color:"var(--sky)",fontFamily:"var(--ff-mono)"}}>company/account/organisation</span>, <span style={{color:"var(--sky)",fontFamily:"var(--ff-mono)"}}>deal value/ARR/budget</span>. Currency symbols stripped automatically.
          </div>
        </Card>
      )}
    </div>
  );
}

function LeadsPage() {
  return (
    <div className="rp-fade">
      <div style={{display:"flex",gap:10,marginBottom:18,alignItems:"center"}}>
        <span className="rp-chip chip-sky">47 leads</span>
        <span className="rp-chip chip-emerald">23 scoring ≥ 45</span>
        <span style={{marginLeft:"auto",fontSize:11,color:"var(--muted)"}}>
          Use <span style={{color:"var(--sky)"}}>Relay</span> to generate new leads with AI
        </span>
      </div>
      <Card>
        <table className="rp-table">
          <thead><tr><th>Company</th><th>Contact</th><th>Value</th><th>Stage</th><th>Industry</th><th>Score</th><th>Priority</th></tr></thead>
          <tbody>
            {LEADS.map(l => (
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
      </Card>
    </div>
  );
}

// ── Shell ──────────────────────────────────────────────────────────────────────

// ── Tiered nav sections ──────────────────────────────────────────────────────
const CORE_NAV = [
  { id:"dashboard", icon:"◈", label:"Dashboard"  },
  { id:"pipeline",  icon:"⊶", label:"Pipeline"   },
  { id:"leads",     icon:"⊙", label:"Leads"       },
  { id:"relay",     icon:"⇄", label:"Relay"       },
  { id:"revos",     icon:"✦", label:"Revenue OS" },
];
const TOOLS_NAV = [
  { id:"proposals", icon:"◻", label:"Proposals" },
];
const INSIGHTS_NAV = [
  { id:"decisions",  icon:"⬡", label:"Decisions"    },
  { id:"funnel",     icon:"⌥", label:"Funnel Audit"  },
  { id:"rivalintel", icon:"◎", label:"Rival Intel"   },
];
const REPORTING_NAV = [
  { id:"reports", icon:"◑", label:"Reports" },
];
const SYSTEM_NAV = [
  { id:"settings",     icon:"⊛", label:"Settings",     disabled:true },
  { id:"integrations", icon:"⊕", label:"Integrations",  disabled:true },
  { id:"team",         icon:"◐", label:"Team",           disabled:true },
];

const PAGE_TITLES = {
  dashboard:"Dashboard", pipeline:"Pipeline", leads:"Leads", relay:"Relay",
  proposals:"Proposals", funnel:"Funnel Audit", reports:"Revenue Reports",
  decisions:"Decision Intelligence", revos:"Revenue OS", rivalintel:"Rival Intel",
};
const PAGES = {
  dashboard: <DashboardPage/>, pipeline:  <PipelinePage/>,  leads:     <LeadsPage/>,
  relay:     <RelayPage/>,     proposals: <ProposalsPage/>, funnel:    <FunnelPage/>,
  reports:   <ReportsPage/>,   decisions: <DecisionsPage/>, revos:     <RevOsPage/>,
  rivalintel:<RivalIntelPage/>,
};

export default function RevPilotPreview() {
  const [page, setPage] = useState("revos");
  const [collapsed, setCollapsed] = useState({ tools: true, insights: true, reporting: true });
  const toggle = key => setCollapsed(s => ({ ...s, [key]: !s[key] }));

  const renderNav = items => items.map(n => (
    <button key={n.id}
      className={`rp-nav-item${page===n.id?" active":""}${n.disabled?" rp-nav-disabled":""}`}
      onClick={() => !n.disabled && setPage(n.id)}>
      <span className="rp-nav-icon">{n.icon}</span> {n.label}
    </button>
  ));

  return (
    <>
      <style>{css}</style>
      <div className="rp-root">
        {/* Sidebar */}
        <div className="rp-sidebar">
          <div className="rp-logo">
            <div className="rp-logo-icon">⚡</div>
            Rev<span style={{color:"var(--sky)"}}>Pilot</span>
          </div>

          {/* Scrollable nav area */}
          <div style={{flex:1,overflowY:"auto"}}>

            {/* CORE — always expanded */}
            <div>
              <span className="rp-nav-group-label">Core</span>
              <nav className="rp-nav">{renderNav(CORE_NAV)}</nav>
            </div>

            <div className="rp-nav-sep" />

            {/* TOOLS — collapsible */}
            <div>
              <button className="rp-nav-group-toggle" onClick={() => toggle("tools")}>
                <span className="rp-nav-group-label-inline">Tools</span>
                <span className="rp-nav-group-caret">{collapsed.tools ? "›" : "⌄"}</span>
              </button>
              {!collapsed.tools && <nav className="rp-nav">{renderNav(TOOLS_NAV)}</nav>}
            </div>

            <div className="rp-nav-sep" />

            {/* INSIGHTS — collapsible */}
            <div>
              <button className="rp-nav-group-toggle" onClick={() => toggle("insights")}>
                <span className="rp-nav-group-label-inline">Insights</span>
                <span className="rp-nav-group-caret">{collapsed.insights ? "›" : "⌄"}</span>
              </button>
              {!collapsed.insights && <nav className="rp-nav">{renderNav(INSIGHTS_NAV)}</nav>}
            </div>

            <div className="rp-nav-sep" />

            {/* REPORTING — collapsible */}
            <div>
              <button className="rp-nav-group-toggle" onClick={() => toggle("reporting")}>
                <span className="rp-nav-group-label-inline">Reporting</span>
                <span className="rp-nav-group-caret">{collapsed.reporting ? "›" : "⌄"}</span>
              </button>
              {!collapsed.reporting && <nav className="rp-nav">{renderNav(REPORTING_NAV)}</nav>}
            </div>

            <div className="rp-nav-sep" />

            {/* SYSTEM — placeholder items, always visible but disabled */}
            <div>
              <span className="rp-nav-group-label">System</span>
              <nav className="rp-nav">{renderNav(SYSTEM_NAV)}</nav>
            </div>

          </div>{/* end scrollable nav */}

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

        {/* Main */}
        <div className="rp-main">
          <div className="rp-topbar">
            <div className="rp-page-title">{PAGE_TITLES[page]}</div>
            <div className="rp-chips">
              <span className="rp-chip chip-emerald">● Live</span>
              <span className="rp-chip chip-sky">£2.41M Pipeline</span>
              <span className="rp-chip chip-violet">✦ AI On</span>
            </div>
          </div>
          {/* rp-relay-panel removes padding so Relay renders flush */}
          <div className={`rp-content${page==="relay"?" rp-relay-panel":""}`}>
            {PAGES[page]}
          </div>
        </div>
      </div>
    </>
  );
}
