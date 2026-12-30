"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Loader2,
  RotateCcw,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import type { PaymentRecord } from "@/types";
import { PaymentStatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  const verifiedSessionRef = useRef<string | null>(null);
  const [status, setStatus] = useState<"verifying" | "verified" | "error">(
    "verifying"
  );
  const [errorMessage, setErrorMessage] = useState("");
  const [payment, setPayment] = useState<PaymentRecord | null>(null);

  const runVerification = useCallback(async (sid: string) => {
    setStatus("verifying");
    setErrorMessage("");
    try {
      const res = await apiFetch<{
        success: boolean;
        message?: string;
        data?: PaymentRecord;
      }>("/api/payments/checkout-verify", {
        method: "POST",
        body: { sessionId: sid },
        timeoutMs: 25000,
      });

      if (!res.success || !res.data) {
        throw new Error(res.message || "Payment verification failed");
      }

      setPayment(res.data);
      setStatus("verified");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to verify payment right now. Please retry."
      );
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    if (!sessionId) {
      setStatus("error");
      setErrorMessage("Missing Stripe Checkout Session ID in return URL.");
      return;
    }

    // Prevent duplicate verification requests under React Strict Mode
    if (verifiedSessionRef.current === sessionId) {
      return;
    }
    verifiedSessionRef.current = sessionId;

    runVerification(sessionId);
  }, [runVerification, sessionId]);

  const handleRetry = () => {
    if (!sessionId) return;
    runVerification(sessionId);
  };

  return (
    <div className="max-w-xl mx-auto py-4 sm:py-8 min-w-0">
      <Card className="rounded-2xl sm:rounded-3xl border-[#E2EAE5]">
        <CardContent className="p-5 sm:p-10 text-center space-y-5 sm:space-y-6">
          {status === "verifying" && (
            <>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-[#0F3D2E]">
                <Loader2 className="h-8 w-8 animate-spin" />
              </div>
              <div className="space-y-2">
                <h1 className="text-2xl font-bold text-[#0F3D2E]">
                  Verifying Your Payment...
                </h1>
                <p className="text-sm text-muted-foreground">
                  Please wait while our server confirms your Stripe transaction
                  and updates your collection request.
                </p>
              </div>
            </>
          )}

          {status === "verified" && payment && (
            <>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-[#16A34A]">
                <CheckCircle2 className="h-9 w-9" />
              </div>
              <div className="space-y-2">
                <div className="flex justify-center">
                  <PaymentStatusBadge status={payment.paymentStatus} />
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold text-[#0F3D2E]">
                  Payment Verified Successfully!
                </h1>
                <p className="text-sm text-muted-foreground">
                  Thank you! Your Operator has been notified and can now begin
                  sorting and recycling your collected waste.
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-secondary/40 p-5 text-left space-y-2.5 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground">Request Number</span>
                  <span className="font-bold text-[#0F3D2E]">
                    {payment.requestNumber}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground">Amount Paid</span>
                  <span className="font-bold text-[#16A34A]">
                    {formatCurrency(payment.amount)}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground">Transaction ID</span>
                  <span className="font-mono text-xs text-foreground truncate max-w-[220px]">
                    {payment.stripePaymentIntentId || payment.stripeSessionId}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground">Paid At</span>
                  <span className="text-xs font-medium">
                    {formatDateTime(payment.paidAt || payment.createdAt)}
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                <Button asChild variant="emerald">
                  <Link href={`/dashboard/requests/${payment.requestId}`}>
                    View Collection Request
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/dashboard/payments">
                    <CreditCard className="h-4 w-4" />
                    Payment History
                  </Link>
                </Button>
              </div>
            </>
          )}

          {status === "error" && (
            <>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                <AlertTriangle className="h-8 w-8" />
              </div>
              <div className="space-y-2">
                <h1 className="text-2xl font-bold text-[#0F3D2E]">
                  Verification Incomplete
                </h1>
                <p className="text-sm text-red-600">{errorMessage}</p>
                <p className="text-xs text-muted-foreground">
                  Your collection request is never marked paid until Stripe
                  server-side verification succeeds.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                {sessionId && (
                  <Button type="button" onClick={handleRetry}>
                    <RotateCcw className="h-4 w-4" />
                    Retry Verification
                  </Button>
                )}
                <Button asChild variant="outline">
                  <Link href="/dashboard/requests">Back to My Requests</Link>
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 flex justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-[#0F3D2E]" />
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
