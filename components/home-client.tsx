"use client";
/* eslint-disable react/jsx-no-comment-textnodes */

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Activity, ArrowRight, Bot, Braces, Check, ChevronDown, CircleGauge, Clock3, Copy, Download, Fingerprint, Globe, LockKeyhole, Network, Radar, Search, Server, Shield, ShieldCheck, Terminal, Trophy, Zap } from "lucide-react";
import { useShell } from "./site-shell";

const targets = ["cloudflare.com", "netlify.com", "openai.com", "stripe.com", "producthunt.com", "noexcuses.tech"];
const metrics = [
  { code: "01 // STACK", number: "3,230", suffix: "+", name: "Tech Signatures", detail: "Frameworks, CMS, CDNs & libraries fingerprinted.", icon: Fingerprint },
  { code: "02 // WIRE", number: "< 100", suffix: " ms", name: "DNS & TLS Latency", detail: "Sub-100ms authoritative DNS & FIPS 203 TLS probing.", icon: Zap },
  { code: "03 // AUDIT", number: "15", suffix: "+", name: "Forensic Modules", detail: "Defensive headers, PQC, crawl policy & threat risk.", icon: ShieldCheck },
  { code: "04 // X402", number: "$0.002", suffix: "", name: "Entry x402 Rate", detail: "Sub-cent autonomous USDC queries on Base Mainnet.", icon: CircleGauge },
];
const features = [
  { code: "MOD_01 // FINGERPRINT & DEFENSE", title: "3,230+ Tech Signatures & Defensive Headers", detail: "Uncover frameworks, CDNs, hosting, and tracking across a massive database. Simultaneously audit HSTS, CSP, and defensive headers with fix-prioritized risk recommendations.", icon: Fingerprint },
  { code: "MOD_03 // SEARCH & AI-READY", title: "AI Crawler Preflight & Instant Discovery", detail: "Inspect robots.txt policies for GPTBot, ClaudeBot, and Perplexity. Verify llms.txt structure and benchmark WAF friction before your autonomous crawlers ingest a page.", icon: Bot },
  { code: "MOD_04 // SET AND AUTOPAY", title: "Permissionless x402 Micropayments", detail: "Empower autonomous agents to query micro-endpoints, starting at $0.002 USDC on Base Mainnet. No subscriptions, no API key rotation, no permissions gatekeepers.", icon: Radar },
];
const reportTabs = ["Executive Brief", "Architecture", "Security & Trust", "Performance & SEO", "Stack, Infra & AI", "All Signals"];

function cleanDomain(value: string) { return value.trim().replace(/^https?:\/\//i, "").replace(/\/$/, "").split("/")[0].toLowerCase(); }

export function HomeClient() {
  const router = useRouter();
  const params = useSearchParams();
  const { openAuth } = useShell();
  const queryDomain = cleanDomain(params.get("url") || "");
  const [url, setUrl] = useState(queryDomain);
  const [activeTab, setActiveTab] = useState("Executive Brief");
  const [expanded, setExpanded] = useState("");
  const [search, setSearch] = useState("");
  const [copied, setCopied] = useState("");
  useEffect(() => {
    const onHistory = () => setUrl(cleanDomain(new URLSearchParams(window.location.search).get("url") || ""));
    window.addEventListener("popstate", onHistory);
    return () => window.removeEventListener("popstate", onHistory);
  }, []);

  const submit = (value = url) => {
    const domain = cleanDomain(value);
    if (!domain || !/^[a-z\d][a-z\d.-]+\.[a-z]{2,}$/i.test(domain)) return;
    setUrl(domain); setActiveTab("Executive Brief");
    router.push(`/?url=${encodeURIComponent(domain)}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const copy = async (value: string, name: string) => { await navigator.clipboard.writeText(value); setCopied(name); setTimeout(() => setCopied(""), 1600); };

  if (queryDomain) return <main id="main-content" className="report-main section-wrap">
    <form className="report-search scan-form" onSubmit={(event) => { event.preventDefault(); submit(); }} aria-label="Analyze website"><Terminal size={20} /><input aria-label="Website URL to analyze" value={url} onChange={e => setUrl(e.target.value)} /><button className="button button-primary" type="submit">INSPECT <ArrowRight size={16} /></button></form>
    <div className="guest-banner"><span className="eyebrow-box">■ GUEST PASS · 1 OF 1 FREE SCAN</span><span>Full report &amp; 1-click patches unlocked — sign up free for 3 bonus scans &amp; saved history.</span><button className="button button-primary" onClick={openAuth}>UNLOCK 3 FREE SCANS <ArrowRight size={15}/></button></div>
    <div className="report-box">
      <div className="report-heading"><div><div className="eyebrow-box">■ FORENSIC PREVIEW <span className="status-dot" /> 28 / 28 signals</div><span className="report-meta">// TLS Certificate Chain &amp; HTTP Security</span><h1>{queryDomain} <a href={`https://${queryDomain}`} target="_blank" rel="noreferrer" aria-label={`Open ${queryDomain} in new tab`}><ArrowRight size={17}/></a></h1><div className="report-tags"><span>HTTP / DNS PROBE</span><span>TLS 1.3 · ML-KEM</span><span>v2.0 Engine</span></div></div><div className="report-actions"><button onClick={() => copy(queryDomain,"url")}>{copied === "url" ? <Check size={14}/> : <Copy size={14}/>} Copy URL</button><button onClick={() => copy(`SiteForensic preview for ${queryDomain}`,"summary")}>{copied === "summary" ? <Check size={14}/> : <Copy size={14}/>} Copy Summary</button><button onClick={() => {const blob = new Blob([JSON.stringify({domain:queryDomain,notice:"Visual preview only. No live security audit was performed."},null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`${queryDomain}-preview.json`;a.click();URL.revokeObjectURL(a.href);}}><Download size={14}/> JSON</button></div></div>
      <div className="report-chip-row"><button>CDN: {queryDomain.includes("cloudflare") ? "Cloudflare" : "Unknown"}</button><button>CMS: Custom/Unknown</button><button>25 Tech Signals</button></div>
      <div className="preview-note">Visual preview of the report workspace. Live forensic probing, score verification, and account services require the original SiteForensic backend.</div>
    </div>
    <div className="report-tabs"><div className="report-tab-list">{reportTabs.map((tab,i) => {const Icon = [Activity,Network,Shield,Clock3,Server,Braces][i];return <button key={tab} className={activeTab===tab?"active":""} onClick={() => setActiveTab(tab)}><Icon size={15}/>{tab}</button>})}</div><label className="report-filter"><Search size={15}/><input placeholder="Search all forensic signals" value={search} onChange={e=>setSearch(e.target.value)}/></label></div>
    <div className="report-content"><div className="score-card corner-card"><div className="score-top"><div><div className="score-title"><Trophy size={20}/> Site Forensic Score</div><div className="eyebrow muted">// Live Forensic Probe Sequence · Methodology v2.0</div><a href={`https://${queryDomain}`} target="_blank" rel="noreferrer">https://{queryDomain}</a></div><span className="score-badge">V2.0 ENGINE</span></div><div className="score-body"><div className="score-ring">—<small>/100</small></div><div><strong>Awaiting verified telemetry</strong><p>Run a live scan with the original SiteForensic service to generate the score, percentile, and remediation list.</p></div></div></div><div className="report-stat-stack">{["Security & PQC","HTTP Baseline","SEO, AI & Accessibility","Email & Privacy"].map((name,i) => <button key={name} onClick={() => setExpanded(expanded===name?"":name)}><span className="report-stat-icon">{[<Shield key="a" size={18}/>,<Zap key="b" size={18}/>,<Globe key="c" size={18}/>,<LockKeyhole key="d" size={18}/>][i]}</span><span><strong>{name}</strong><small>Open detailed findings</small></span><span className="stat-pending">WAIT</span><ChevronDown size={16}/>{expanded===name && <em>Verified data is available through the original scanning service.</em>}</button>)}</div></div>
    <div className="report-pqc corner-card"><div className="eyebrow">+ POST-QUANTUM CRYPTOGRAPHY · NIST FIPS 203 (ML-KEM) · EO 14412</div><h2>Post-Quantum and Cipher Posture</h2><p>Probe RFC 8446 TLS 1.3 key exchange on <strong>{queryDomain}</strong> to assess ML-KEM readiness and legacy TLS fallback.</p><Link className="button button-secondary" href="/pqc-index">VIEW READINESS INDEX <ArrowRight size={15}/></Link></div>
  </main>;

  return <main id="main-content" className="home-main section-wrap"><section className="home-section"><div className="hero-intro"><div className="hero-kicker"><span className="tiny-square" /> // HTTP 402 PROTOCOL NATIVE · AUTONOMOUS WEB INTELLIGENCE</div><Link href="/pqc-index" className="hero-banner"><Shield size={16}/><span>DEC 2026 EO 14412: POST-QUANTUM READINESS INDEX</span><ArrowRight size={16}/></Link><h1>The Forensic Intelligence Layer for the <span>Autonomous Web</span></h1><p>Instant full-stack technical audits for human engineers. Permissionless micro-endpoints for autonomous AI agents, uncovering tech stacks, defensive security posture, AI crawler permissions, and threat vectors in seconds.</p></div>
    <div className="search-area"><form className="scan-form" onSubmit={(event)=>{event.preventDefault();submit();}} aria-label="Analyze website"><Terminal size={20}/><input id="url-input" aria-label="Website URL to analyze" placeholder="Enter cloudflare.com to analyze" value={url} onChange={e=>setUrl(e.target.value)} /><button className="button button-primary" type="submit">INSPECT <ArrowRight size={16}/></button></form><div className="target-row"><span>TARGET:</span>{targets.map(t=><button type="button" key={t} onClick={()=>submit(t)}>{t}</button>)}</div><div className="search-hint">Press <kbd>Enter</kbd> to inspect · Sub-second forensic telemetry</div></div>
    <div className="home-detail"><div className="ledger-heading"><span>TELEMETRY_LEDGER // VERIFIED_CAPABILITIES</span><span>BASE_MAINNET · EIP-3009 · ZERO_API_KEY</span></div><div className="metrics-grid">{metrics.map(({code,number,suffix,name,detail,icon:Icon})=><div className="metric" key={code}><div className="metric-top"><span>{code}</span><Icon size={17}/></div><div className="metric-number">{number}<em>{suffix}</em></div><div className="metric-name">{name}</div><p>{detail}</p></div>)}</div><div className="feature-grid">{features.map(({code,title,detail,icon:Icon})=><article className="feature-card" key={code}><div className="feature-code"><span>{code}</span><Icon className="feature-icon" size={30}/></div><h3>{title}</h3><p>{detail}</p></article>)}</div><div className="home-cta"><div><span className="eyebrow-box"><Activity size={13}/> X402 PROTOCOL · AUTONOMOUS MICRO-ENDPOINTS</span><h2>Build Autonomous Agents That Query &amp; Micropay</h2><p>SiteForensic exposes modular micro-endpoints for tech stack detection, defensive security, AI crawler clearance, and threat scoring. Your agents can query directly over HTTP 402 with per-call USDC settlements on Base Mainnet: no API keys or subscriptions required.</p></div><Link className="button button-primary" href="/x402">EXPLORE X402 DOCS <ArrowRight size={16}/></Link></div></div>
  </section></main>;
}
