import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export const metadata = {
  title: "Privacy Policy",
  description: "How EcoLoop protects your account, pickup, and payment data.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-[#F6F8F7] pt-20 pb-12 sm:py-20 overflow-x-hidden">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-5 sm:space-y-8">
        <div className="space-y-2 sm:space-y-3">
          <Badge variant="emerald">Legal &amp; Trust</Badge>
          <h1 className="font-heading text-2xl sm:text-4xl font-bold text-[#0B261E]">
            Privacy Policy
          </h1>
          <p className="text-xs sm:text-sm text-[#4B6358]">
            Last updated: December 2026
          </p>
        </div>

        <Card className="rounded-2xl sm:rounded-3xl border-[#E2EAE5]">
          <CardContent className="p-5 sm:p-10 space-y-5 sm:space-y-7 text-xs sm:text-sm text-[#4B6358] leading-relaxed">
            <section className="space-y-2">
              <h2 className="text-lg font-bold text-[#0F3D2E]">
                1. Information We Collect
              </h2>
              <p>
                When you register as an EcoLoop Customer or request waste
                collection, we collect your full name, email address, phone
                number, pickup address, service area, selected waste categories,
                and optional waste or profile photos uploaded via Cloudinary.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-[#0F3D2E]">
                2. Authentication &amp; Security
              </h2>
              <p>
                Account sessions and Google OAuth sign-ins are managed using
                Better Auth with salted cryptographic password hashing and
                signed JSON Web Tokens (JWT/JWKS). Role-based access controls
                ensure Customers only view their own requests and payments, and
                Operators only access pickups assigned to them.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-[#0F3D2E]">
                3. Payment Processing
              </h2>
              <p>
                All online payments are processed securely through Stripe
                Checkout. EcoLoop never stores raw credit or debit card numbers
                on its servers. We store only verified transaction references,
                payment status, and receipt amounts in MongoDB.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-[#0F3D2E]">
                4. AI Recycling Assistant
              </h2>
              <p>
                Messages sent to the EcoLoop AI assistant are processed on our
                backend server solely to provide general recycling guidance and
                platform help. Please do not share sensitive financial or
                personal identity numbers in chat messages.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-[#0F3D2E]">
                5. Contact Regarding Your Data
              </h2>
              <p>
                You may update your profile details directly inside your
                dashboard or reach out to{" "}
                <a
                  href="mailto:support@ecoloop.com"
                  className="font-semibold text-[#16A34A] hover:underline"
                >
                  support@ecoloop.com
                </a>{" "}
                for data inquiries.
              </p>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
