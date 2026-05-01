import { useState, useEffect } from "react";

// ── Data ─────────────────────────────────────────────────────────────────────
const FLOWS = [
  { id:"lead-outreach-followup", name:"Lead → Outreach → Follow-up", icon:"🎯", badge:"Popular", cat:"Sales", desc:"Turn a lead description into a personalised outreach email, then a full follow-up sequence.",
    steps:[
      { id:"s1", name:"Lead Profile",        icon:"👤", desc:"Profile and understand the lead",           prompt:"You are a sales research expert. Given the following lead description, write a concise lead profile (3–4 sentences) covering: who they are, what they likely need, and the best angle to approach them. Be specific and practical." },
      { id:"s2", name:"Outreach Email",      icon:"✉️", desc:"Write a personalised cold outreach email", prompt:"You are an expert cold email copywriter. Using the lead profile below, write a personalised cold outreach email. Include a compelling subject line. Keep it under 150 words. Lead with value, not a pitch. End with a low-friction CTA." },
      { id:"s3", name:"Follow-Up Sequence", icon:"📩", desc:"Generate a 3-touch follow-up sequence",    prompt:"You are an expert in sales follow-up sequences. Based on the initial outreach email below, write a 3-touch follow-up sequence (Day 3, Day 7, Day 14). Each follow-up should add new value, be under 100 words, and feel human — not automated." },
    ]},
  { id:"idea-social-hashtags", name:"Idea → Social Post → Hashtags", icon:"💡", badge:"New", cat:"Content", desc:"Transform a rough content idea into a polished social post with a strategic hashtag set.",
    steps:[
      { id:"s1", name:"Idea Expander", icon:"💡", desc:"Expand your rough idea into a content angle", prompt:"You are a content strategist. Take the following rough idea and expand it into a clear, compelling content angle. Define: the core message, the target audience, the emotional hook, and why it would perform well on social media." },
      { id:"s2", name:"Social Post",   icon:"📱", desc:"Write an engaging LinkedIn post",            prompt:"You are an expert social media copywriter. Using the content angle below, write an engaging LinkedIn post. Start with a scroll-stopping first line. Use short paragraphs. Add a CTA at the end. Target 150–200 words." },
      { id:"s3", name:"Hashtag Set",   icon:"#️⃣", desc:"Generate optimised hashtags",               prompt:"You are a social media SEO specialist. Based on the post below, generate 20 strategic hashtags. Mix: 5 niche (under 50k uses), 10 medium (50k–500k), 5 broad (500k+). Group them and add a one-line strategy note." },
    ]},
  { id:"notes-summary-checklist", name:"Notes → Summary → Checklist", icon:"📋", cat:"Productivity", desc:"Convert raw notes into a structured summary, then extract a clear action checklist.",
    steps:[
      { id:"s1", name:"Notes Summary",   icon:"📄", desc:"Summarise your raw notes",           prompt:"You are an expert at turning raw notes into clear summaries. Organise the following notes into a structured summary with: key themes, important decisions, and outstanding questions. Use clear headings." },
      { id:"s2", name:"Key Points",      icon:"🎯", desc:"Extract the most important points",  prompt:"You are an expert at extracting actionable insights. From the summary below, extract the 5–8 most important key points. Each point should be specific and actionable. Number them." },
      { id:"s3", name:"Action Checklist",icon:"✅", desc:"Generate a clear action checklist",  prompt:"You are an expert project manager. Based on the key points below, create a clear action checklist. Group by: Immediate (do now), This Week, and Later. Make each item binary (done / not done)." },
    ]},
  { id:"topic-blog-seo", name:"Topic → Blog Outline → SEO Titles", icon:"📝", badge:"Popular", cat:"Content", desc:"Turn any topic into a structured blog outline with 10 SEO-optimised title options.",
    steps:[
      { id:"s1", name:"Topic Angles", icon:"🔍", desc:"Research angles and sub-topics",           prompt:"You are a content strategist. For the following blog topic, generate 8 specific, compelling angles. For each: explain why it would engage readers and what unique insight it brings." },
      { id:"s2", name:"Blog Outline", icon:"📖", desc:"Build a structured SEO blog outline",      prompt:"You are an expert SEO content strategist. Create a comprehensive blog outline with: H1 title, meta description (155 chars), intro hook, 5–7 H2 sections each with 2–3 H3 sub-points, and a strong conclusion." },
      { id:"s3", name:"SEO Titles",   icon:"🏷️", desc:"Generate 10 click-worthy title variations",prompt:"You are an SEO expert. Generate 10 click-worthy title variations: how-to, listicle, question, bold claim, and curiosity formats. Each under 65 characters. Rate each 1–10 for click-through potential." },
    ]},
  { id:"product-sales-objections", name:"Product → Sales Copy → Objections", icon:"💰", cat:"Sales", desc:"Write compelling sales copy for any product, then prepare confident objection responses.",
    steps:[
      { id:"s1", name:"Product Benefits",    icon:"⭐", desc:"Extract compelling product benefits",        prompt:"You are a product marketer. Turn the following product description into a compelling benefits breakdown. For each feature: functional benefit, emotional benefit, and a one-line marketing statement. Identify the 3 hero benefits to lead with." },
      { id:"s2", name:"Sales Copy",          icon:"🖥️", desc:"Write high-converting sales copy",          prompt:"You are an expert conversion copywriter. Using the product benefits below, write a complete sales page section with: power headline, subheadline, benefits-led body copy, social proof placeholder, and strong CTA." },
      { id:"s3", name:"Objection Responses", icon:"🛡️", desc:"Prepare for the 5 most likely objections", prompt:"You are an expert sales strategist. Based on this product and sales copy, identify the 5 most likely customer objections. For each: state the objection, the underlying concern, a confident empathetic response, and a bridging question." },
    ]},
  { id:"swot-strategy-plan", name:"Business → SWOT → 90-Day Strategy", icon:"🔲", cat:"Strategy", desc:"Analyse your business with a full SWOT, then generate a clear 90-day strategic action plan.",
    steps:[
      { id:"s1", name:"SWOT Analysis",     icon:"🔲", desc:"Generate a thorough SWOT analysis",             prompt:"You are a business strategist. Create a thorough SWOT analysis. For each quadrant: provide 4–5 specific points with brief explanations. Note key interactions between quadrants. End with a strategic summary paragraph." },
      { id:"s2", name:"Top Opportunities", icon:"🌱", desc:"Identify and prioritise the top opportunities", prompt:"You are a strategic growth consultant. Based on the SWOT analysis below, identify the top 5 strategic opportunities. For each: name it, rationale, impact (H/M/L), effort, and first concrete step. Rank by impact-to-effort ratio." },
      { id:"s3", name:"90-Day Strategy",   icon:"🗺️", desc:"Generate a clear 90-day strategic action plan", prompt:"You are a strategy consultant. Based on the SWOT and opportunities, generate a clear 90-day action plan with: top strategic priority, 3–5 specific initiatives, milestones for weeks 4/8/12, success metrics, and top 3 risks." },
    ]},
];

const BUILDER_TOOLS = [
  { slug:"email-writer",       name:"Email Writer",         icon:"✉️", cat:"Communication" },
  { slug:"follow-up-sequence", name:"Follow-Up Sequence",   icon:"📧", cat:"Communication" },
  { slug:"outreach-message",   name:"Outreach Message",     icon:"📨", cat:"Communication" },
  { slug:"reply-generator",    name:"Reply Generator",      icon:"↩️", cat:"Communication" },
  { slug:"social-media-post",  name:"Social Media Post",    icon:"📱", cat:"Content" },
  { slug:"blog-outline",       name:"Blog Outline",         icon:"📖", cat:"Content" },
  { slug:"blog-titles",        name:"Blog Title Generator", icon:"📰", cat:"Content" },
  { slug:"hashtags",           name:"Hashtag Generator",    icon:"#️⃣", cat:"Content" },
  { slug:"video-script",       name:"Video Script",         icon:"🎬", cat:"Content" },
  { slug:"ad-copy",            name:"Ad Copy",              icon:"📢", cat:"Marketing" },
  { slug:"headline-generator", name:"Headline Generator",   icon:"💥", cat:"Marketing" },
  { slug:"product-benefits",   name:"Product Benefits",     icon:"⭐", cat:"Marketing" },
  { slug:"landing-page-copy",  name:"Landing Page Copy",    icon:"🖥️", cat:"Marketing" },
  { slug:"value-proposition",  name:"Value Proposition",    icon:"🏆", cat:"Marketing" },
  { slug:"objection-handler",  name:"Objection Handler",    icon:"🛡️", cat:"Marketing" },
  { slug:"task-breakdown",     name:"Task Breakdown",       icon:"✅", cat:"Productivity" },
  { slug:"goal-planner",       name:"Goal Planner",         icon:"🎯", cat:"Productivity" },
  { slug:"project-plan",       name:"Project Plan",         icon:"📊", cat:"Productivity" },
  { slug:"meeting-agenda",     name:"Meeting Agenda",       icon:"📅", cat:"Productivity" },
  { slug:"notes-to-summary",   name:"Notes to Summary",     icon:"📋", cat:"Documents" },
  { slug:"checklist-generator",name:"Checklist Generator",  icon:"✔️", cat:"Documents" },
  { slug:"meeting-summarizer", name:"Meeting Summarizer",   icon:"👥", cat:"Documents" },
  { slug:"decision-helper",    name:"Decision Helper",      icon:"🧭", cat:"Analysis" },
  { slug:"swot-generator",     name:"SWOT Generator",       icon:"🔲", cat:"Analysis" },
  { slug:"risk-analyzer",      name:"Risk Analyzer",        icon:"⚠️", cat:"Analysis" },
  { slug:"brainstorming",      name:"Brainstorming",        icon:"⚡", cat:"Ideas" },
  { slug:"idea-expander",      name:"Idea Expander",        icon:"💡", cat:"Ideas" },
  { slug:"pitch-generator",    name:"Pitch Generator",      icon:"🎤", cat:"Ideas" },
  { slug:"strategy-generator", name:"Strategy Generator",   icon:"🗺️", cat:"Strategy" },
  { slug:"execution-plan",     name:"Execution Plan",       icon:"📌", cat:"Strategy" },
  { slug:"text-improver",      name:"Text Improver",        icon:"✨", cat:"Writing" },
  { slug:"summary-generator",  name:"Summary Generator",    icon:"📝", cat:"Writing" },
];

const TONES         = ["Professional","Friendly","Sales-focused","Empathetic","Concise"];
const GOALS         = ["Answer question","Book appointment","Qualify lead","Handle complaint","Provide info"];
const LEAD_EXAMPLES = ["Local gyms in the UK","B2B SaaS startups 50–200 employees","E-commerce fashion brands","Marketing agencies","Recruitment firms"];
const FLOW_CATS     = ["All","Sales","Content","Productivity","Strategy"];
const NAV           = [{id:"leads",label:"Lead Generator"},{id:"receptionist",label:"AI Receptionist"},{id:"flows",label:"Flows"}];

// ── AI call ──────────────────────────────────────────────────────────────────
async function ai(prompt, input) {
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
      max_tokens: 1200,
      messages: [{ role: "user", content: `${prompt}\n\n${input}` }],
    }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || "Generation failed");
  return data.content?.[0]?.text || "";
}

// ── Dark-theme colour tokens (matches RevPilot shell) ─────────────────────────
const C = {
  // text
  ink:    "rgba(255,255,255,0.88)",
  ink7:   "rgba(255,255,255,0.75)",
  ink5:   "rgba(255,255,255,0.55)",
  ink1:   "rgba(255,255,255,0.07)",
  // success
  sage:   "#10b981",
  sage5:  "#34d399",
  sage1:  "rgba(16,185,129,0.18)",
  // backgrounds / surfaces
  stone:  "#070b12",
  stone1: "#111827",
  stone2: "rgba(255,255,255,0.09)",
  stone4: "rgba(255,255,255,0.42)",
  // accents
  amber:  "#f59e0b",
  amber1: "rgba(245,158,11,0.12)",
  amber2: "rgba(245,158,11,0.25)",
  red1:   "rgba(244,63,94,0.10)",
  red4:   "#f43f5e",
  // card / modal surface
  white:  "#0d1420",
};

// ── Shared primitives ─────────────────────────────────────────────────────────
function Spinner() {
  return <div style={{ width:18, height:18, border:`2px solid ${C.stone2}`, borderTopColor:C.ink5, borderRadius:"50%", animation:"relay-spin .75s linear infinite", flexShrink:0 }} />;
}

function CopyBtn({ text }) {
  const [ok, setOk] = useState(false);
  return (
    <button onClick={() => { navigator.clipboard.writeText(text).catch(()=>{}); setOk(true); setTimeout(()=>setOk(false),2000); }}
      style={{ padding:"3px 10px", borderRadius:8, fontSize:11, cursor:"pointer", fontFamily:"inherit",
        border:`1px solid ${ok ? C.sage1 : C.stone2}`,
        background: ok ? C.sage1 : C.white,
        color: ok ? C.sage5 : C.stone4,
        transition:"all .15s" }}>
      {ok ? "✓ Copied" : "Copy"}
    </button>
  );
}

function PillBtn({ label, active, onClick }) {
  return (
    <button onClick={onClick} style={{ padding:"4px 12px", borderRadius:99, fontSize:11, fontWeight:500, cursor:"pointer", fontFamily:"inherit", transition:"all .15s",
      border:`1.5px solid ${active ? "#0ea5e9" : C.stone2}`,
      background: active ? "#0ea5e9" : C.ink1,
      color: active ? "#fff" : C.stone4 }}>
      {label}
    </button>
  );
}

function Output({ text, loading, minH = 160 }) {
  return (
    <div style={{ background:C.white, border:`1px solid ${C.stone2}`, borderRadius:12, overflow:"hidden" }}>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"8px 14px", borderBottom:`1px solid ${C.stone2}`, background:C.stone1 }}>
        <span style={{ fontSize:9, fontWeight:600, color:C.stone4, textTransform:"uppercase", letterSpacing:".1em" }}>Output</span>
        {text && !loading && <CopyBtn text={text} />}
      </div>
      <div style={{ minHeight:minH, padding:14, display:"flex", alignItems: loading||!text ? "center":"flex-start", justifyContent: loading||!text ? "center":"flex-start" }}>
        {loading && <div style={{ textAlign:"center" }}><Spinner /><p style={{ fontSize:12, color:C.stone4, marginTop:8 }}>Generating…</p></div>}
        {!loading && !text && <p style={{ fontSize:12, color:C.stone4, textAlign:"center" }}>Output will appear here</p>}
        {!loading && text && <pre style={{ whiteSpace:"pre-wrap", fontFamily:"'JetBrains Mono','Courier New',monospace", fontSize:11.5, lineHeight:1.75, color:C.ink, margin:0 }}>{text}</pre>}
      </div>
      {text && !loading && <div style={{ padding:"7px 14px", background:C.stone1, borderTop:`1px solid ${C.stone2}`, display:"flex", alignItems:"center", gap:6 }}>
        <span style={{ width:6, height:6, borderRadius:"50%", background:C.sage, flexShrink:0 }} />
        <span style={{ fontSize:10, color:C.stone4 }}>Generated · {text.length.toLocaleString()} characters</span>
      </div>}
    </div>
  );
}

// ── Style shortcuts ───────────────────────────────────────────────────────────
const card    = { background:"rgba(255,255,255,0.03)", borderRadius:12, border:`1px solid ${C.stone2}` };
const inp     = { width:"100%", padding:"9px 13px", background:"rgba(255,255,255,0.05)", border:`1px solid ${C.stone2}`, borderRadius:10, fontSize:13, color:C.ink, fontFamily:"inherit", outline:"none", boxSizing:"border-box", transition:"border-color .15s" };
const ta      = { ...inp, resize:"vertical", lineHeight:1.65 };
const lbl     = { fontSize:10, fontWeight:600, color:C.ink5, textTransform:"uppercase", letterSpacing:".08em", display:"block", marginBottom:5 };
const btnP    = { display:"inline-flex", alignItems:"center", gap:6, padding:"8px 16px", background:"#0ea5e9", color:"#fff", border:"none", borderRadius:9, fontSize:12, fontWeight:600, cursor:"pointer", fontFamily:"inherit", transition:"all .15s" };
const btnS    = { ...btnP, background:"rgba(255,255,255,0.06)", color:C.stone4, border:`1px solid ${C.stone2}`, boxShadow:"none" };
const btnSage = { ...btnP, background:"#10b981" };

// ── Lead Generator ────────────────────────────────────────────────────────────
function LeadGen({ onFlowLead }) {
  const [desc, setDesc]                     = useState("");
  const [leads, setLeads]                   = useState([]);
  const [loading, setLoading]               = useState(false);
  const [err, setErr]                       = useState("");
  const [outreachFor, setOutreachFor]       = useState(null);
  const [outreachText, setOutreachText]     = useState("");
  const [outreachLoading, setOutreachLoading] = useState(false);

  const generate = async () => {
    if (!desc.trim()) return;
    setLoading(true); setErr(""); setLeads([]);
    try {
      const text = await ai(
        `You are a sales intelligence assistant. Generate exactly 6 realistic leads for: "${desc}". Return ONLY a JSON array — no markdown. Each object: name, company, industry, email, description, size, location.`,
        "Generate the leads now."
      );
      const clean = text.replace(/```json\n?/g,"").replace(/```\n?/g,"").trim();
      setLeads(JSON.parse(clean).slice(0,6));
    } catch { setErr("Failed to generate leads — try again."); }
    setLoading(false);
  };

  const genOutreach = async (lead) => {
    setOutreachFor(lead.email); setOutreachText(""); setOutreachLoading(true);
    try {
      const text = await ai(
        "You are an expert cold email copywriter. Write a personalised cold outreach email with a compelling subject line. Keep it under 150 words. Lead with value, not a pitch. End with a low-friction CTA.",
        `Lead: ${lead.name} at ${lead.company} (${lead.industry}, ${lead.location}, ${lead.size}). ${lead.description}`
      );
      setOutreachText(text);
    } catch { setErr("Failed to generate outreach email."); }
    setOutreachLoading(false);
  };

  const initials = n => n.split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase();

  return (
    <div>
      <div style={{ ...card, padding:18, marginBottom:18 }}>
        <div style={{ display:"flex", gap:10, marginBottom:12 }}>
          <input style={{ ...inp, flex:1 }} placeholder='E.g. "Local gyms in the UK" or "B2B SaaS companies 50–200 employees"'
            value={desc} onChange={e=>setDesc(e.target.value)} onKeyDown={e=>e.key==="Enter"&&generate()} />
          <button style={{ ...btnP, opacity: loading||!desc.trim() ? 0.55 : 1, cursor: loading||!desc.trim()?"not-allowed":"pointer" }}
            disabled={loading||!desc.trim()} onClick={generate}>
            {loading ? <Spinner /> : "✨"} {loading ? "Generating…" : "Generate Leads"}
          </button>
        </div>
        <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
          {LEAD_EXAMPLES.map(ex => (
            <button key={ex} onClick={()=>setDesc(ex)} style={{ ...btnS, padding:"3px 10px", fontSize:10, borderRadius:99 }}>{ex}</button>
          ))}
        </div>
        {err && <p style={{ marginTop:8, fontSize:11, color:C.red4 }}>{err}</p>}
      </div>

      {leads.length > 0 && (
        <div>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:12 }}>
            <p style={{ fontSize:12, color:C.stone4 }}><strong style={{ color:C.ink }}>{leads.length} leads</strong> for "{desc}"</p>
            <button onClick={()=>onFlowLead(leads[0])} style={{ fontSize:11, color:C.stone4, background:"none", border:"none", cursor:"pointer", fontFamily:"inherit", display:"flex", alignItems:"center", gap:4 }}>
              → Run full sales flow
            </button>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(260px,1fr))", gap:12, marginBottom:16 }}>
            {leads.map((lead,i) => (
              <div key={i} style={{ ...card, padding:15 }}>
                <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:10 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                    <div style={{ width:34, height:34, borderRadius:"50%", background:C.ink1, border:`1px solid ${C.stone2}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:700, color:C.ink5, flexShrink:0 }}>{initials(lead.name)}</div>
                    <div>
                      <p style={{ fontWeight:600, fontSize:13, color:C.ink }}>{lead.name}</p>
                      <p style={{ fontSize:11, color:C.stone4 }}>{lead.company}</p>
                    </div>
                  </div>
                  <span style={{ fontSize:9, padding:"2px 7px", borderRadius:99, background:C.ink1, color:C.stone4, border:`1px solid ${C.stone2}`, flexShrink:0 }}>{lead.industry}</span>
                </div>
                <p style={{ fontSize:11, color:C.stone4, lineHeight:1.55, marginBottom:10 }}>{lead.description}</p>
                <div style={{ fontSize:11, color:C.stone4, display:"flex", flexDirection:"column", gap:3, marginBottom:12 }}>
                  <div>📧 <span style={{ color:C.ink5 }}>{lead.email}</span></div>
                  <div>🏢 {lead.size}</div>
                  <div>📍 {lead.location}</div>
                </div>
                <div style={{ display:"flex", gap:8, paddingTop:10, borderTop:`1px solid ${C.stone2}` }}>
                  <button style={{ ...btnP, flex:1, justifyContent:"center", fontSize:11, padding:"7px 10px", opacity: outreachLoading&&outreachFor===lead.email ? 0.6:1 }}
                    disabled={outreachLoading&&outreachFor===lead.email} onClick={()=>genOutreach(lead)}>
                    {outreachLoading&&outreachFor===lead.email ? <Spinner /> : "✉️"} Outreach
                  </button>
                  <button style={{ ...btnS, fontSize:11, padding:"7px 12px" }} onClick={()=>onFlowLead(lead)}>▶ Flow</button>
                </div>
              </div>
            ))}
          </div>
          {outreachFor && (
            <div style={{ marginTop:4 }}>
              <p style={{ fontSize:12, fontWeight:600, color:C.ink, marginBottom:8 }}>Outreach for {leads.find(l=>l.email===outreachFor)?.name}</p>
              <Output text={outreachText} loading={outreachLoading} />
            </div>
          )}
        </div>
      )}

      {!loading && leads.length === 0 && (
        <div style={{ textAlign:"center", padding:"48px 20px", color:C.stone4 }}>
          <div style={{ fontSize:32, marginBottom:10 }}>👥</div>
          <p style={{ fontSize:13 }}>Describe your target audience above to generate leads</p>
          <p style={{ fontSize:11, marginTop:4, color:C.stone2 }}>Include industry, size, and location for best results</p>
        </div>
      )}
    </div>
  );
}

// ── AI Receptionist ───────────────────────────────────────────────────────────
function Receptionist() {
  const [msg, setMsg]               = useState("");
  const [tone, setTone]             = useState("Professional");
  const [goal, setGoal]             = useState("Answer question");
  const [reply, setReply]           = useState("");
  const [next, setNext]             = useState("");
  const [loading, setLoading]       = useState(false);
  const [err, setErr]               = useState("");
  const [saved, setSaved]           = useState([]);
  const [justSaved, setJustSaved]   = useState(false);

  const generate = async () => {
    if (!msg.trim()) return;
    setLoading(true); setErr(""); setReply(""); setNext("");
    try {
      const text = await ai(
        `You are a professional AI receptionist. Tone: ${tone}. Goal: ${goal}. Write a complete, ready-to-send reply — not a template with blanks. Keep it concise and action-oriented. After your reply, write exactly "---NEXT---" on its own line, then write one specific recommended next action.`,
        `Incoming message: "${msg}"`
      );
      const parts = text.split("---NEXT---");
      setReply(parts[0]?.trim() || text);
      setNext(parts[1]?.trim() || "Follow up within 24 hours.");
    } catch { setErr("Failed to generate reply."); }
    setLoading(false);
  };

  const saveReply = () => {
    if (!reply) return;
    setSaved(p => [{ msg, reply, tone, time: new Date().toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"}) }, ...p]);
    setJustSaved(true); setTimeout(()=>setJustSaved(false), 2000);
  };

  return (
    <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
      {/* Left */}
      <div style={{ ...card, padding:18 }}>
        <label style={lbl}>Incoming message</label>
        <textarea style={{ ...ta, minHeight:110, marginBottom:16 }} rows={6}
          value={msg} onChange={e=>setMsg(e.target.value)}
          placeholder={"Paste the message you received here…\n\nE.g. \"Hi, I saw your ad and I'm interested. What are your pricing options?\""} />

        <div style={{ marginBottom:14 }}>
          <label style={lbl}>Reply tone</label>
          <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
            {TONES.map(t => <PillBtn key={t} label={t} active={tone===t} onClick={()=>setTone(t)} />)}
          </div>
        </div>
        <div style={{ marginBottom:18 }}>
          <label style={lbl}>Goal</label>
          <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
            {GOALS.map(g => <PillBtn key={g} label={g} active={goal===g} onClick={()=>setGoal(g)} />)}
          </div>
        </div>

        <button style={{ ...btnP, width:"100%", justifyContent:"center", opacity: loading||!msg.trim() ? 0.55:1, cursor: loading||!msg.trim()?"not-allowed":"pointer" }}
          disabled={loading||!msg.trim()} onClick={generate}>
          {loading ? <Spinner /> : "✨"} {loading ? "Generating reply…" : "Generate Reply"}
        </button>
        {err && <p style={{ fontSize:11, color:C.red4, marginTop:8 }}>{err}</p>}

        {saved.length > 0 && (
          <div style={{ marginTop:16, paddingTop:16, borderTop:`1px solid ${C.stone2}` }}>
            <p style={{ ...lbl, marginBottom:8 }}>Saved ({saved.length})</p>
            {saved.slice(0,2).map((s,i) => (
              <div key={i} style={{ padding:"6px 0", borderBottom: i<saved.length-1&&i<1 ? `1px solid ${C.stone2}` : "none" }}>
                <div style={{ fontSize:10, color:C.stone4, marginBottom:2 }}>{s.time} · {s.tone}</div>
                <p style={{ fontSize:11, color:C.stone4 }}>{s.msg.slice(0,60)}…</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right */}
      <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
        <div style={{ ...card, overflow:"hidden" }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"10px 16px", borderBottom:`1px solid ${C.stone2}`, background:C.stone1 }}>
            <span style={{ fontSize:9, fontWeight:600, color:C.stone4, textTransform:"uppercase", letterSpacing:".1em" }}>Generated Reply</span>
            {reply && (
              <div style={{ display:"flex", gap:6 }}>
                <button onClick={saveReply} style={{ padding:"3px 10px", borderRadius:8, fontSize:11, cursor:"pointer", fontFamily:"inherit",
                  border:`1px solid ${justSaved?C.sage1:C.stone2}`,
                  background:justSaved?C.sage1:C.white,
                  color:justSaved?C.sage5:C.stone4,
                  transition:"all .15s" }}>
                  {justSaved ? "✓ Saved" : "💾 Save"}
                </button>
                <CopyBtn text={reply} />
              </div>
            )}
          </div>
          <div style={{ padding:14 }}>
            <Output text={reply} loading={loading} minH={120} />
          </div>
        </div>

        {next && !loading && (
          <div style={{ background:C.amber1, border:`1px solid ${C.amber2}`, borderRadius:10, padding:"12px 14px" }}>
            <p style={{ fontSize:10, fontWeight:700, color:C.amber, marginBottom:5, textTransform:"uppercase", letterSpacing:".07em" }}>💡 Suggested next action</p>
            <p style={{ fontSize:12, color:"#fbbf24", lineHeight:1.55 }}>{next}</p>
          </div>
        )}

        {!reply && !loading && (
          <div style={{ ...card, display:"flex", alignItems:"center", justifyContent:"center", minHeight:200, textAlign:"center", padding:24 }}>
            <div>
              <div style={{ fontSize:28, marginBottom:10 }}>💬</div>
              <p style={{ fontSize:12, color:C.stone4 }}>Your generated reply will appear here</p>
              <p style={{ fontSize:11, color:C.stone4, marginTop:4, opacity:0.6 }}>Set tone and goal, then click Generate</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Flows ─────────────────────────────────────────────────────────────────────
function FlowRunner({ flow, initInput, onClose }) {
  const [input, setInput]       = useState(initInput || "");
  const [results, setResults]   = useState({});
  const [running, setRunning]   = useState(null);
  const [expanded, setExpanded] = useState(null);
  const [copied, setCopied]     = useState(null);

  const run = async () => {
    if (!input.trim()) return;
    setResults({}); setExpanded(null);
    let cur = input;
    for (const step of flow.steps) {
      setRunning(step.id);
      try {
        const text = await ai(step.prompt, cur);
        setResults(p => ({ ...p, [step.id]: { output: text, status: "done" } }));
        setExpanded(step.id); cur = text;
      } catch { setResults(p => ({ ...p, [step.id]: { output: "Step failed — try again.", status: "error" } })); break; }
    }
    setRunning(null);
  };

  const copy = (text, id) => { navigator.clipboard.writeText(text).catch(()=>{}); setCopied(id); setTimeout(()=>setCopied(null),2000); };

  // Step status colour maps
  const borderForStatus = s => s==="running" ? C.amber : s==="done" ? C.sage1 : s==="error" ? C.red4 : C.stone2;
  const bgForStatus     = s => s==="running" ? C.amber1 : "transparent";

  return (
    <div style={{ position:"fixed", inset:0, zIndex:999, background:"rgba(0,0,0,0.7)", backdropFilter:"blur(6px)", display:"flex", alignItems:"flex-start", justifyContent:"center", paddingTop:32, paddingBottom:20, overflowY:"auto" }}
      onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div style={{ width:"100%", maxWidth:560, background:C.white, borderRadius:16, border:`1px solid ${C.stone2}`, boxShadow:"0 16px 60px rgba(0,0,0,0.5)", overflow:"hidden", margin:"0 16px" }}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"14px 20px", borderBottom:`1px solid ${C.stone2}` }}>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <span style={{ fontSize:22 }}>{flow.icon}</span>
            <div>
              <p style={{ fontWeight:700, fontSize:14, color:C.ink }}>{flow.name}</p>
              <p style={{ fontSize:11, color:C.stone4 }}>{flow.steps.length} steps · {flow.cat}</p>
            </div>
          </div>
          <button onClick={onClose} style={{ fontSize:20, color:C.stone4, background:"none", border:"none", cursor:"pointer", lineHeight:1 }}>×</button>
        </div>

        <div style={{ padding:"16px 20px", borderBottom:`1px solid ${C.stone2}` }}>
          <label style={lbl}>{flow.steps[0].desc}</label>
          <textarea style={{ ...ta, minHeight:90, marginBottom:12 }} rows={4} value={input} onChange={e=>setInput(e.target.value)} placeholder="Enter your starting content for this flow…" />
          <button style={{ ...btnP, opacity: running||!input.trim() ? 0.55:1, cursor:running||!input.trim()?"not-allowed":"pointer" }}
            disabled={!!running||!input.trim()} onClick={run}>
            {running ? <Spinner /> : "▶"} {running ? "Running flow…" : "Run Flow"}
          </button>
        </div>

        <div style={{ padding:"16px 20px", display:"flex", flexDirection:"column", gap:10 }}>
          {flow.steps.map((step, i) => {
            const r = results[step.id];
            const isRunning = running === step.id;
            const status = isRunning ? "running" : r?.status || "idle";
            const isExp = expanded === step.id;
            return (
              <div key={step.id}>
                {i > 0 && <div style={{ width:1, height:16, background:C.stone2, margin:"0 auto" }} />}
                <div style={{ border:`1px solid ${borderForStatus(status)}`, borderRadius:10, overflow:"hidden", background:bgForStatus(status), transition:"all .2s" }}>
                  <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"10px 14px", cursor:r?.output?"pointer":"default" }}
                    onClick={()=>r?.output&&setExpanded(isExp?null:step.id)}>
                    <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                      <span style={{ fontSize:15 }}>{step.icon}</span>
                      <div>
                        <span style={{ fontSize:12, fontWeight:500, color:C.ink }}>Step {i+1}: {step.name}</span>
                        {status==="running" && <span style={{ fontSize:10, color:C.amber, marginLeft:8 }}>generating…</span>}
                        {status==="done"    && <span style={{ fontSize:10, color:C.sage, marginLeft:8 }}>✓ done</span>}
                      </div>
                    </div>
                    <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                      {isRunning && <Spinner />}
                      {r?.output && <button onClick={e=>{e.stopPropagation();copy(r.output,step.id);}} style={{ fontSize:16, color:copied===step.id?C.sage:C.stone4, background:"none", border:"none", cursor:"pointer" }}>{copied===step.id?"✓":"⊕"}</button>}
                      {r?.output && <span style={{ fontSize:11, color:C.stone4 }}>{isExp?"▲":"▼"}</span>}
                    </div>
                  </div>
                  {isExp && r?.output && (
                    <div style={{ borderTop:`1px solid ${C.stone2}`, padding:"10px 14px", maxHeight:200, overflowY:"auto" }}>
                      <pre style={{ whiteSpace:"pre-wrap", fontFamily:"'JetBrains Mono','Courier New',monospace", fontSize:11, lineHeight:1.75, color:C.ink, margin:0 }}>{r.output}</pre>
                    </div>
                  )}
                  {!r?.output && !isRunning && <div style={{ padding:"5px 14px 10px", fontSize:11, color:C.stone4 }}>Waiting…</div>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function CustomBuilder() {
  const [tools, setTools]         = useState([]);
  const [input, setInput]         = useState("");
  const [results, setResults]     = useState([]);
  const [running, setRunning]     = useState(false);
  const [catFilter, setCatFilter] = useState("All");
  const [search, setSearch]       = useState("");

  const cats     = ["All", ...Array.from(new Set(BUILDER_TOOLS.map(t=>t.cat)))];
  const filtered = BUILDER_TOOLS.filter(t=>(catFilter==="All"||t.cat===catFilter)&&(!search||t.name.toLowerCase().includes(search.toLowerCase())));

  const add    = tool => { if (tools.length>=4||tools.find(t=>t.slug===tool.slug)) return; setTools(p=>[...p,tool]); };
  const remove = slug => setTools(p=>p.filter(t=>t.slug!==slug));

  const run = async () => {
    if (!input.trim()||tools.length===0) return;
    setRunning(true);
    setResults(tools.map(t=>({ tool:t.name, icon:t.icon, output:"", status:"idle" })));
    let cur = input;
    for (let i=0;i<tools.length;i++) {
      setResults(p=>p.map((r,j)=>j===i?{...r,status:"running"}:r));
      try {
        const text = await ai(`You are a helpful assistant. Task: Apply the "${tools[i].name}" tool to the following input. Be clear, structured, and practical.`, cur);
        cur = text;
        setResults(p=>p.map((r,j)=>j===i?{...r,output:text,status:"done"}:r));
      } catch { setResults(p=>p.map((r,j)=>j===i?{...r,output:"Step failed",status:"error"}:r)); break; }
    }
    setRunning(false);
  };

  return (
    <div>
      <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:18 }}>
        <div style={{ width:34, height:34, borderRadius:9, background:C.ink1, border:`1px solid ${C.stone2}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:15 }}>🔀</div>
        <div>
          <p style={{ fontWeight:700, fontSize:14, color:C.ink }}>Custom Flow Builder</p>
          <p style={{ fontSize:11, color:C.stone4 }}>Chain up to 4 tools — each output feeds the next</p>
        </div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
        <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
          <div>
            <label style={lbl}>Starting input</label>
            <textarea style={{ ...ta, minHeight:80 }} rows={3} value={input} onChange={e=>setInput(e.target.value)} placeholder="Enter your starting content — text, ideas, notes, or a topic…" />
          </div>
          <div>
            <label style={lbl}>Flow steps ({tools.length}/4)</label>
            {tools.length===0 ? (
              <div style={{ border:`1.5px dashed ${C.stone2}`, borderRadius:10, padding:"14px", textAlign:"center", fontSize:12, color:C.stone4 }}>Select tools from the panel →</div>
            ) : (
              <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
                {tools.map((tool,i)=>(
                  <div key={tool.slug}>
                    {i>0 && <div style={{ width:1, height:12, background:C.stone2, margin:"2px auto" }} />}
                    <div style={{ display:"flex", alignItems:"center", gap:8, padding:"8px 12px", background:C.ink1, border:`1px solid ${C.stone2}`, borderRadius:9 }}>
                      <span style={{ fontSize:10, color:C.stone4, width:14, textAlign:"center" }}>{i+1}</span>
                      <span>{tool.icon}</span>
                      <span style={{ fontSize:12, flex:1, color:C.ink7 }}>{tool.name}</span>
                      <button onClick={()=>remove(tool.slug)} style={{ background:"none", border:"none", color:C.stone4, cursor:"pointer", fontSize:16, lineHeight:1 }}>×</button>
                    </div>
                  </div>
                ))}
                {tools.length<4 && <div style={{ border:`1.5px dashed ${C.stone2}`, borderRadius:10, padding:"7px 12px", fontSize:11, color:C.stone4, textAlign:"center" }}>+ Add another tool</div>}
              </div>
            )}
          </div>
          {tools.length>0 && (
            <button style={{ ...btnP, justifyContent:"center", opacity:running||!input.trim()?0.55:1, cursor:running||!input.trim()?"not-allowed":"pointer" }}
              disabled={running||!input.trim()} onClick={run}>
              {running ? <Spinner /> : "▶"} {running ? "Running…" : `Run ${tools.length}-step flow`}
            </button>
          )}
          {results.some(r=>r.output) && (
            <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
              {results.map((r,i)=>r.output?(
                <div key={i} style={{ ...card, overflow:"hidden", borderColor:r.status==="done"?C.sage1:C.red4 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:6, padding:"7px 12px", borderBottom:`1px solid ${C.stone2}`, background:C.stone1 }}>
                    <span>{r.icon}</span><span style={{ fontSize:11, color:C.stone4, flex:1 }}>Step {i+1}: {r.tool}</span>
                    <CopyBtn text={r.output} />
                  </div>
                  <div style={{ padding:10, maxHeight:110, overflowY:"auto" }}>
                    <pre style={{ whiteSpace:"pre-wrap", fontFamily:"monospace", fontSize:10, lineHeight:1.65, margin:0, color:C.ink }}>{r.output}</pre>
                  </div>
                </div>
              ):null)}
            </div>
          )}
        </div>

        {/* Tool selector */}
        <div>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search tools…"
            style={{ ...inp, fontSize:11, marginBottom:8 }} />
          <div style={{ display:"flex", flexWrap:"wrap", gap:5, marginBottom:10 }}>
            {cats.slice(0,6).map(c=><PillBtn key={c} label={c} active={catFilter===c} onClick={()=>setCatFilter(c)} />)}
          </div>
          <div style={{ maxHeight:340, overflowY:"auto", display:"flex", flexDirection:"column", gap:4, paddingRight:2 }}>
            {filtered.map(tool=>{
              const sel = !!tools.find(t=>t.slug===tool.slug);
              const dis = !sel&&tools.length>=4;
              return (
                <button key={tool.slug} onClick={()=>add(tool)} disabled={dis}
                  style={{ display:"flex", alignItems:"center", gap:8, padding:"7px 10px", borderRadius:9, textAlign:"left", cursor:dis?"not-allowed":"pointer", fontFamily:"inherit", transition:"all .15s",
                    border:`1px solid ${sel?"#0ea5e9":C.stone2}`,
                    background: sel?"rgba(14,165,233,0.08)":C.ink1,
                    opacity:dis?0.3:1 }}>
                  <span>{tool.icon}</span>
                  <span style={{ fontSize:11, flex:1, color:C.ink7 }}>{tool.name}</span>
                  <span style={{ fontSize:9, color:C.stone4 }}>{tool.cat}</span>
                  <span style={{ fontSize:12, color:sel?"#0ea5e9":C.stone4 }}>{sel?"✓":"+"}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function FlowsView({ prefillFlow, prefillInput, clearPrefill }) {
  const [catFilter, setCatFilter]   = useState("All");
  const [activeFlow, setActiveFlow] = useState(null);
  const [initInput, setInitInput]   = useState("");

  useEffect(() => {
    if (prefillFlow) {
      const f = FLOWS.find(f=>f.id===prefillFlow);
      if (f) { setActiveFlow(f); setInitInput(prefillInput||""); clearPrefill&&clearPrefill(); }
    }
  }, [prefillFlow]);

  const filtered = catFilter==="All" ? FLOWS : FLOWS.filter(f=>f.cat===catFilter);

  return (
    <div>
      {activeFlow && <FlowRunner flow={activeFlow} initInput={initInput} onClose={()=>{setActiveFlow(null);setInitInput("");}} />}

      <div style={{ display:"flex", flexWrap:"wrap", gap:6, marginBottom:18 }}>
        {FLOW_CATS.map(c=><PillBtn key={c} label={c} active={catFilter===c} onClick={()=>setCatFilter(c)} />)}
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(240px,1fr))", gap:12, marginBottom:28 }}>
        {filtered.map(flow=>(
          <div key={flow.id} style={{ ...card, padding:15, display:"flex", flexDirection:"column", position:"relative" }}>
            {flow.badge && <span style={{ position:"absolute", top:12, right:12, fontSize:9, padding:"2px 7px", borderRadius:99, background:C.amber1, border:`1px solid ${C.amber2}`, color:C.amber }}>{flow.badge}</span>}
            <div style={{ fontSize:26, marginBottom:8 }}>{flow.icon}</div>
            <span style={{ fontSize:9, fontWeight:600, color:C.stone4, textTransform:"uppercase", letterSpacing:".08em", marginBottom:4 }}>{flow.cat}</span>
            <p style={{ fontWeight:700, fontSize:13, color:C.ink, marginBottom:6 }}>{flow.name}</p>
            <p style={{ fontSize:11, color:C.stone4, lineHeight:1.55, marginBottom:12, flex:1 }}>{flow.desc}</p>
            <div style={{ display:"flex", alignItems:"center", flexWrap:"wrap", gap:4, marginBottom:14 }}>
              {flow.steps.map((step,i)=>(
                <span key={step.id} style={{ display:"flex", alignItems:"center", gap:3 }}>
                  <span style={{ fontSize:10, padding:"2px 7px", borderRadius:99, background:C.ink1, color:C.stone4, border:`1px solid ${C.stone2}` }}>{step.icon} {step.name}</span>
                  {i<flow.steps.length-1 && <span style={{ fontSize:10, color:C.stone2 }}>→</span>}
                </span>
              ))}
            </div>
            <button style={{ ...btnP, justifyContent:"center", width:"100%" }} onClick={()=>{setActiveFlow(flow);setInitInput("");}}>
              ▶ Run Flow
            </button>
          </div>
        ))}
      </div>

      <div style={{ borderTop:`1px solid ${C.stone2}`, paddingTop:24 }}>
        <CustomBuilder />
      </div>
    </div>
  );
}

// ── Main Relay component ──────────────────────────────────────────────────────
export default function Relay() {
  const [tab, setTab]                   = useState("leads");
  const [flowPrefill, setFlowPrefill]   = useState(null);

  const handleFlowLead = lead => {
    setFlowPrefill({
      flow: "lead-outreach-followup",
      input: `${lead.name} at ${lead.company}. Industry: ${lead.industry}. ${lead.description} Location: ${lead.location}. Size: ${lead.size}.`,
    });
    setTab("flows");
  };

  const HEADERS = {
    leads:        { badge:"👥 Lead Generator",  title:"Find your target leads",              sub:"Describe your ideal customer and get a structured list with one-click outreach generation." },
    receptionist: { badge:"💬 AI Receptionist", title:"Handle every message professionally", sub:"Paste any incoming message and get a professional reply with a suggested next action." },
    flows:        { badge:"⚡ Flows",            title:"Chain tools. Automate workflows.",    sub:"Pre-built multi-step flows or build your own — output of each step feeds the next." },
  };
  const h = HEADERS[tab];

  return (
    <>
      <style>{`@keyframes relay-spin { to { transform: rotate(360deg); } }`}</style>
      {/* Outer wrapper — flush in RevPilot panel: no border/radius/shadow */}
      <div style={{ fontFamily:"var(--ff-body,'DM Sans',system-ui,sans-serif)", background:"var(--bg,#070b12)", minHeight:"100%", borderRadius:0, border:"none", overflow:"hidden", boxShadow:"none" }}>

        {/* Internal nav bar */}
        <header style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"0 20px", height:52, background:"var(--surface,#0d1420)", borderBottom:`1px solid ${C.stone2}` }}>
          <div style={{ display:"flex", alignItems:"center", gap:9 }}>
            <div style={{ width:26, height:26, borderRadius:7, background:"linear-gradient(135deg,#0ea5e9,#8b5cf6)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
              <svg width="13" height="13" viewBox="0 0 14 14" fill="none"><path d="M2 7h4M8 7h4M6 3l-4 4 4 4M8 3l4 4-4 4" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </div>
            <span style={{ fontFamily:"var(--ff-display,'Syne',sans-serif)", fontSize:15, fontWeight:700, letterSpacing:"-.02em", color:C.ink }}>Relay</span>
          </div>
          <nav style={{ display:"flex", gap:2 }}>
            {NAV.map(n=>(
              <button key={n.id} onClick={()=>setTab(n.id)}
                style={{ padding:"5px 12px", borderRadius:7, fontSize:11.5, fontWeight:500, cursor:"pointer", border:"none", fontFamily:"inherit", transition:"all .15s",
                  background: tab===n.id ? "rgba(255,255,255,0.07)" : "transparent",
                  color: tab===n.id ? C.ink : C.stone4 }}>
                {n.label}
              </button>
            ))}
          </nav>
        </header>

        {/* Scrollable content */}
        <div style={{ overflowY:"auto", maxHeight:"calc(100vh - 112px)", padding:"20px 20px 32px" }}>
          {/* Section header */}
          <div style={{ marginBottom:20 }}>
            <span style={{ display:"inline-flex", alignItems:"center", gap:6, padding:"3px 10px", borderRadius:99, background:C.ink1, border:`1px solid ${C.stone2}`, fontSize:10, color:C.stone4, fontWeight:500, marginBottom:8 }}>{h.badge}</span>
            <h2 style={{ fontFamily:"var(--ff-display,'Syne',sans-serif)", fontSize:22, fontWeight:700, letterSpacing:"-.02em", color:C.ink, marginBottom:5 }}>{h.title}</h2>
            <p style={{ fontSize:12, color:C.stone4, lineHeight:1.6, maxWidth:480 }}>{h.sub}</p>
          </div>

          {tab==="leads"        && <LeadGen onFlowLead={handleFlowLead} />}
          {tab==="receptionist" && <Receptionist />}
          {tab==="flows"        && <FlowsView prefillFlow={flowPrefill?.flow} prefillInput={flowPrefill?.input} clearPrefill={()=>setFlowPrefill(null)} />}
        </div>
      </div>
    </>
  );
}
