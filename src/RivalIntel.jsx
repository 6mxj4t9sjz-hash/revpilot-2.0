import { useState, useEffect } from "react";

const RI_CSS = `
  .ri-wrap {
    --ri-bg1: rgba(255,255,255,.025);
    --ri-b0:  rgba(255,255,255,.06);
    --ri-b1:  rgba(255,255,255,.10);
    --ri-t1:  rgba(255,255,255,.55);
    --ri-t2:  rgba(255,255,255,.28);
    --ri-cyan:       #00c8ff;
    --ri-cyan2:      #0090c0;
    --ri-cyan-bg:    rgba(0,200,255,.08);
    --ri-green:      #00e09a;
    --ri-green-bg:   rgba(0,224,154,.08);
    --ri-amber:      #ffb340;
    --ri-amber-bg:   rgba(255,179,64,.08);
    --ri-red:        #ff4d6a;
    --ri-indigo:     #7c6dfa;
    --ri-indigo-bg:  rgba(124,109,250,.08);
  }

  .ri-input {
    width: 100%;
    background: rgba(255,255,255,.04);
    border: 1px solid rgba(255,255,255,.08);
    color: rgba(255,255,255,.88);
    border-radius: 6px;
    padding: 10px 13px;
    font-size: 13px;
    font-family: var(--ff-body);
    outline: none;
    transition: border-color .15s, background .15s;
  }
  .ri-input:focus       { border-color: #00c8ff; background: rgba(255,255,255,.06); }
  .ri-input::placeholder { color: rgba(255,255,255,.25); }

  @keyframes ri-spin    { to { transform: rotate(360deg); } }
  @keyframes ri-pulse   { 0%,100%{opacity:1} 50%{opacity:.35} }
  @keyframes ri-fade-up { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }

  .ri-wrap .anim-fade   { animation: ri-fade-up .35s ease both; }
  .ri-wrap .anim-fade-1 { animation: ri-fade-up .35s .05s ease both; opacity: 0; }
  .ri-wrap .anim-fade-2 { animation: ri-fade-up .35s .10s ease both; opacity: 0; }
  .ri-wrap .anim-fade-3 { animation: ri-fade-up .35s .15s ease both; opacity: 0; }
  .ri-wrap .anim-fade-4 { animation: ri-fade-up .35s .20s ease both; opacity: 0; }
  .ri-wrap .anim-fade-5 { animation: ri-fade-up .35s .25s ease both; opacity: 0; }
`;

/* ── helpers ── */
const THREAT_C = ["", "#00e09a", "#5dd490", "#ffb340", "#ff8040", "#ff4d6a"];
const THREAT_L = ["", "Minimal", "Guarded", "Moderate", "Elevated", "Critical"];
const POT_C    = { high: "#00e09a", medium: "#ffb340", low: "#8898bb" };
const PRI_C    = { immediate: "#ff4d6a", shortterm: "#ffb340", longterm: "#00c8ff" };
const PRI_L    = { immediate: "Now", shortterm: "Q2–Q3", longterm: "Long-term" };

function Badge({ color, children }) {
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", padding: "2px 9px", borderRadius: 20,
      fontSize: 11, fontWeight: 600, letterSpacing: ".04em",
      background: color + "1a", color, border: `1px solid ${color}30`, whiteSpace: "nowrap",
    }}>{children}</span>
  );
}

function RICard({ children, style, className }) {
  return (
    <div className={className} style={{
      background: "var(--ri-bg1)", border: "1px solid var(--ri-b0)",
      borderRadius: 10, padding: 20, ...style,
    }}>{children}</div>
  );
}

function RILabel({ children }) {
  return (
    <div style={{
      fontSize: 11, fontWeight: 600, letterSpacing: ".08em",
      textTransform: "uppercase", color: "var(--ri-t2)", marginBottom: 8,
    }}>{children}</div>
  );
}

function ThreatBar({ level }) {
  return (
    <div style={{ display: "flex", gap: 3, alignItems: "center" }}>
      {[1, 2, 3, 4, 5].map(n => (
        <div key={n} style={{
          width: 14, height: 5, borderRadius: 2,
          background: n <= level ? THREAT_C[level] : "var(--ri-b1)",
          transition: "background .2s",
        }} />
      ))}
    </div>
  );
}

/* ── input form (in-app, not full-page) ── */
function InputForm({ onSubmit }) {
  const [company, setCompany]   = useState("");
  const [industry, setIndustry] = useState("");
  const [comps, setComps]       = useState(["", "", ""]);
  const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY;
  const valid  = company.trim() && industry.trim() && comps.some(Boolean) && !!apiKey;
  const setComp = (i, v) => setComps(c => c.map((x, j) => j === i ? v : x));

  return (
    <div style={{ maxWidth: 540 }}>
      <p style={{ fontSize: 13, color: "var(--ri-t1)", lineHeight: 1.65, marginBottom: 22 }}>
        Enter your company and up to 3 competitors. Claude will return a full intelligence
        report — threat matrix, opportunities, and battle cards.
      </p>

      {!apiKey && (
        <div style={{
          marginBottom: 18, padding: "10px 14px", borderRadius: 8,
          background: "rgba(255,77,106,.08)", border: "1px solid rgba(255,77,106,.22)",
          fontSize: 12, color: "#ff4d6a", lineHeight: 1.6,
        }}>
          <strong>API key not configured.</strong> Add{" "}
          <code style={{ fontFamily: "var(--ff-mono)", background: "rgba(255,255,255,.06)", padding: "1px 5px", borderRadius: 3 }}>
            VITE_ANTHROPIC_API_KEY
          </code>{" "}to your{" "}
          <code style={{ fontFamily: "var(--ff-mono)", background: "rgba(255,255,255,.06)", padding: "1px 5px", borderRadius: 3 }}>
            .env
          </code>{" "}file and restart the dev server.
        </div>
      )}

      <div style={{ display: "grid", gap: 13 }}>
        <div>
          <RILabel>Your Company</RILabel>
          <input className="ri-input" value={company} onChange={e => setCompany(e.target.value)}
            placeholder="e.g. Acme Corp" autoFocus />
        </div>
        <div>
          <RILabel>Industry / Category</RILabel>
          <input className="ri-input" value={industry} onChange={e => setIndustry(e.target.value)}
            placeholder="e.g. B2B project management SaaS" />
        </div>
        <div>
          <RILabel>Competitors to Analyze (up to 3)</RILabel>
          <div style={{ display: "grid", gap: 7 }}>
            {comps.map((c, i) => (
              <input key={i} className="ri-input" value={c}
                onChange={e => setComp(i, e.target.value)}
                placeholder={`Competitor ${i + 1}${i === 0 ? " (required)" : ""}`} />
            ))}
          </div>
        </div>

        <button
          onClick={() => valid && onSubmit({ company, industry, competitors: comps.filter(Boolean) })}
          disabled={!valid}
          style={{
            marginTop: 4, padding: "12px 20px", borderRadius: 8,
            fontSize: 14, fontWeight: 600, cursor: valid ? "pointer" : "not-allowed",
            background: valid ? "linear-gradient(135deg,#0090c0,#5a50d0)" : "rgba(255,255,255,.05)",
            color: valid ? "white" : "rgba(255,255,255,.28)",
            border: `1px solid ${valid ? "rgba(0,200,255,.25)" : "rgba(255,255,255,.08)"}`,
            transition: "all .2s",
            boxShadow: valid ? "0 0 24px rgba(0,200,255,.12)" : "none",
          }}
        >
          Generate Intelligence Report →
        </button>
      </div>

      <div style={{ marginTop: 18, display: "flex", gap: 20, flexWrap: "wrap" }}>
        {["Competitor deep-dives", "Threat scoring", "Battle cards", "Market gaps"].map(f => (
          <div key={f} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--ri-t2)" }}>
            <span style={{ color: "var(--ri-green)" }}>✓</span>{f}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── inline loading (not full-page) ── */
const STEPS = [
  "Mapping competitive landscape…",
  "Analyzing competitor positioning…",
  "Identifying market opportunities…",
  "Building strategic playbook…",
  "Generating battle cards…",
];

function InlineLoading({ company }) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setStep(s => Math.min(s + 1, STEPS.length - 1)), 2400);
    return () => clearInterval(t);
  }, []);

  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "60px 0" }}>
      <div style={{ textAlign: "center", maxWidth: 360 }}>
        <div style={{
          width: 40, height: 40, margin: "0 auto 24px", borderRadius: "50%",
          border: "2px solid var(--ri-b1)", borderTop: "2px solid var(--ri-cyan)",
          animation: "ri-spin .75s linear infinite",
        }} />
        <h3 style={{ fontFamily: "var(--ff-display)", fontSize: 18, fontWeight: 700, marginBottom: 6 }}>
          Analyzing {company}
        </h3>
        <p style={{ fontSize: 13, color: "var(--ri-cyan)", marginBottom: 28, minHeight: 20 }}>{STEPS[step]}</p>
        <div style={{ display: "grid", gap: 8, textAlign: "left" }}>
          {STEPS.map((s, i) => (
            <div key={s} style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{
                width: 20, height: 20, borderRadius: "50%", flexShrink: 0,
                background: i < step ? "var(--ri-green)" : i === step ? "var(--ri-cyan)" : "var(--ri-b1)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 10, fontWeight: 700, color: "var(--bg)",
                animation: i === step ? "ri-pulse 1.2s ease infinite" : "none",
                transition: "background .3s",
              }}>{i < step ? "✓" : ""}</div>
              <span style={{ fontSize: 12, color: i <= step ? "var(--text)" : "var(--ri-t2)", transition: "color .3s" }}>{s}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── tab: overview ── */
function OverviewTab({ data, company, industry }) {
  return (
    <div style={{ display: "grid", gap: 18 }}>
      <div className="anim-fade">
        <div style={{ fontSize: 12, color: "var(--ri-t2)", marginBottom: 4, letterSpacing: ".03em" }}>
          {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })} · {industry}
        </div>
        <h2 style={{ fontFamily: "var(--ff-display)", fontSize: 20, fontWeight: 700, marginBottom: 8 }}>
          Competitive Intelligence Report
        </h2>
        <p style={{ fontSize: 13, color: "var(--ri-t1)", lineHeight: 1.65, maxWidth: 640 }}>
          {data.marketOverview?.summary}
        </p>
      </div>

      <div className="anim-fade-1" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(130px,1fr))", gap: 12 }}>
        {[
          { l: "Market Size",    v: data.marketOverview?.size || "—",      c: "var(--ri-cyan)"   },
          { l: "Growth Rate",   v: data.marketOverview?.growthRate || "—", c: "var(--ri-green)"  },
          { l: "Competitors",   v: data.competitors?.length || 0,          c: "var(--ri-amber)"  },
          { l: "Opportunities", v: data.opportunities?.length || 0,        c: "var(--ri-indigo)" },
        ].map(s => (
          <RICard key={s.l} style={{ textAlign: "center", padding: "16px 12px" }}>
            <div style={{ fontFamily: "var(--ff-display)", fontSize: 24, fontWeight: 700, color: s.c, marginBottom: 4, letterSpacing: "-.5px" }}>{s.v}</div>
            <div style={{ fontSize: 12, color: "var(--ri-t2)" }}>{s.l}</div>
          </RICard>
        ))}
      </div>

      {data.yourCompany && (
        <RICard className="anim-fade-2">
          <RILabel>Your Positioning — {company}</RILabel>
          <p style={{ fontSize: 13, color: "var(--ri-t1)", lineHeight: 1.65, marginBottom: 16 }}>
            {data.yourCompany.positioning}
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div style={{ background: "var(--bg)", borderRadius: 8, padding: "14px 16px", border: "1px solid var(--ri-b0)" }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: "var(--ri-green)", letterSpacing: ".07em", textTransform: "uppercase", marginBottom: 10 }}>Advantages</div>
              {data.yourCompany.uniqueAdvantages?.map((a, i) => (
                <div key={i} style={{ display: "flex", gap: 8, marginBottom: 7, fontSize: 13, alignItems: "flex-start" }}>
                  <span style={{ color: "var(--ri-green)", flexShrink: 0, marginTop: 1 }}>+</span>
                  <span style={{ color: "var(--ri-t1)", lineHeight: 1.45 }}>{a}</span>
                </div>
              ))}
            </div>
            <div style={{ background: "var(--bg)", borderRadius: 8, padding: "14px 16px", border: "1px solid var(--ri-b0)" }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: "var(--ri-red)", letterSpacing: ".07em", textTransform: "uppercase", marginBottom: 10 }}>Vulnerabilities</div>
              {data.yourCompany.vulnerabilities?.map((v, i) => (
                <div key={i} style={{ display: "flex", gap: 8, marginBottom: 7, fontSize: 13, alignItems: "flex-start" }}>
                  <span style={{ color: "var(--ri-red)", flexShrink: 0, marginTop: 1 }}>−</span>
                  <span style={{ color: "var(--ri-t1)", lineHeight: 1.45 }}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        </RICard>
      )}

      <RICard className="anim-fade-3">
        <RILabel>Threat Matrix</RILabel>
        <div style={{ display: "grid", gap: 8 }}>
          {data.competitors?.map(c => (
            <div key={c.name} style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              flexWrap: "wrap", gap: 8, padding: "11px 14px",
              background: "var(--bg)", borderRadius: 8, border: "1px solid var(--ri-b0)",
            }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{c.name}</div>
                <div style={{ fontSize: 12, color: "var(--ri-t2)", marginTop: 2 }}>{c.threatRationale}</div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <ThreatBar level={c.threatLevel} />
                <Badge color={THREAT_C[c.threatLevel]}>{THREAT_L[c.threatLevel]}</Badge>
              </div>
            </div>
          ))}
        </div>
      </RICard>

      <RICard className="anim-fade-4">
        <RILabel>Strategic Recommendations</RILabel>
        <div style={{ display: "grid", gap: 10 }}>
          {data.recommendations?.map((r, i) => (
            <div key={i} style={{
              display: "flex", gap: 14, padding: "13px 16px",
              background: "var(--bg)", borderRadius: 8, border: "1px solid var(--ri-b0)", alignItems: "flex-start",
            }}>
              <div style={{
                width: 28, height: 28, borderRadius: "50%", flexShrink: 0,
                background: PRI_C[r.priority] + "18", color: PRI_C[r.priority],
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 12, fontWeight: 700,
              }}>{i + 1}</div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 4 }}>
                  <span style={{ fontSize: 14, fontWeight: 600 }}>{r.action}</span>
                  <Badge color={PRI_C[r.priority]}>{PRI_L[r.priority]}</Badge>
                </div>
                <p style={{ fontSize: 13, color: "var(--ri-t1)", margin: 0, lineHeight: 1.55 }}>{r.rationale}</p>
              </div>
            </div>
          ))}
        </div>
      </RICard>
    </div>
  );
}

/* ── tab: competitors ── */
function CompetitorsTab({ data }) {
  const [sel, setSel] = useState(0);
  const c = data.competitors?.[sel];
  if (!c) return null;

  return (
    <div style={{ display: "grid", gridTemplateColumns: "180px 1fr", gap: 16, alignItems: "start" }}>
      <div style={{ display: "grid", gap: 6 }}>
        {data.competitors?.map((x, i) => (
          <button key={x.name} onClick={() => setSel(i)} style={{
            padding: "11px 14px", borderRadius: 8, textAlign: "left", cursor: "pointer",
            background: i === sel ? "var(--ri-cyan-bg)" : "var(--ri-bg1)",
            border: `1px solid ${i === sel ? "var(--ri-cyan2)" : "var(--ri-b0)"}`,
            color: i === sel ? "var(--ri-cyan)" : "var(--text)",
            fontSize: 13, fontWeight: i === sel ? 600 : 400, transition: "all .15s",
          }}>
            <div style={{ marginBottom: 6 }}>{x.name}</div>
            <ThreatBar level={x.threatLevel} />
          </button>
        ))}
      </div>

      <div style={{ display: "grid", gap: 14 }} key={sel} className="anim-fade">
        <RICard>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 10, marginBottom: 12 }}>
            <div>
              <h3 style={{ fontFamily: "var(--ff-display)", fontSize: 18, fontWeight: 700, marginBottom: 4 }}>{c.name}</h3>
              <p style={{ fontSize: 13, color: "var(--ri-t2)", margin: 0 }}>{c.targetCustomer}</p>
            </div>
            <Badge color={THREAT_C[c.threatLevel]}>{THREAT_L[c.threatLevel]} Threat</Badge>
          </div>
          <p style={{ fontSize: 13, color: "var(--ri-t1)", lineHeight: 1.65, marginBottom: 16 }}>{c.description}</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 }}>
            {[{ l: "Founded", v: c.founded }, { l: "Est. Revenue", v: c.estimatedRevenue }, { l: "Funding", v: c.fundingStage }].map(s => (
              <div key={s.l} style={{ background: "var(--bg)", borderRadius: 6, padding: "10px 12px", border: "1px solid var(--ri-b0)" }}>
                <div style={{ fontSize: 11, color: "var(--ri-t2)", marginBottom: 4, textTransform: "uppercase", letterSpacing: ".05em" }}>{s.l}</div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{s.v || "—"}</div>
              </div>
            ))}
          </div>
        </RICard>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <RICard>
            <div style={{ fontSize: 11, fontWeight: 600, color: "var(--ri-green)", letterSpacing: ".07em", textTransform: "uppercase", marginBottom: 12 }}>Strengths</div>
            {c.strengths?.map((s, i) => (
              <div key={i} style={{ display: "flex", gap: 8, marginBottom: 8, fontSize: 13, alignItems: "flex-start" }}>
                <span style={{ color: "var(--ri-green)", flexShrink: 0, fontSize: 10, marginTop: 3 }}>▲</span>
                <span style={{ color: "var(--ri-t1)", lineHeight: 1.45 }}>{s}</span>
              </div>
            ))}
          </RICard>
          <RICard>
            <div style={{ fontSize: 11, fontWeight: 600, color: "var(--ri-red)", letterSpacing: ".07em", textTransform: "uppercase", marginBottom: 12 }}>Weaknesses</div>
            {c.weaknesses?.map((w, i) => (
              <div key={i} style={{ display: "flex", gap: 8, marginBottom: 8, fontSize: 13, alignItems: "flex-start" }}>
                <span style={{ color: "var(--ri-red)", flexShrink: 0, fontSize: 10, marginTop: 3 }}>▼</span>
                <span style={{ color: "var(--ri-t1)", lineHeight: 1.45 }}>{w}</span>
              </div>
            ))}
          </RICard>
        </div>

        <RICard>
          <div style={{ fontSize: 11, fontWeight: 600, color: "var(--ri-amber)", letterSpacing: ".07em", textTransform: "uppercase", marginBottom: 8 }}>Recent Moves</div>
          <p style={{ fontSize: 13, color: "var(--ri-t1)", margin: 0, lineHeight: 1.65 }}>{c.recentMoves}</p>
        </RICard>
      </div>
    </div>
  );
}

/* ── tab: opportunities ── */
function OpportunitiesTab({ data }) {
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div className="anim-fade">
        <h2 style={{ fontFamily: "var(--ff-display)", fontSize: 18, fontWeight: 700, marginBottom: 4 }}>Market Opportunities</h2>
        <p style={{ fontSize: 13, color: "var(--ri-t1)" }}>Whitespace and gaps identified in the competitive landscape.</p>
      </div>
      {data.opportunities?.map((o, i) => (
        <RICard key={i} className={`anim-fade-${Math.min(i + 1, 5)}`} style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
          <div style={{
            width: 38, height: 38, borderRadius: 8, flexShrink: 0,
            background: POT_C[o.potential] + "18", color: POT_C[o.potential],
            display: "flex", alignItems: "center", justifyContent: "center",
            fontFamily: "var(--ff-display)", fontSize: 16, fontWeight: 700,
          }}>{i + 1}</div>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 6 }}>
              <span style={{ fontSize: 14, fontWeight: 600 }}>{o.title}</span>
              <Badge color={POT_C[o.potential]}>{o.potential} potential</Badge>
            </div>
            <p style={{ fontSize: 13, color: "var(--ri-t1)", margin: 0, lineHeight: 1.6 }}>{o.description}</p>
          </div>
        </RICard>
      ))}
    </div>
  );
}

/* ── tab: battle cards ── */
function BattleCardsTab({ data }) {
  return (
    <div style={{ display: "grid", gap: 18 }}>
      <div className="anim-fade">
        <h2 style={{ fontFamily: "var(--ff-display)", fontSize: 18, fontWeight: 700, marginBottom: 4 }}>Battle Cards</h2>
        <p style={{ fontSize: 13, color: "var(--ri-t1)" }}>
          Sales enablement — how to win deals when you go head-to-head with each competitor.
        </p>
      </div>
      {data.battleCards?.map((bc, i) => (
        <RICard key={i} className={`anim-fade-${Math.min(i + 1, 5)}`}>
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            flexWrap: "wrap", gap: 8, marginBottom: 18, paddingBottom: 14,
            borderBottom: "1px solid var(--ri-b0)",
          }}>
            <h3 style={{ fontFamily: "var(--ff-display)", fontSize: 15, fontWeight: 700 }}>vs. {bc.competitor}</h3>
            <Badge color="var(--ri-cyan)">Battle Card</Badge>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
            <div style={{ background: "var(--ri-green-bg)", borderRadius: 8, padding: "14px 16px", border: "1px solid rgba(0,224,154,.15)" }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: "var(--ri-green)", letterSpacing: ".07em", textTransform: "uppercase", marginBottom: 8 }}>When You Win</div>
              <p style={{ fontSize: 13, color: "var(--ri-t1)", margin: 0, lineHeight: 1.6 }}>{bc.whenYouWin}</p>
            </div>
            <div style={{ background: "var(--ri-amber-bg)", borderRadius: 8, padding: "14px 16px", border: "1px solid rgba(255,179,64,.15)" }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: "var(--ri-amber)", letterSpacing: ".07em", textTransform: "uppercase", marginBottom: 8 }}>Watch Out For</div>
              <p style={{ fontSize: 13, color: "var(--ri-t1)", margin: 0, lineHeight: 1.6 }}>{bc.watchOutFor}</p>
            </div>
          </div>

          <div style={{
            background: "linear-gradient(135deg,var(--ri-cyan-bg),var(--ri-indigo-bg))",
            borderRadius: 8, padding: "14px 18px", border: "1px solid var(--ri-b1)", marginBottom: 12,
          }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: "var(--ri-cyan)", letterSpacing: ".07em", textTransform: "uppercase", marginBottom: 6 }}>Key Message to Use</div>
            <p style={{ fontSize: 13, fontWeight: 500, fontStyle: "italic", margin: 0, lineHeight: 1.55 }}>"{bc.keyMessage}"</p>
          </div>

          {bc.objectionHandlers?.length > 0 && (
            <div>
              <div style={{ fontSize: 11, fontWeight: 600, color: "var(--ri-t2)", letterSpacing: ".07em", textTransform: "uppercase", marginBottom: 10 }}>Objection Handlers</div>
              {bc.objectionHandlers.map((obj, j) => (
                <div key={j} style={{ display: "flex", gap: 8, marginBottom: 7, fontSize: 13, alignItems: "flex-start" }}>
                  <span style={{ color: "var(--ri-indigo)", flexShrink: 0, marginTop: 2 }}>→</span>
                  <span style={{ color: "var(--ri-t1)", lineHeight: 1.5 }}>{obj}</span>
                </div>
              ))}
            </div>
          )}
        </RICard>
      ))}
    </div>
  );
}

/* ── system prompt ── */
const SYSTEM = `You are a McKinsey-tier competitive intelligence analyst. Analyze the given company vs competitors and return ONLY a valid JSON object. No markdown, no code fences, no text outside the JSON.

Schema (follow exactly):
{
  "yourCompany": {
    "positioning": "2–3 sentence strategic positioning statement",
    "uniqueAdvantages": ["adv 1","adv 2","adv 3"],
    "vulnerabilities": ["vuln 1","vuln 2","vuln 3"]
  },
  "marketOverview": {
    "size": "e.g. $8.4B",
    "growthRate": "e.g. 22% YoY",
    "summary": "2–3 sentence overview of the competitive landscape"
  },
  "competitors": [
    {
      "name": "name",
      "description": "2 sentence description of who they are and what they do",
      "founded": "year",
      "estimatedRevenue": "e.g. $40M ARR or $2B public",
      "fundingStage": "e.g. Series B / Bootstrapped / Public",
      "strengths": ["s1","s2","s3"],
      "weaknesses": ["w1","w2","w3"],
      "targetCustomer": "who they sell to",
      "threatLevel": 3,
      "threatRationale": "one sentence why this threat level",
      "recentMoves": "notable recent product, funding, or market moves"
    }
  ],
  "opportunities": [
    { "title": "short title", "description": "2 sentence opportunity description", "potential": "high" }
  ],
  "recommendations": [
    { "action": "Specific action under 8 words", "rationale": "1–2 sentence explanation", "priority": "immediate" }
  ],
  "battleCards": [
    {
      "competitor": "name",
      "whenYouWin": "describe scenarios where you win this deal",
      "watchOutFor": "their strongest sales tactics and differentiators",
      "keyMessage": "the single most powerful message to use against them",
      "objectionHandlers": ["handle objection A","handle objection B"]
    }
  ]
}

threatLevel is 1–5 integer. potential is high/medium/low. priority is immediate/shortterm/longterm.
Generate one battleCard per competitor. Be specific, accurate, and commercially useful.`;

/* ── page component ── */
export default function RivalIntelPage() {
  const [screen, setScreen] = useState("input");
  const [form, setForm]     = useState(null);
  const [data, setData]     = useState(null);
  const [err, setErr]       = useState(null);
  const [tab, setTab]       = useState("overview");

  const analyze = async (formData) => {
    setForm(formData);
    setScreen("loading");
    setErr(null);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": import.meta.env.VITE_ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 4000,
          system: SYSTEM,
          messages: [{
            role: "user",
            content: `Company: ${formData.company}\nIndustry: ${formData.industry}\nCompetitors: ${formData.competitors.join(", ")}\n\nGenerate the full competitive intelligence report.`,
          }],
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error?.message || "API error");
      const raw    = json?.content?.[0]?.text || "";
      const clean  = raw.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      setData(parsed);
      setTab("overview");
      setScreen("dashboard");
    } catch (e) {
      setErr(e.message || "Analysis failed — please try again.");
      setScreen("input");
    }
  };

  const reset = () => { setScreen("input"); setData(null); setErr(null); };

  const TABS = [
    { id: "overview",      label: "Overview" },
    { id: "competitors",   label: `Competitors (${data?.competitors?.length || 0})` },
    { id: "opportunities", label: `Opportunities (${data?.opportunities?.length || 0})` },
    { id: "battlecards",   label: "Battle Cards" },
  ];

  return (
    <>
      <style>{RI_CSS}</style>
      <div className="ri-wrap rp-fade">

        {screen === "input" && <InputForm onSubmit={analyze} />}

        {screen === "loading" && <InlineLoading company={form?.company} />}

        {screen === "dashboard" && data && (
          <div>
            {/* company header + reset */}
            <div style={{ display: "flex", gap: 10, marginBottom: 18, alignItems: "center" }}>
              <span style={{ fontFamily: "var(--ff-display)", fontSize: 15, fontWeight: 700 }}>{form?.company}</span>
              <span style={{ color: "var(--ri-t2)", fontSize: 12 }}>· {form?.industry}</span>
              <button className="rp-btn btn-ghost" style={{ fontSize: 12, marginLeft: "auto" }} onClick={reset}>
                ← New Analysis
              </button>
            </div>

            {/* tabs — uses RevPilot's existing tab classes for visual consistency */}
            <div className="rp-tab-row" style={{ marginBottom: 20 }}>
              {TABS.map(t => (
                <button key={t.id} className={`rp-tab${tab === t.id ? " active" : ""}`} onClick={() => setTab(t.id)}>
                  {t.label}
                </button>
              ))}
            </div>

            <div key={tab}>
              {tab === "overview"      && <OverviewTab data={data} company={form?.company} industry={form?.industry} />}
              {tab === "competitors"   && <CompetitorsTab data={data} />}
              {tab === "opportunities" && <OpportunitiesTab data={data} />}
              {tab === "battlecards"   && <BattleCardsTab data={data} />}
            </div>
          </div>
        )}

        {err && (
          <div style={{
            marginTop: 14, padding: "11px 16px", borderRadius: 8,
            background: "rgba(255,77,106,.1)", border: "1px solid rgba(255,77,106,.25)",
            fontSize: 13, color: "#ff4d6a",
          }}>{err}</div>
        )}
      </div>
    </>
  );
}
