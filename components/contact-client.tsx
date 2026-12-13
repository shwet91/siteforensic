"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Send } from "lucide-react";

const subjects=["Sales Inquiry","Pro Plan Early Access Inquiry","Business Plan Early Access Inquiry","Enterprise Plan Inquiry","Technical Support","Billing Question","Feature Request","Other"];
export function ContactClient(){
  const params=useSearchParams();const preset=params.get("subject")||"Sales Inquiry";const [subject,setSubject]=useState(subjects.includes(preset)?preset:"Sales Inquiry");const [notice,setNotice]=useState("");
  return <main id="main-content" className="standard-main section-wrap contact-page"><div className="page-heading centered"><h1>Contact Us</h1><p>Have questions or need assistance? We&apos;re here to help.</p></div><form className="contact-form" onSubmit={e=>{e.preventDefault();setNotice("This local clone has no message delivery service configured. Your message was not sent.");}}><div className="form-grid"><label>Your Name<input required id="name" placeholder="John Doe" autoComplete="name"/></label><label>Your Email<input required type="email" placeholder="john.doe@example.com" autoComplete="email"/></label></div><label>Subject<select id="subject" value={subject} onChange={e=>setSubject(e.target.value)}>{subjects.map(s=><option key={s}>{s}</option>)}</select></label><label>Message<textarea required id="message" placeholder="How can we help you?" rows={7}/></label><div className="contact-form-end">{notice && <p role="status">{notice}</p>}<button className="button button-primary" type="submit"><Send size={16}/> Send Message</button></div></form></main>;
}
