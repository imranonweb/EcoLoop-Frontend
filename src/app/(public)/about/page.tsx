import Link from "next/link";
import { ArrowRight, Check, Leaf, ShieldCheck, Truck, Users } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "About Us",
  description:
    "EcoLoop connects households, field operators, and recycling hubs in one transparent loop.",
};

export default function AboutPage() {
  return (
    <div className="bg-[#F6F8F7] overflow-x-hidden">
      <section className="bg-[#0B261E] text-white pt-20 pb-10 sm:py-20 border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
          <div className="lg:col-span-6 space-y-3.5 sm:space-y-4 min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-2.5 sm:px-3 py-0.5 sm:py-1 text-[11px] sm:text-xs font-semibold text-[#86EFAC]">
              <Leaf className="h-3.5 w-3.5" />
              About EcoLoop
            </span>
            <h1 className="font-heading text-2xl sm:text-5xl font-medium leading-[1.08]">
              Recycling made{" "}
              <span className="italic font-normal text-[#86EFAC]">
                visible &amp; fair
              </span>
              .
            </h1>
            <p className="text-xs sm:text-base text-white/80 max-w-md">
              We connect homes, operators, and recovery hubs with verified weights
              and real recycling reports.
            </p>
            <div className="grid grid-cols-3 gap-2 sm:gap-3 pt-1 sm:pt-2 max-w-md">
              {[
                { val: "3", label: "Roles" },
                { val: "6+", label: "Streams" },
                { val: "100%", label: "Audited" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl sm:rounded-2xl border border-white/15 bg-white/5 px-2 py-2.5 sm:px-3 sm:py-3 text-center min-w-0"
                >
                  <p className="font-heading text-lg sm:text-2xl font-semibold text-[#86EFAC]">
                    {stat.val}
                  </p>
                  <p className="text-[10px] sm:text-[11px] text-white/70 truncate">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 min-w-0">
            <div className="overflow-hidden rounded-2xl sm:rounded-3xl border border-white/15 bg-[#061812] p-1.5 sm:p-2 shadow-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1100&q=80"
                alt="Smiling community sustainability volunteers collaborating outdoors"
                loading="lazy"
                decoding="async"
                className="h-52 sm:h-76 w-full rounded-xl sm:rounded-2xl object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-20 bg-white border-b border-[#E2EAE5]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-5 sm:space-y-8">
          <h2 className="font-heading text-2xl sm:text-4xl font-medium text-[#0B261E]">
            One accountable loop
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
            {[
              {
                icon: Users,
                role: "Customer",
                title: "Book & Track",
                tagline: "Schedule pickups, pay verified fees, view results.",
              },
              {
                icon: Truck,
                role: "Operator",
                title: "Weigh & Sort",
                tagline: "Log actual kg on-site and sorting yields.",
              },
              {
                icon: ShieldCheck,
                role: "Admin",
                title: "Verify & Govern",
                tagline: "Manage rates, zones, hubs, and analytics.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.role}
                  className="bento-card rounded-2xl sm:rounded-3xl border border-[#E2EAE5] p-4 sm:p-6 bg-[#F6F8F7] space-y-3 sm:space-y-4 min-w-0"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-xl sm:rounded-2xl bg-white border border-[#E2EAE5] text-[#15803D]">
                      <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                    </span>
                    <span className="rounded-full bg-white border border-[#E2EAE5] px-2.5 sm:px-3 py-0.5 sm:py-1 text-[11px] sm:text-xs font-semibold text-[#4B6358]">
                      {item.role}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-heading text-lg sm:text-2xl font-medium text-[#0B261E]">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#4B6358] mt-1">{item.tagline}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-18 bg-[#F6F8F7]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl sm:rounded-3xl bg-[#0B261E] text-white p-5 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5 sm:gap-6">
            <div className="space-y-3 sm:space-y-4 min-w-0">
              <h2 className="font-heading text-xl sm:text-3xl font-medium">
                Built on four guarantees
              </h2>
              <div className="flex flex-wrap gap-2">
                {[
                  "Actual-weight billing",
                  "Verified recovery hubs",
                  "Role-based privacy",
                  "AI sorting guide",
                ].map((pledge) => (
                  <span
                    key={pledge}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[11px] sm:text-xs font-medium text-[#DCFCE7]"
                  >
                    <Check className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[#34D399]" />
                    {pledge}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <Button asChild variant="emerald" size="sm" className="rounded-full px-4 sm:px-5 h-9 sm:h-10 text-xs sm:text-sm">
                <Link href="/register">
                  Get Started
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="sm"
                className="rounded-full px-4 sm:px-5 h-9 sm:h-10 text-xs sm:text-sm bg-transparent text-white border-white/25 hover:bg-white/10 hover:text-white"
              >
                <Link href="/services">Services</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
