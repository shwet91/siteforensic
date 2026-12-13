"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, CircleHelp, ShieldCheck } from "lucide-react";
import { useShell } from "@/components/site-shell";

const plans = [
  { name: "Free", description: "Basic forensic analysis with limited features", monthly: 0, action: "Start Free", note: "Account required to unlock reports" },
  { name: "Pro", description: "Advanced forensic analysis with premium features", monthly: 29, action: "Request Early Access", note: "per month", popular: true },
  { name: "Business", description: "Advanced analysis with team features", monthly: 99, action: "Request Early Access", note: "per month" },
  { name: "Enterprise", description: "Unlimited analyses with enterprise features", monthly: 499, action: "Contact Sales", note: "per month" },
];
const comparison = [
  ["Website Analysis","Basic","Advanced","Advanced","Advanced"],
  ["Analyses per month","3","100","250","Unlimited"],
  ["History retention","7 days","30 days","90 days","1 year"],
  ["Technology detection","Limited","Full","Full","Full"],
  ["E-commerce detection","❌","✓","✓","✓"],
  ["Security insights","❌","Basic","Advanced","Advanced"],
  ["Export capabilities","❌","PDF, CSV","PDF, CSV, JSON","All formats"],
  ["API access","❌","❌","Basic","Advanced"],
  ["White-label reports","❌","❌","✓","✓"],
  ["Team seats","1","1","3","10+"],
  ["Bulk analysis","❌","❌","✓","✓"],
  ["Custom dashboard","❌","❌","✓","✓"],
  ["Support","Community","Email","Priority","Dedicated"],
  ["SLA guarantees","❌","❌","❌","✓"],
  ["SSO integration","❌","❌","❌","✓"],
];
const faqs = [
  ["What counts as an analysis?","Each time you analyze a unique URL, it counts as one analysis. Re-analyzing the same URL within 24 hours doesn't count against your quota. All analysis results are saved in your Analysis History, allowing you to access previous results without needing to re-analyze the same URL."],
  ["Can I upgrade or downgrade my plan?","Yes, you can change your plan at any time. When upgrading, you'll be charged the prorated difference. When downgrading, your new plan will take effect at the end of your current billing period."],
  ["Do unused analyses roll over?","No, unused analyses don't roll over to the next billing period. They reset at the beginning of each new billing cycle."],
  ["What payment methods do you accept?","Autonomous API requests settle instantly via the x402 v2 protocol in USDC on Base Mainnet ($0.002–$0.05 per call). Pro, Business, and Enterprise SaaS seats are provisioned through Early Access invoicing via our Contact page while global Merchant-of-Record card billing is finalized."],
  ["Is there a refund policy?","We offer a 14-day money-back guarantee for all paid plans. If you're not satisfied with our service, contact us within 14 days of your purchase for a full refund."],
];

export default function PricingPage() {
  const [annual, setAnnual] = useState(false);
  const { openAuth } = useShell();
  return <main id="main-content" className="standard-main section-wrap pricing-page">
    <div className="page-heading centered"><h1>Pricing Plans</h1><p>Pay-per-call autonomously with Base USDC via x402 right now, or request Early Access for monthly SaaS team seats.</p></div>
    <div className="pricing-banner"><div><div className="eyebrow"><ShieldCheck size={14}/> LIVE TODAY • PERMISSIONLESS X402 API</div><h2>$0.002 – $0.05 USDC per forensic call on Base Mainnet</h2><p>Autonomous agents and scripts settle programmatically via EIP-3009 USDC headers with free cache-hit reuse. Monthly SaaS tiers below provision via Early Access invoicing while global Merchant-of-Record card checkout is completed.</p></div><div className="pricing-banner-links"><Link className="button button-primary" href="/x402">Inspect x402 Docs <ArrowRight size={15}/></Link><Link className="button button-secondary" href="/.well-known/x402">/.well-known/x402</Link></div></div>
    <div className="billing-toggle"><span className={!annual ? "on" : ""}>Monthly</span><button type="button" aria-label="Toggle billing interval" aria-pressed={annual} onClick={()=>setAnnual(!annual)} className={annual?"toggled":""}><span/></button><span className={annual ? "on" : ""}>Annual <strong>(Save 16.7%)</strong></span></div>
    <div className="pricing-cards">{plans.map(plan => <article key={plan.name} className={plan.popular ? "plan-card popular" : "plan-card"}>{plan.popular && <span className="popular-badge">MOST POPULAR</span>}<h3>{plan.name}</h3><p>{plan.description}</p><div className="plan-price">{plan.monthly ? `$${(plan.monthly*(annual?10/12:1)).toFixed(2)}` : "Free"}</div><small>{plan.note}</small>{plan.name === "Free" ? <button className="button button-secondary" onClick={openAuth}>{plan.action}</button> : <Link className={plan.popular ? "button button-primary" : "button button-secondary"} href={`/contact?subject=${encodeURIComponent(plan.name+" Plan "+(plan.name==="Enterprise"?"Inquiry":"Early Access Inquiry"))}`}>{plan.action}</Link>}</article>)}</div>
    <div className="table-scroll"><table className="comparison-table" aria-label="SiteForensic plan feature comparison matrix"><thead><tr>{["Features","Free","Pro","Business","Enterprise"].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{comparison.map(row=><tr key={row[0]}>{row.map((cell,i)=><td key={i}>{i===0?<>{cell} <span title={cell} className="help-icon"><CircleHelp size={13}/></span></>:cell}</td>)}</tr>)}</tbody></table></div>
    <div className="custom-solution"><h2>Need a custom solution?</h2><p>We offer custom plans for organizations with specific needs. Contact our sales team to discuss your requirements.</p><Link className="button button-primary" href="/contact?subject=Enterprise%20Plan%20Inquiry">Contact Sales <ArrowRight size={15}/></Link></div>
    <div className="faq"><h2>Frequently Asked Questions</h2>{faqs.map(([q,a])=><div key={q}><h3>{q}</h3><p>{a}</p></div>)}</div>
  </main>;
}
