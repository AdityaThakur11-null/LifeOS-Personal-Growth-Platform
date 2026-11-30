"use client";

import Link from "next/link";
import Brand from "../Brand";
import ThemeToggle from "../ThemeToggle";
import { useAuth } from "../Providers";

export default function LandingNav() {
  const { status } = useAuth();
  return (
    <header className="lnav">
      <div className="lnav__in">
        <Brand />
        <nav className="lnav__links" aria-label="Sections">
          <a href="#connected">How it works</a>
          <a href="#features">Features</a>
          <a href="#faq">FAQ</a>
        </nav>
        <div className="lnav__actions">
          <ThemeToggle />
          {status === "authed" ? (
            <Link href="/dashboard" className="btn btn--primary btn--sm">Open dashboard</Link>
          ) : (
            <>
              <Link href="/login" className="btn btn--ghost btn--sm hide-sm">Log in</Link>
              <Link href="/signup" className="btn btn--primary btn--sm">Get started</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
