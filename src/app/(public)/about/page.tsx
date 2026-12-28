import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "About Us",
  description:
    "Learn about EcoLoop's mission to modernize urban waste collection and make recycling transparent for households and businesses.",
};

export default function AboutPage() {
  return (
    <div className="bg-[#F5F1E8]">
      {/* Editorial Spread Hero */}
      <section className="bg-[#102A22] text-[#F5F1E8] py-16 sm:py-24 border-b border-[#F5F1E8]/12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C25934]">
              02 / About EcoLoop
            </p>
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-[54px] font-medium leading-[1.06]">
              Reimagining neighborhood collection around{" "}
              <span className="italic font-normal text-[#86EFAC]">
                radical transparency
              </span>
              .
            </h1>
            <p className="text-sm sm:text-base text-[#F5F1E8]/75 leading-relaxed max-w-2xl">
              EcoLoop was founded on a straightforward truth: communities
              recycle more when doorstep collection is effortless and the impact
              is proven. By uniting Customers, field Operators, and Admin
              dispatch in one accountable loop, we replace guesswork with
              verified weights and audited recovery outcomes.
            </p>
          </div>
          <div className="lg:col-span-5">
            <figure className="border border-[#F5F1E8]/20 bg-[#091B15] p-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1100&q=85"
                alt="Smiling community sustainability volunteers collaborating outdoors"
                className="h-72 sm:h-80 w-full object-cover"
              />
              <figcaption className="pt-2.5 px-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#F5F1E8]/60">
                Fig. 02 — Community Recovery Volunteers
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Three-Role Accountability Grid */}
      <section className="py-18 sm:py-24 bg-[#FDFBF7] border-b border-[#D8D2C5]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-2xl space-y-2.5">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C25934]">
              Operating Model
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl font-medium text-[#102A22]">
              Three roles, one accountable sustainability loop
            </h2>
          </div>

          <div className="grid md:grid-cols-3 border-t border-l border-[#D8D2C5]">
            {[
              {
                num: "01",
                role: "Customer",
                title: "Empowered Households & Shops",
                body: "Book multi-stream pickups online, follow live status updates, pay verified fees via Stripe, and inspect exact recycling summaries.",
              },
              {
                num: "02",
                role: "Operator",
                title: "Accountable Field Specialists",
                body: "Confirm pickup slots, record verified actual collected weights with optional proof imagery, and document recyclable vs. non-recyclable yields.",
              },
              {
                num: "03",
                role: "Admin",
                title: "Transparent Platform Governance",
                body: "Manage active waste categories, published per-kg rates, active service areas, recovery facilities, and live platform analytics.",
              },
            ].map((item) => (
              <div
                key={item.num}
                className="border-r border-b border-[#D8D2C5] p-7 sm:p-8 bg-[#FDFBF7] space-y-4"
              >
                <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.16em]">
                  <span className="text-[#C25934] font-semibold">{item.num}</span>
                  <span className="text-[#4C5E56]">{item.role}</span>
                </div>
                <h3 className="font-heading text-2xl font-medium text-[#102A22]">
                  {item.title}
                </h3>
                <p className="text-sm text-[#4C5E56] leading-relaxed">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Environmental Pledge */}
      <section className="py-18 sm:py-24 bg-[#F5F1E8]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="border border-[#D8D2C5] bg-[#FDFBF7] p-8 sm:p-12 grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C25934]">
                Sustainability Pledge
              </p>
              <h2 className="font-heading text-3xl sm:text-4xl font-medium text-[#102A22] leading-tight">
                Every kilogram weighed, tracked, and honestly reported.
              </h2>
              <p className="text-sm text-[#4C5E56] leading-relaxed">
                We never mix rough estimates with final billing or hide
                non-recyclable residue. Both Customer and Admin dashboards show
                honest recyclable vs. non-recyclable outcomes so communities can
                continuously improve clean sorting.
              </p>
              <ul className="grid sm:grid-cols-2 gap-2.5 pt-2">
                {[
                  "Strict actual-weight billing formula",
                  "Verified partner recovery facilities",
                  "Role-based access & privacy controls",
                  "AI-guided recycling education",
                ].map((pledge) => (
                  <li
                    key={pledge}
                    className="flex items-center gap-2 text-xs font-medium text-[#102A22]"
                  >
                    <Check className="h-3.5 w-3.5 text-[#1E7E4C] shrink-0" />
                    {pledge}
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-5 bg-[#102A22] text-[#F5F1E8] p-7 sm:p-8 space-y-4">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#86EFAC]">
                Join EcoLoop
              </p>
              <h3 className="font-heading text-2xl font-medium">
                Start your circular pickup habit today.
              </h3>
              <p className="text-xs text-[#F5F1E8]/75 leading-relaxed">
                Browse active waste streams or register a free Customer account
                to schedule your first neighborhood pickup.
              </p>
              <div className="flex flex-wrap gap-2.5 pt-2">
                <Button asChild variant="emerald" size="sm">
                  <Link href="/register">
                    Create Account
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="sm"
                  className="bg-transparent text-[#F5F1E8] border-[#F5F1E8]/25 hover:bg-white/10 hover:text-white"
                >
                  <Link href="/services">Our Services</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
