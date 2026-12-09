"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import { MarigoldIcon } from "@/components/MarigoldIcon";
import {
  ChevronDown,
  ArrowRight,
  Menu,
  X,
  Globe,
  Map,
  Shield,
  Sparkles,
  Terminal,
  Code,
  FileText,
  HeartHandshake,
  Users,
  Layers,
  Radio,
  HardDrive,
  Compass,
} from "lucide-react";
import { useAuth } from "@/lib/auth/AuthContext";

export function Navbar() {
  const pathname = usePathname() || "";
  const { isAuthenticated } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<"explore" | "about" | null>(null);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header
      ref={navRef}
      className="bg-[#FAF8F5]/95 backdrop-blur-md text-[#111827] py-3.5 px-4 sm:px-8 border-b border-[#E5DEC9] sticky top-0 z-50 transition-colors"
    >
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-6">
        {/* Brand Lockup */}
        <Link
          href="/"
          className="flex items-center gap-3 group min-w-0"
          onClick={() => setOpenDropdown(null)}
        >
          <MarigoldIcon className="w-9 h-9 sm:w-10 sm:h-10 flex-shrink-0 text-[#B45309] group-hover:scale-105 transition-transform" />
          <div className="flex flex-col">
            <span className="text-lg sm:text-xl font-serif font-bold tracking-tight text-[#111827] leading-none group-hover:text-[#B45309] transition-colors">
              Marigold
            </span>
            <span className="hidden sm:block text-xs text-[#6B7280] font-medium mt-0.5 leading-none">
              Public Data Observatory
            </span>
          </div>
        </Link>

        {/* Ultra-Clear 5-Item Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-1.5 text-sm font-medium">
          <Link
            href="/how-it-works"
            onClick={() => setOpenDropdown(null)}
            className={`px-3.5 py-2.5 rounded-full transition-colors ${
              isActive("/how-it-works")
                ? "bg-[#F3EFE9] text-[#111827] font-semibold"
                : "text-[#4B5563] hover:text-[#111827] hover:bg-[#F3EFE9]/70"
            }`}
          >
            How It Works
          </Link>

          <Link
            href="/data-stories"
            onClick={() => setOpenDropdown(null)}
            className={`px-3.5 py-2.5 rounded-full transition-colors ${
              isActive("/data-stories")
                ? "bg-[#FEF3C7] text-[#B45309] font-semibold"
                : "text-[#4B5563] hover:text-[#B45309] hover:bg-[#F3EFE9]/70"
            }`}
          >
            Data Stories
          </Link>

          <Link
            href="/county"
            onClick={() => setOpenDropdown(null)}
            className={`px-3.5 py-2.5 rounded-full transition-colors ${
              isActive("/county")
                ? "bg-[#F3EFE9] text-[#111827] font-semibold"
                : "text-[#4B5563] hover:text-[#111827] hover:bg-[#F3EFE9]/70"
            }`}
          >
            County Lookup
          </Link>

          {/* Explore Dropdown (Clean 2-Column: Tools + Swim Lanes) */}
          <div
            className="relative"
            onMouseEnter={() => setOpenDropdown("explore")}
            onMouseLeave={() => setOpenDropdown(null)}
          >
            <button
              type="button"
              onClick={() => setOpenDropdown(openDropdown === "explore" ? null : "explore")}
              className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-full transition-colors cursor-pointer focus:outline-none ${
                openDropdown === "explore"
                  ? "bg-[#F3EFE9] text-[#111827] font-semibold"
                  : "text-[#4B5563] hover:text-[#111827] hover:bg-[#F3EFE9]/70"
              }`}
            >
              <span>Explore</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  openDropdown === "explore" ? "rotate-180" : ""
                }`}
              />
            </button>

            {openDropdown === "explore" && (
              <div className="absolute left-0 top-full pt-2.5 w-[560px] z-50">
                <div className="bg-white border border-[#E5DEC9] rounded-2xl shadow-xl p-6 grid grid-cols-2 gap-7 text-sm">
                  {/* Column 1: Public Data & Tools */}
                  <div className="space-y-2">
                    <div className="px-2.5 pb-2 border-b border-[#EFECE4] text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                      Data &amp; Tools
                    </div>
                    <Link
                      href="/#data-watches"
                      onClick={() => setOpenDropdown(null)}
                      className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#FAF8F5] transition-colors group"
                    >
                      <Radio className="w-4 h-4 text-[#B45309] mt-0.5 shrink-0" />
                      <div>
                        <div className="font-semibold text-[#111827] group-hover:text-[#B45309]">
                          Recurring Data Watches
                        </div>
                        <div className="text-xs text-[#6B7280] leading-snug">
                          Live Treasury, Census &amp; federal feeds
                        </div>
                      </div>
                    </Link>
                    <Link
                      href="/manifold"
                      onClick={() => setOpenDropdown(null)}
                      className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#FAF8F5] transition-colors group"
                    >
                      <Globe className="w-4 h-4 text-[#B45309] mt-0.5 shrink-0" />
                      <div>
                        <div className="font-semibold text-[#111827] group-hover:text-[#B45309]">
                          3D County Map
                        </div>
                        <div className="text-xs text-[#6B7280] leading-snug">
                          Interactive spatial visualization across states
                        </div>
                      </div>
                    </Link>
                    <Link
                      href="/sandbox"
                      onClick={() => setOpenDropdown(null)}
                      className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#FAF8F5] transition-colors group"
                    >
                      <Terminal className="w-4 h-4 text-[#B45309] mt-0.5 shrink-0" />
                      <div>
                        <div className="font-semibold text-[#111827] group-hover:text-[#B45309]">
                          Public SQL Sandbox
                        </div>
                        <div className="text-xs text-[#6B7280] leading-snug">
                          Run custom DuckDB-Wasm queries locally
                        </div>
                      </div>
                    </Link>
                    <Link
                      href="/data-prep"
                      onClick={() => setOpenDropdown(null)}
                      className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#FAF8F5] transition-colors group"
                    >
                      <HardDrive className="w-4 h-4 text-[#B45309] mt-0.5 shrink-0" />
                      <div>
                        <div className="font-semibold text-[#111827] group-hover:text-[#B45309]">
                          Offline File Chunker
                        </div>
                        <div className="text-xs text-[#6B7280] leading-snug">
                          Stream multi-GB PII files strictly offline
                        </div>
                      </div>
                    </Link>
                    <a
                      href="https://pipes.pink/download?module=marigold"
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => setOpenDropdown(null)}
                      className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#FAF8F5] transition-colors group"
                    >
                      <Layers className="w-4 h-4 text-[#B45309] mt-0.5 shrink-0" />
                      <div>
                        <div className="font-semibold text-[#111827] group-hover:text-[#B45309]">
                          Pipes.app Desktop
                        </div>
                        <div className="text-xs text-[#6B7280] leading-snug">
                          Native O(1) Rust engine for 4GB+ archives
                        </div>
                      </div>
                    </a>
                  </div>

                  {/* Column 2: Swim Lanes & Flagship Reports */}
                  <div className="space-y-2">
                    <div className="px-2.5 pb-2 border-b border-[#EFECE4] text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                      Swim Lanes &amp; Reports
                    </div>
                    <Link
                      href="/how-it-works?lane=citizens"
                      onClick={() => setOpenDropdown(null)}
                      className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#FAF8F5] transition-colors group"
                    >
                      <Users className="w-4 h-4 text-[#4B5563] mt-0.5 shrink-0" />
                      <div>
                        <div className="font-semibold text-[#111827] group-hover:text-[#B45309]">
                          For Everyday Citizens
                        </div>
                        <div className="text-xs text-[#6B7280] leading-snug">
                          Bridges, housing, hospitals &amp; local taxes
                        </div>
                      </div>
                    </Link>
                    <Link
                      href="/how-it-works?lane=writers"
                      onClick={() => setOpenDropdown(null)}
                      className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#FAF8F5] transition-colors group"
                    >
                      <Sparkles className="w-4 h-4 text-[#4B5563] mt-0.5 shrink-0" />
                      <div>
                        <div className="font-semibold text-[#111827] group-hover:text-[#B45309]">
                          For Writers &amp; Analysts
                        </div>
                        <div className="text-xs text-[#6B7280] leading-snug">
                          Data stories, PNG cards &amp; Asterisk publishing
                        </div>
                      </div>
                    </Link>
                    <Link
                      href="/how-it-works?lane=auditors"
                      onClick={() => setOpenDropdown(null)}
                      className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#FAF8F5] transition-colors group"
                    >
                      <Shield className="w-4 h-4 text-[#4B5563] mt-0.5 shrink-0" />
                      <div>
                        <div className="font-semibold text-[#111827] group-hover:text-[#B45309]">
                          For Offline PII Auditors
                        </div>
                        <div className="text-xs text-[#6B7280] leading-snug">
                          Air-gapped voter roll &amp; local record audits
                        </div>
                      </div>
                    </Link>
                    <Link
                      href="/reports/mississippi-playbook-analysis"
                      onClick={() => setOpenDropdown(null)}
                      className="flex items-start gap-3 p-2.5 rounded-xl bg-[#FAF8F5] hover:bg-[#F3EFE9] border border-[#E5DEC9] transition-colors group"
                    >
                      <FileText className="w-4 h-4 text-[#B45309] mt-0.5 shrink-0" />
                      <div>
                        <div className="font-semibold text-[#B45309]">
                          MS &amp; NC Flagship Reports
                        </div>
                        <div className="text-xs text-[#6B7280] leading-snug">
                          Full local-only benchmark case studies
                        </div>
                      </div>
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* About & Trust Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setOpenDropdown("about")}
            onMouseLeave={() => setOpenDropdown(null)}
          >
            <button
              type="button"
              onClick={() => setOpenDropdown(openDropdown === "about" ? null : "about")}
              className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-full transition-colors cursor-pointer focus:outline-none ${
                openDropdown === "about"
                  ? "bg-[#F3EFE9] text-[#111827] font-semibold"
                  : "text-[#4B5563] hover:text-[#111827] hover:bg-[#F3EFE9]/70"
              }`}
            >
              <span>About</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  openDropdown === "about" ? "rotate-180" : ""
                }`}
              />
            </button>

            {openDropdown === "about" && (
              <div className="absolute right-0 top-full pt-2.5 w-[320px] z-50">
                <div className="bg-white border border-[#E5DEC9] rounded-2xl shadow-xl p-4 space-y-1.5 text-sm">
                  <Link
                    href="/overview"
                    onClick={() => setOpenDropdown(null)}
                    className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#FAF8F5] transition-colors group"
                  >
                    <FileText className="w-4 h-4 text-[#B45309] mt-0.5 shrink-0" />
                    <div>
                      <div className="font-semibold text-[#111827] group-hover:text-[#B45309]">
                        Overview &amp; One-Pager
                      </div>
                      <div className="text-xs text-[#6B7280]">Plain-English summary &amp; PDF</div>
                    </div>
                  </Link>
                  <Link
                    href="/compliance"
                    onClick={() => setOpenDropdown(null)}
                    className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#FAF8F5] transition-colors group"
                  >
                    <Shield className="w-4 h-4 text-[#B45309] mt-0.5 shrink-0" />
                    <div>
                      <div className="font-semibold text-[#111827] group-hover:text-[#B45309]">
                        Zero-PII &amp; Security Standards
                      </div>
                      <div className="text-xs text-[#6B7280]">Air-gap architecture &amp; provenance</div>
                    </div>
                  </Link>
                  <Link
                    href="/developers"
                    onClick={() => setOpenDropdown(null)}
                    className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#FAF8F5] transition-colors group"
                  >
                    <Code className="w-4 h-4 text-[#4B5563] mt-0.5 shrink-0" />
                    <div>
                      <div className="font-semibold text-[#111827] group-hover:text-[#B45309]">
                        Developer API &amp; Docs
                      </div>
                      <div className="text-xs text-[#6B7280]">Parquet shards, Arrow IPC &amp; methods</div>
                    </div>
                  </Link>
                  <Link
                    href="/registry"
                    onClick={() => setOpenDropdown(null)}
                    className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#FAF8F5] transition-colors group"
                  >
                    <Map className="w-4 h-4 text-[#4B5563] mt-0.5 shrink-0" />
                    <div>
                      <div className="font-semibold text-[#111827] group-hover:text-[#B45309]">
                        50-State Data Registry
                      </div>
                      <div className="text-xs text-[#6B7280]">Public civic access rules by state</div>
                    </div>
                  </Link>
                  <Link
                    href="/partnership"
                    onClick={() => setOpenDropdown(null)}
                    className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#FAF8F5] transition-colors group"
                  >
                    <HeartHandshake className="w-4 h-4 text-[#B45309] mt-0.5 shrink-0" />
                    <div>
                      <div className="font-semibold text-[#111827] group-hover:text-[#B45309]">
                        Support Marigold
                      </div>
                      <div className="text-xs text-[#6B7280]">Partner or fund open civic data</div>
                    </div>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Right Action Auth Buttons */}
        <div className="flex items-center gap-2.5 shrink-0">
          {!isAuthenticated ? (
            <>
              <Link
                href="/sign-in"
                className="hidden sm:inline-flex items-center text-[#4B5563] hover:text-[#111827] font-medium px-3.5 py-2.5 text-sm transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/data-stories"
                className="min-h-[42px] bg-[#B45309] hover:bg-[#111827] text-white font-semibold px-4 sm:px-5 py-2 text-xs sm:text-sm rounded-full transition-colors inline-flex items-center gap-1.5"
              >
                <span>Start Exploring</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/dashboard"
                className="min-h-[42px] bg-[#B45309] hover:bg-[#111827] text-white font-semibold px-4 py-2 text-xs sm:text-sm rounded-full transition-colors inline-flex items-center gap-1.5"
              >
                <span>Workspace</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <UserButton />
            </>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-[#4B5563] hover:text-[#111827] rounded-xl focus:outline-none cursor-pointer"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Clean Mobile Drawer */}
      {mobileMenuOpen && (
        <nav className="lg:hidden mt-3 pt-4 border-t border-[#E5DEC9] space-y-5 pb-4">
          <div className="space-y-1">
            <div className="px-2 pb-1 text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
              Start Here
            </div>
            <Link
              href="/how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2.5 rounded-xl flex items-center gap-3 text-[#111827] font-semibold hover:bg-[#F3EFE9]"
            >
              <Compass className="w-4 h-4 text-[#B45309]" />
              <span>How It Works &amp; Swim Lanes</span>
            </Link>
            <Link
              href="/data-stories"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2.5 rounded-xl flex items-center gap-3 text-[#B45309] font-semibold bg-[#FEF3C7]/60"
            >
              <Sparkles className="w-4 h-4 text-[#B45309]" />
              <span>Data Stories Studio</span>
            </Link>
            <Link
              href="/county"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2.5 rounded-xl flex items-center gap-3 text-[#111827] font-semibold hover:bg-[#F3EFE9]"
            >
              <Globe className="w-4 h-4 text-[#B45309]" />
              <span>County Lookup (3,231 Counties)</span>
            </Link>
          </div>

          <div className="space-y-1 pt-3 border-t border-[#E5DEC9]">
            <div className="px-2 pb-1 text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
              Tools &amp; Flagship Reports
            </div>
            <Link
              href="/#data-watches"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-xl flex items-center gap-3 text-sm text-[#4B5563] hover:bg-[#F3EFE9]"
            >
              <Radio className="w-4 h-4 text-[#B45309]" />
              <span>Recurring Data Watches</span>
            </Link>
            <Link
              href="/reports/mississippi-playbook-analysis"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-xl flex items-center gap-3 text-sm text-[#4B5563] hover:bg-[#F3EFE9]"
            >
              <FileText className="w-4 h-4 text-[#B45309]" />
              <span>MS &amp; NC Flagship Reports</span>
            </Link>
            <Link
              href="/data-prep"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-xl flex items-center gap-3 text-sm text-[#4B5563] hover:bg-[#F3EFE9]"
            >
              <HardDrive className="w-4 h-4 text-[#B45309]" />
              <span>Offline File Chunker</span>
            </Link>
            <Link
              href="/compliance"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-xl flex items-center gap-3 text-sm text-[#4B5563] hover:bg-[#F3EFE9]"
            >
              <Shield className="w-4 h-4 text-[#B45309]" />
              <span>Zero-PII Security Standards</span>
            </Link>
            <Link
              href="/partnership"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-xl flex items-center gap-3 text-sm text-[#4B5563] hover:bg-[#F3EFE9]"
            >
              <HeartHandshake className="w-4 h-4 text-[#B45309]" />
              <span>Support Marigold</span>
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
