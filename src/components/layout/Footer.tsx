"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { fetchActiveCategories } from "@/lib/public-api";
import type { WasteCategory } from "@/types";
import { BrandLogo } from "@/components/shared/BrandLogo";

function XLogoIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
    </svg>
  );
}

export function Footer() {
  const [categories, setCategories] = useState<WasteCategory[]>([]);

  useEffect(() => {
    let mounted = true;
    fetchActiveCategories()
      .then((data) => {
        if (mounted) setCategories(data.slice(0, 6));
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <footer className="bg-[#0B261E] text-white border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-14 pb-10">
        {/* Top Footer Statement */}
        <div className="pb-10 border-b border-white/12 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2.5 max-w-xl">
            <h2 className="font-heading text-3xl sm:text-4xl font-medium text-white leading-tight">
              Responsible collection,{" "}
              <span className="italic text-[#86EFAC]">weighed honestly</span>{" "}
              at every doorstep.
            </h2>
          </div>

          <Link
            href="/dashboard/request-pickup"
            className="inline-flex items-center gap-2 self-start lg:self-end rounded-full bg-[#15803D] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#16A34A] transition-colors"
          >
            Schedule a Pickup
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        {/* 4-Column Footer */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 py-12 border-b border-white/12">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <BrandLogo variant="light" size="md" href="/" />
            <p className="text-sm text-white/70 leading-relaxed max-w-sm">
              Connecting households and businesses with verified doorstep waste
              collection, transparent per-kg pricing, and real recycling reports.
            </p>
            <div className="flex items-center gap-2 pt-1">
              {[
                { label: "X", href: "https://x.com", Icon: XLogoIcon },
                { label: "LinkedIn", href: "https://linkedin.com", Icon: LinkedInIcon },
                { label: "Instagram", href: "https://instagram.com", Icon: InstagramIcon },
                { label: "Facebook", href: "https://facebook.com", Icon: FacebookIcon },
              ].map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`EcoLoop on ${label}`}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 text-white/80 hover:border-[#34D399] hover:bg-[#10B981]/20 hover:text-white transition-colors"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white/55">
              Navigation
            </h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              {[
                { label: "Home", href: "/" },
                { label: "About Us", href: "/about" },
                { label: "Our Services", href: "/services" },
                { label: "Waste Categories", href: "/waste-categories" },
                { label: "Request Pickup", href: "/dashboard/request-pickup" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="hover:text-[#86EFAC] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Dynamic Waste Category Links */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white/55">
              Waste Streams
            </h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              {categories.length > 0 ? (
                categories.map((cat) => (
                  <li key={cat._id}>
                    <Link
                      href={`/waste-categories?category=${cat._id}`}
                      className="inline-flex items-center gap-2 hover:text-[#86EFAC] transition-colors"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-[#34D399]" />
                      <span>{cat.name}</span>
                    </Link>
                  </li>
                ))
              ) : (
                <li>
                  <Link
                    href="/waste-categories"
                    className="hover:text-[#86EFAC] transition-colors"
                  >
                    Browse All Active Categories →
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {/* Contact Info */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white/55">
              Contact
            </h3>
            <ul className="space-y-3 text-sm text-white/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#34D399] shrink-0 mt-0.5" />
                <span>100 Green Plaza, Eco Innovation District, Metro City</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-[#34D399] shrink-0" />
                <a
                  href="mailto:support@ecoloop.com"
                  className="hover:text-white transition-colors"
                >
                  support@ecoloop.com
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-[#34D399] shrink-0" />
                <a
                  href="tel:+15558904210"
                  className="font-mono text-xs hover:text-white transition-colors"
                >
                  +1 (555) 890-4210
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
          <p>
            © {new Date().getFullYear()} EcoLoop Smart Waste &amp; Recycling Platform. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-white transition-colors">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
