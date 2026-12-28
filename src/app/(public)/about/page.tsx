import Link from "next/link";
import { ArrowRight, Check, Leaf, ShieldCheck, Truck, Users } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "About Us",
  description:
    "Learn about EcoLoop's mission to modernize urban waste collection and make recycling transparent for households and businesses.",
};

export default function AboutPage() {
  return (
    <div className="bg-[#F6F8F7]">
      {/* Modern Eco-Tech Hero */}
      <section className="bg-[#0B261E] text-white py-16 sm:py-24 border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-semibold text-[#86EFAC]">
              <Leaf className="h-3.5 w-3.5" />
              About EcoLoop
            </span>
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-[54px] font-medium leading-[1.06]">
              Reimagining neighborhood collection around{" "}
              <span className="italic font-normal text-[#86EFAC]">
                radical transparency
              </span>
              .
            </h1>
            <p className="text-sm sm:text-base text-white/80 leading-relaxed max-w-2xl">
              EcoLoop was founded on a straightforward truth: communities
              recycle more when doorstep collection is effortless and the impact
              is proven. By uniting Customers, field Operators, and Admin
              dispatch in one accountable loop, we replace guesswork with
              verified weights and audited recovery outcomes.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-white/15 bg-[#061812] p-2.5 shadow-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1100&q=80"
                alt="Smiling community sustainability volunteers collaborating outdoors"
                loading="lazy"
                decoding="async"
                className="h-72 sm:h-80 w-full rounded-2xl object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Three-Role Bento Grid */}
      <section className="py-18 sm:py-24 bg-white border-b border-[#E2EAE5]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-2xl space-y-2.5">
            <span className="inline-flex items-center rounded-full bg-[#ECFDF5] border border-[#BBF7D0] px-3 py-1 text-xs font-semibold text-[#15803D]">
              Operating Model
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl font-medium text-[#0B261E]">
              Three roles, one accountable sustainability loop
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {[
              {
                icon: Users,
                role: "Customer",
                title: "Empowered Households & Shops",
                body: "Book multi-stream pickups online, follow live status updates, pay verified fees via Stripe, and inspect exact recycling summaries.",
              },
              {
                icon: Truck,
                role: "Operator",
                title: "Accountable Field Specialists",
                body: "Confirm pickup slots, record verified actual collected weights with optional proof imagery, and document recyclable vs. non-recyclable yields.",
              },
              {
                icon: ShieldCheck,
                role: "Admin",
                title: "Transparent Platform Governance",
                body: "Manage active waste categories, published per-kg rates, active service areas, recovery facilities, and live platform analytics.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.role}
                  className="bento-card rounded-3xl border border-[#E2EAE5] p-7 sm:p-8 bg-[#F6F8F7] space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white border border-[#E2EAE5] text-[#15803D]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full bg-white border border-[#E2EAE5] px-3 py-1 text-xs font-semibold text-[#4B6358]">
                      {item.role}
                    </span>
                  </div>
                  <h3 className="font-heading text-2xl font-medium text-[#0B261E]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#4B6358] leading-relaxed">
                    {item.body}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Environmental Pledge Bento */}
      <section className="py-18 sm:py-24 bg-[#F6F8F7]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-[#E2EAE5] bg-white p-8 sm:p-12 grid lg:grid-cols-12 gap-10 items-center shadow-2xs">
            <div className="lg:col-span-7 space-y-4">
              <span className="inline-flex items-center rounded-full bg-[#ECFDF5] border border-[#BBF7D0] px-3 py-1 text-xs font-semibold text-[#15803D]">
                Sustainability Pledge
              </span>
              <h2 className="font-heading text-3xl sm:text-4xl font-medium text-[#0B261E] leading-tight">
                Every kilogram weighed, tracked, and honestly reported.
              </h2>
              <p className="text-sm text-[#4B6358] leading-relaxed">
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
                    className="flex items-center gap-2 text-xs font-medium text-[#0B261E]"
                  >
                    <Check className="h-3.5 w-3.5 text-[#15803D] shrink-0" />
                    {pledge}
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-5 rounded-3xl bg-[#0B261E] text-white p-7 sm:p-8 space-y-4">
              <span className="inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#86EFAC]">
                Join EcoLoop
              </span>
              <h3 className="font-heading text-2xl font-medium">
                Start your circular pickup habit today.
              </h3>
              <p className="text-xs text-white/75 leading-relaxed">
                Browse active waste streams or register a free Customer account
                to schedule your first neighborhood pickup.
              </p>
              <div className="flex flex-wrap gap-2.5 pt-2">
                <Button asChild variant="emerald" size="sm" className="rounded-full px-5">
                  <Link href="/register">
                    Create Account
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="sm"
                  className="rounded-full px-5 bg-transparent text-white border-white/25 hover:bg-white/10 hover:text-white"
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
