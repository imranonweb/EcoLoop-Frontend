import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export const metadata = {
  title: "Terms & Conditions",
  description:
    "Service terms governing EcoLoop waste collection requests, pricing, and cancellations.",
};

export default function TermsPage() {
  return (
    <div className="bg-[#F6F8F7] pt-20 pb-12 sm:py-20 overflow-x-hidden">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-5 sm:space-y-8">
        <div className="space-y-2 sm:space-y-3">
          <Badge variant="emerald">Service Agreement</Badge>
          <h1 className="font-heading text-2xl sm:text-4xl font-bold text-[#0B261E]">
            Terms &amp; Conditions
          </h1>
          <p className="text-xs sm:text-sm text-[#4B6358]">
            Last updated: December 2026
          </p>
        </div>

        <Card className="rounded-2xl sm:rounded-3xl border-[#E2EAE5]">
          <CardContent className="p-5 sm:p-10 space-y-5 sm:space-y-7 text-xs sm:text-sm text-[#4B6358] leading-relaxed">
            <section className="space-y-2">
              <h2 className="text-lg font-bold text-[#0F3D2E]">
                1. Pickup Requests &amp; Active Service Areas
              </h2>
              <p>
                Collection requests may only be booked within active service
                areas and for active waste categories published by EcoLoop
                administrators. Requests remain subject to Admin approval and
                Operator assignment before scheduling is finalized.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-[#0F3D2E]">
                2. Estimated vs. Actual Weight Billing
              </h2>
              <p>
                Estimated weights submitted during booking generate an initial
                cost estimate only. Your final collection fee is computed
                exclusively by the EcoLoop backend using the Operator-recorded
                actual collected weight multiplied by the unit price locked at
                the time your request was created.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-[#0F3D2E]">
                3. Cancellation Policy
              </h2>
              <p>
                Customers may cancel a collection request directly from their
                dashboard while its status is <strong>REQUESTED</strong>,{" "}
                <strong>APPROVED</strong>, or <strong>SCHEDULED</strong>. Once
                an Operator begins or records collection, direct cancellation is
                no longer available.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-[#0F3D2E]">
                4. Payment Verification &amp; Recycling Processing
              </h2>
              <p>
                Payments are confirmed exclusively after server-side
                verification with Stripe. Once payment status is marked{" "}
                <strong>PAID</strong>, the assigned Operator completes sorting
                into recyclable and non-recyclable weights and finalizes your
                request as <strong>COMPLETED</strong>.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-[#0F3D2E]">
                5. Prohibited &amp; Hazardous Items
              </h2>
              <p>
                Customers must not include medical biohazards, explosives,
                uncontained toxic chemicals, or items outside selected active
                categories. Operators and Admins reserve the right to reject
                unsafe pickups with a documented rejection reason.
              </p>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
