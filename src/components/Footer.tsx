"use client";

import React from "react";
import Link from "next/link";
import { MarigoldIcon } from "@/components/MarigoldIcon";
import { FlaskConical, HeartHandshake } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-background text-foreground py-16 px-6 border-t border-border mt-auto font-sans">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row justify-between gap-12 lg:gap-8">
        {/* Brand & Mission Statement */}
        <div className="space-y-4 lg:w-1/3">
          <div className="font-serif font-medium text-foreground text-xl flex items-center gap-3">
            <MarigoldIcon className="w-7 h-7 flex-shrink-0 text-primary drop-shadow-2xs" />
            <span>Marigold Insights</span>
          </div>
          <p className="text-secondary text-sm leading-relaxed max-w-sm">
            Data stories about where you live. Public data for every U.S. county, right in your browser, with the sources attached.
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-2">
            <span className="bg-muted text-secondary px-3 py-1 rounded-full text-xs font-medium tracking-wide border border-border-soft inline-block tabular-nums">
              Engine v1.3.0
            </span>
            <span className="bg-[#2D5A3D]/10 text-[#2D5A3D] px-3 py-1 rounded-full text-xs font-semibold tracking-wide border border-[#2D5A3D]/20 inline-block">
              Zero-PII Verified
            </span>
          </div>
        </div>

        {/* Link Columns */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 lg:w-2/3 lg:justify-items-end text-sm">
          {/* Column 1: Platform */}
          <div className="space-y-3.5 flex flex-col">
            <h4 className="font-bold text-foreground font-serif tracking-tight">Platform</h4>
            <Link
              href="/how-it-works"
              className="text-primary font-semibold hover:text-accent transition-colors"
            >
              How It Works
            </Link>
            <Link href="/data-stories" className="text-secondary hover:text-primary transition-colors">
              Data Stories
            </Link>
            <Link href="/county" className="text-secondary hover:text-primary transition-colors">
              Your County
            </Link>
            <Link href="/watches" className="text-secondary hover:text-primary transition-colors">
              Follow a dataset
            </Link>
            <Link href="/datasets" className="text-secondary hover:text-primary transition-colors flex items-center gap-1.5">
              <FlaskConical className="w-4 h-4 text-[#B45309]" />
              <span>Datasets</span>
            </Link>
            <Link href="/manifold" className="text-secondary hover:text-primary transition-colors">
              3D County Map
            </Link>
          </div>

          {/* Column 2: Guides & Audits */}
          <div className="space-y-3.5 flex flex-col">
            <h4 className="font-bold text-foreground font-serif tracking-tight">Guides</h4>
            <Link
              href="/for-election-officials"
              className="text-secondary hover:text-primary transition-colors font-medium"
            >
              For election officials
            </Link>
            <Link href="/playbooks" className="text-secondary hover:text-primary transition-colors">
              14 Audit Playbooks
            </Link>
            <Link href="/registry" className="text-secondary hover:text-primary transition-colors">
              50-State Voter Registry
            </Link>
            <Link href="/compliance" className="text-secondary hover:text-primary transition-colors">
              FEMA &amp; Zero-PII Standards
            </Link>
            <Link href="/privacy" className="text-secondary hover:text-primary transition-colors">
              Privacy &amp; Terms
            </Link>
          </div>

          {/* Column 3: Support & Corporate */}
          <div className="space-y-3.5 flex flex-col">
            <h4 className="font-bold text-foreground font-serif tracking-tight">Mission &amp; Support</h4>
            <Link
              href="/partnership"
              className="text-primary font-bold hover:text-accent transition-colors flex items-center gap-1.5"
            >
              <HeartHandshake className="w-4 h-4" />
              <span>Support Marigold</span>
            </Link>
            <Link href="/deploy" className="text-secondary hover:text-primary transition-colors">
              Bring to Your State
            </Link>
            <Link href="/updates" className="text-secondary hover:text-primary transition-colors">
              What&apos;s New
            </Link>
            <Link href="/contact" className="text-secondary hover:text-primary transition-colors">
              Contact Us
            </Link>
            <a
              href="https://colonhyphenbracket.pink"
              target="_blank"
              rel="noopener noreferrer"
              className="text-secondary hover:text-primary transition-colors"
            >
              Colon Hyphen Bracket ↗
            </a>
          </div>
        </div>
      </div>


      <div className="max-w-7xl mx-auto mt-12 pt-6 border-t border-border-soft flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
        <span className="text-xs font-semibold uppercase tracking-[0.16em] text-secondary">The family</span>
        <span className="text-foreground font-medium">❁ Marigold <span className="text-secondary font-normal">— analyze</span></span>
        <a href="https://pipes.pink" target="_blank" rel="noopener noreferrer" className="text-secondary hover:text-foreground transition-colors">||| Pipes <span className="opacity-70">— archive</span></a>
        <a href="https://asterisk.pipes.pink" target="_blank" rel="noopener noreferrer" className="text-secondary hover:text-foreground transition-colors">* Asterisk <span className="opacity-70">— publish</span></a>
        <a href="https://semi.colonhyphenbracket.pink" target="_blank" rel="noopener noreferrer" className="text-secondary hover:text-foreground transition-colors">;-] Semi <span className="opacity-70">— assist</span></a>
      </div>
      <div className="max-w-7xl mx-auto mt-14 pt-8 border-t border-border-soft flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-secondary">
        <p>
          Architected &amp; Built by{" "}
          <strong className="text-foreground font-bold">Colon Hyphen Bracket, a Wyoming LLC</strong>.
        </p>
        <p>&copy; {new Date().getFullYear()} Marigold Insights. All rights reserved.</p>
      </div>
    </footer>
  );
}
