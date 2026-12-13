"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import { ArrowRight, CircleHelp, Eye, EyeOff, Moon, Search, Shield, Sparkles, Sun, X } from "lucide-react";

type ShellContextType = { openAuth: () => void };
const ShellContext = createContext<ShellContextType>({ openAuth: () => {} });
export const useShell = () => useContext(ShellContext);

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [theme, setTheme] = useState("dark");
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"password" | "code">("password");
  const [showPassword, setShowPassword] = useState(false);
  const [authMessage, setAuthMessage] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authCode, setAuthCode] = useState("");
  const [authStep, setAuthStep] = useState<"email" | "otp" | "verified">("email");
  const [signedInEmail, setSignedInEmail] = useState("");
  const [authPending, setAuthPending] = useState(false);
  const [authSuccess, setAuthSuccess] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("siteforensic-theme") || "dark";
    requestAnimationFrame(() => setTheme(saved));
    document.documentElement.dataset.theme = saved;
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    localStorage.setItem("siteforensic-theme", next);
    document.documentElement.dataset.theme = next;
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setAuthOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const requestEmailCode = async () => {
    if (authPending) return;
    setAuthPending(true);
    setAuthMessage("");
    setAuthSuccess(false);
    try {
      const response = await fetch("/api/auth/email-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: authEmail.trim() }),
      });
      const result = await response.json() as { ok?: boolean; message?: string };
      const success = response.ok && result.ok === true;
      setAuthSuccess(success);
      setAuthMessage(result.message || "The verification request could not be completed.");
      if (success) {
        setAuthCode("");
        setAuthStep("otp");
      }
    } catch {
      setAuthMessage("The authentication service is unavailable. Please try again.");
    } finally {
      setAuthPending(false);
    }
  };

  const verifyEmailCode = async () => {
    if (authPending) return;
    setAuthPending(true);
    setAuthMessage("");
    setAuthSuccess(false);
    try {
      const response = await fetch("/api/auth/verify-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: authCode.trim() }),
      });
      const result = await response.json() as { ok?: boolean; email?: string; message?: string };
      const success = response.ok && result.ok === true;
      setAuthSuccess(success);
      setAuthMessage(success ? "" : result.message || "The code could not be verified.");
      if (success) {
        setSignedInEmail(result.email || authEmail.trim());
        setAuthStep("verified");
        setAuthCode("");
      }
    } catch {
      setAuthMessage("The authentication service is unavailable. Please try again.");
    } finally {
      setAuthPending(false);
    }
  };

  return (
    <ShellContext.Provider value={{ openAuth: () => { setAuthMessage(""); setAuthSuccess(false); setAuthOpen(true); } }}>
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <header className="site-header">
        <div className="header-inner">
          <Link href="/" className="brand" aria-label="SiteForensic Home">
            <span className="brand-row"><Search className="brand-mark" strokeWidth={2.4} /><span>SiteForensic</span></span>
            <span className="brand-sub"><strong>Website Intelligence</strong> &amp; x402 Forensics<span className="brand-block">▣</span></span>
          </Link>
          <nav className="header-nav" aria-label="Main navigation">
            <Link className={pathname === "/pqc-index" ? "nav-pill active" : "nav-pill"} href="/pqc-index"><Shield size={14} /> PQC Index</Link>
            <Link className={pathname === "/x402" || pathname === "/docs" ? "nav-pill active" : "nav-pill"} href="/x402"><span className="status-dot" /> x402 Protocol <small>BASE</small></Link>
            <button className="theme-button" onClick={toggleTheme} type="button" aria-label="Dark mode" title="Toggle theme">{theme === "dark" ? <Moon size={22} /> : <Sun size={22} />}</button>
            <button className="button button-primary sign-in" onClick={() => setAuthOpen(true)} type="button">{signedInEmail ? "ACCOUNT" : "SIGN IN"}</button>
          </nav>
        </div>
      </header>
      <div className="page-frame">{children}</div>
      <footer className="site-footer">
        <div className="footer-top">
          <div className="footer-brand"><Link href="/"><Search size={18} /> SiteForensic</Link><span className="footer-sep">/</span><span>The Forensic Intelligence Layer for the Autonomous Web</span></div>
          <nav className="footer-nav" aria-label="Footer navigation">
            <Link className="footer-green" href="/x402">● x402 API</Link><Link href="/llms.txt">llms.txt</Link><Link href="/.well-known/x402">/.well-known/x402</Link><Link href="/pricing">Pricing</Link><Link href="/contact">Contact</Link><Link href="/privacy-policy">Privacy</Link><Link href="/terms-and-conditions">Terms</Link>
          </nav>
        </div>
        <div className="footer-bottom">
          <div>© 2026 SiteForensic. All rights reserved. <span>·</span> Built by <a href="https://github.com/Sterlites" target="_blank" rel="noreferrer">Sterlites (RDx)</a> <span>·</span> <a href="https://x.com/SiteForensic" target="_blank" rel="noreferrer">𝕏 Follow @SiteForensic</a></div>
          <div className="footer-badges"><span>NET: BASE (8453) · USDC</span><span>PROTO: x402 v2</span></div>
        </div>
      </footer>
      {authOpen && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setAuthOpen(false); }}>
        <div className="auth-modal" role="dialog" aria-modal="true" aria-label="Account authentication">
          <div className="modal-top mono"><span><span className="status-dot" /> AUTH_TERMINAL // SITEFORENSIC</span><button aria-label="Close authentication modal" onClick={() => setAuthOpen(false)}><X size={17} /></button></div>
          <div className="modal-body">
            <h2>{authMode === "code" ? authStep === "verified" ? "Email Verified" : "Instant Email Code" : "Welcome Back"}</h2><p>{authMode === "code" ? authStep === "otp" ? `Enter the 6-digit code sent to ${authEmail.trim()}` : authStep === "verified" ? "Your account is ready to use" : "Passwordless 6-digit verification for new or returning accounts" : "Sign in with your account credentials"}</p>
            {authStep !== "verified" && <div className="segmented auth-tabs" role="tablist" aria-label="Authentication method"><button type="button" role="tab" aria-selected={authMode === "code"} disabled={authPending} className={authMode === "code" ? "selected" : ""} onClick={() => { setAuthMode("code"); setAuthMessage(""); setAuthSuccess(false); }}>✉ EMAIL CODE</button><button type="button" role="tab" aria-selected={authMode === "password"} disabled={authPending} className={authMode === "password" ? "selected" : ""} onClick={() => { setAuthMode("password"); setAuthMessage(""); setAuthSuccess(false); }}>⚿ PASSWORD</button></div>}
            {authMode === "code" && authStep === "verified" ? <div className="auth-verified"><Sparkles size={22} /><strong>Signed in as {signedInEmail}</strong><span>Your email code has been verified.</span><button className="button button-primary auth-submit" type="button" onClick={() => setAuthOpen(false)}>Continue <ArrowRight size={16} /></button></div> : <form onSubmit={(event) => { event.preventDefault(); if (authMode === "password") { setAuthMessage("Authentication requires the original SiteForensic account service."); } else if (authStep === "otp") { void verifyEmailCode(); } else { void requestEmailCode(); } }}>
              {(authMode === "password" || authStep === "email") && <label>Email Address<input type="email" required maxLength={254} placeholder={authMode === "code" ? "your.email@example.com" : "john.doe@company.com"} value={authMode === "code" ? authEmail : undefined} onChange={authMode === "code" ? e => setAuthEmail(e.target.value) : undefined} /></label>}
              {authMode === "code" && authStep === "email" && <div className="code-hint"><Sparkles size={16} /> Enter your email to receive an instant verification code. Completely free.</div>}
              {authMode === "code" && authStep === "otp" && <><div className="otp-email-row"><span>{authEmail.trim()}</span><button type="button" disabled={authPending} onClick={() => { setAuthStep("email"); setAuthCode(""); setAuthMessage(""); }}>Change email</button></div><label>Verification Code<input className="otp-input" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" minLength={6} maxLength={6} required placeholder="000000" value={authCode} onChange={(event) => setAuthCode(event.target.value.replace(/\D/g, "").slice(0, 6))} autoFocus /></label><div className="code-hint"><Sparkles size={16} /> Enter the fresh code from your email. Each code can be used only once.</div></>}
              {authMode === "password" && <label>Password <button type="button" className="field-link" onClick={() => setAuthMessage("Password recovery requires the original SiteForensic account service.")}>Forgot password?</button><span className="password-wrap"><input type={showPassword ? "text" : "password"} required placeholder="Enter your password" /><button type="button" aria-label="Show password" onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>}
              {authMode === "password" && <div className="auth-extra"><label><input type="checkbox" /> Remember me</label><button type="button" onClick={() => setAuthMode("code")}>Sign in with code</button></div>}
              <button className="button button-primary auth-submit" type="submit" disabled={authPending}>{authMode === "code" ? authStep === "otp" ? authPending ? "Verifying Code..." : "Verify Code" : authPending ? "Requesting Code..." : "Get Verification Code" : "Sign In"} <ArrowRight size={16} /></button>
              {authMode === "code" && authStep === "otp" && <button className="auth-resend" type="button" disabled={authPending} onClick={() => void requestEmailCode()}>Resend code</button>}
            </form>}
            {authMessage && <p className={authSuccess ? "form-notice success" : "form-notice"} role={authSuccess ? "status" : "alert"}><CircleHelp size={15} />{authMessage}</p>}
            {authStep !== "verified" && <div className="auth-bottom">{authMode === "code" ? "Existing account? " : "New here or passwordless? "}<button type="button" onClick={() => { setAuthMode(authMode === "code" ? "password" : "code"); setAuthMessage(""); setAuthSuccess(false); }}>{authMode === "code" ? "Sign in with password" : "Use instant email code"}</button></div>}
          </div>
        </div>
      </div>}
    </ShellContext.Provider>
  );
}
