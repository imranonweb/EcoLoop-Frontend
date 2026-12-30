"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, CreditCard, Loader2, XCircle } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

function PaymentCancelContent() {
  const searchParams = useSearchParams();
  const requestId = searchParams.get("requestId");
  const notifiedRef = useRef(false);
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    if (!requestId || notifiedRef.current) return;
    notifiedRef.current = true;

    apiFetch("/api/payments/mark-cancelled", {
      method: "POST",
      body: { requestId },
    }).catch(() => {
      // Best-effort cleanup; user can always retry payment cleanly
    });
  }, [requestId]);

  const handleRetryPayment = async () => {
    if (!requestId) return;
    setRetrying(true);
    try {
      const res = await apiFetch<{
        success: boolean;
        url?: string;
        message?: string;
      }>("/api/payments/create-checkout-session", {
        method: "POST",
        body: { requestId },
      });

      if (res.url) {
        window.location.href = res.url;
        return;
      }
      toast.error(res.message || "Could not restart checkout session");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to restart payment"
      );
    } finally {
      setRetrying(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto py-4 sm:py-10 min-w-0">
      <Card className="rounded-2xl sm:rounded-3xl border-[#E2EAE5]">
        <CardContent className="p-5 sm:p-10 text-center space-y-5 sm:space-y-6">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
            <XCircle className="h-9 w-9" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-[#0F3D2E]">
              Payment Cancelled
            </h1>
            <p className="text-sm text-muted-foreground leading-relaxed">
              No charge was completed. Your collection request remains in{" "}
              <strong>AWAITING PAYMENT</strong> status so you can retry whenever
              you&apos;re ready.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            {requestId && (
              <Button
                type="button"
                variant="emerald"
                disabled={retrying}
                onClick={handleRetryPayment}
              >
                {retrying ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CreditCard className="h-4 w-4" />
                )}
                Retry Payment
              </Button>
            )}
            <Button asChild variant="outline">
              <Link
                href={
                  requestId
                    ? `/dashboard/requests/${requestId}`
                    : "/dashboard/requests"
                }
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Request
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function PaymentCancelPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 flex justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-[#0F3D2E]" />
        </div>
      }
    >
      <PaymentCancelContent />
    </Suspense>
  );
}
