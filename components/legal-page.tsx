import Link from "next/link";

type Section={title:string;body:string[];items?:string[]};
export function LegalPage({title,sections}:{title:string;sections:Section[]}){
  return <main id="main-content" className="legal-page section-wrap"><div className="legal-inner"><div className="page-heading centered"><h1>{title}</h1><p>Last Updated: November 27, 2026</p></div><p className="legal-disclaimer">Development clone: this is a condensed visual placeholder. Refer to the original SiteForensic website for the governing {title.toLowerCase()}.</p><nav className="legal-toc"><h2>Table of Contents</h2><ol>{sections.map((s,i)=><li key={s.title}><a href={`#section-${i+1}`}>{i+1}. {s.title}</a></li>)}</ol></nav><div className="legal-sections">{sections.map((s,i)=><section id={`section-${i+1}`} key={s.title}><h2>{i+1}. {s.title}</h2>{s.body.map(p=><p key={p}>{p}</p>)}{s.items&&<ul>{s.items.map(x=><li key={x}>{x}</li>)}</ul>}</section>)}</div><p className="legal-contact">Questions? <Link href="/contact">Contact SiteForensic</Link>.</p></div></main>
}
