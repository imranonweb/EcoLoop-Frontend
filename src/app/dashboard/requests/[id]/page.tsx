"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  CreditCard,
  Loader2,
  MapPin,
  Recycle,
  UserCheck,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate, formatWeight } from "@/lib/utils";
import type { CollectionRequest } from "@/types";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { RequestTimeline } from "@/components/shared/RequestTimeline";
import {
  PaymentStatusBadge,
  ProcessingStatusBadge,
  RequestStatusBadge,
} from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const CANCELLABLE = new Set(["REQUESTED", "APPROVED", "SCHEDULED"]);

export default function CustomerRequestDetailsPage() {
  const params = useParams<{ id: string }>();
  const requestId = params?.id;

  const [request, setRequest] = useState<CollectionRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [paying, setPaying] = useState(false);

  const loadRequest = useCallback(async () => {
    if (!requestId) return;
    setLoading(true);
    try {
      const res = await apiFetch<{ success: boolean; data: CollectionRequest }>(
        `/api/requests/${requestId}`
      );
      setRequest(res.data);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load request"
      );
    } finally {
      setLoading(false);
    }
  }, [requestId]);

  useEffect(() => {
    loadRequest();
  }, [loadRequest]);

  const handleCancel = async () => {
    if (!request) return;
    setCancelling(true);
    try {
      const res = await apiFetch<{
        success: boolean;
        message: string;
        data: CollectionRequest;
      }>(`/api/requests/${request._id}/cancel`, {
        method: "PATCH",
      });
      setRequest(res.data);
      setCancelOpen(false);
      toast.success(res.message || "Request cancelled");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not cancel request"
      );
    } finally {
      setCancelling(false);
    }
  };

  // Wired directly to Phase 6 Stripe Checkout Sessions endpoint
  const handlePayNow = async () => {
    if (!request) return;
    setPaying(true);
    try {
      const res = await apiFetch<{
        success: boolean;
        url?: string;
        message?: string;
      }>("/api/payments/create-checkout-session", {
        method: "POST",
        body: { requestId: request._id },
      });
      if (res.url) {
        window.location.href = res.url;
        return;
      }
      toast.error(res.message || "Could not create Stripe checkout session");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Payment checkout will be activated in Phase 6"
      );
    } finally {
      setPaying(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-5 max-w-5xl mx-auto">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-28 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  if (!request) {
    return (
      <Card className="max-w-lg mx-auto p-10 text-center space-y-4">
        <h2 className="text-lg font-bold text-[#0F3D2E]">Request not found</h2>
        <Button asChild variant="outline">
          <Link href="/dashboard/requests">Back to My Requests</Link>
        </Button>
      </Card>
    );
  }

  const canCancel = CANCELLABLE.has(request.requestStatus);
  const canPay =
    request.requestStatus === "AWAITING_PAYMENT" &&
    request.paymentStatus !== "PAID";

  const hasRecyclingData = request.items.some(
    (item) =>
      item.recyclableWeightKg !== null &&
      item.recyclableWeightKg !== undefined
  );

  return (
    <div className="max-w-5xl mx-auto space-y-4 sm:space-y-6 min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="space-y-1 min-w-0">
          <Link
            href="/dashboard/requests"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-[#0B261E]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to My Requests
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-3xl font-bold text-[#0B261E]">
              {request.requestNumber}
            </h1>
            <RequestStatusBadge status={request.requestStatus} />
            <PaymentStatusBadge status={request.paymentStatus} />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {canPay && (
            <Button
              type="button"
              variant="emerald"
              disabled={paying}
              onClick={handlePayNow}
            >
              {paying ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CreditCard className="h-4 w-4" />
              )}
              {request.paymentStatus === "FAILED"
                ? "Retry Payment"
                : `Pay Now (${formatCurrency(request.finalFee)})`}
            </Button>
          )}
          {canCancel && (
            <Button
              type="button"
              variant="outline"
              className="text-red-600 border-red-200 hover:bg-red-50"
              onClick={() => setCancelOpen(true)}
            >
              <XCircle className="h-4 w-4" />
              Cancel Request
            </Button>
          )}
        </div>
      </div>

      {/* Status Timeline */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Collection Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <RequestTimeline
            status={request.requestStatus}
            rejectionReason={request.rejectionReason}
          />
        </CardContent>
      </Card>

      {/* Info Summary Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
        <Card className="rounded-2xl border-[#E2EAE5] min-w-0">
          <CardContent className="p-4 sm:p-5 space-y-1.5 sm:space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#16A34A]" />
              Pickup Location
            </p>
            <p className="text-sm font-semibold text-[#0F3D2E]">
              {request.pickupAddress}
            </p>
            <p className="text-xs text-muted-foreground">
              {request.serviceAreaName}, {request.city}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-[#16A34A]" />
              Pickup Schedule
            </p>
            <p className="text-sm font-semibold text-[#0F3D2E]">
              {formatDate(request.confirmedPickupDate || request.preferredDate)}
            </p>
            <p className="text-xs text-muted-foreground">
              {request.confirmedTimeSlot || request.preferredTimeSlot}{" "}
              {request.confirmedPickupDate ? "(Confirmed)" : "(Preferred)"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <UserCheck className="h-3.5 w-3.5 text-[#16A34A]" />
              Assigned Operator
            </p>
            {request.assignedOperatorName ? (
              <>
                <p className="text-sm font-semibold text-[#0F3D2E]">
                  {request.assignedOperatorName}
                </p>
                <p className="text-xs text-muted-foreground">
                  {request.assignedOperatorPhone || request.assignedOperatorEmail}
                </p>
              </>
            ) : (
              <p className="text-xs text-muted-foreground">
                Awaiting Admin review &amp; Operator assignment
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Categories & Weights Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Waste Categories &amp; Fee Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase tracking-wider text-muted-foreground border-b border-border">
                <tr>
                  <th className="py-2.5 pr-3">Category</th>
                  <th className="py-2.5 px-3">Unit Rate</th>
                  <th className="py-2.5 px-3">Est. Weight</th>
                  <th className="py-2.5 px-3">Actual Weight</th>
                  <th className="py-2.5 pl-3 text-right">Line Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {request.items.map((item) => {
                  const weightForFee =
                    item.actualWeightKg !== null &&
                    item.actualWeightKg !== undefined
                      ? item.actualWeightKg
                      : item.estimatedWeightKg;
                  return (
                    <tr key={item.categoryId}>
                      <td className="py-3 pr-3">
                        <p className="font-semibold text-[#0F3D2E]">
                          {item.categoryName}
                        </p>
                        {item.description && (
                          <p className="text-xs text-muted-foreground">
                            {item.description}
                          </p>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        {formatCurrency(item.unitPricePerKg)}/kg
                      </td>
                      <td className="py-3 px-3">
                        {formatWeight(item.estimatedWeightKg)}
                      </td>
                      <td className="py-3 px-3 font-semibold text-[#0F3D2E]">
                        {item.actualWeightKg !== null &&
                        item.actualWeightKg !== undefined
                          ? formatWeight(item.actualWeightKg)
                          : "Pending pickup"}
                      </td>
                      <td className="py-3 pl-3 text-right font-semibold">
                        {formatCurrency(weightForFee * item.unitPricePerKg)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex flex-row justify-between sm:justify-end gap-4 sm:gap-6 pt-3 border-t border-border text-sm">
            <div className="text-left sm:text-right">
              <p className="text-xs text-muted-foreground">Estimated Fee</p>
              <p className="font-bold text-foreground">
                {formatCurrency(request.estimatedFee)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">
                Final Verified Fee
              </p>
              <p className="text-base sm:text-lg font-extrabold text-[#15803D]">
                {request.finalFee !== null && request.finalFee !== undefined
                  ? formatCurrency(request.finalFee)
                  : "Pending weighing"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Collection Notes & Proof */}
      {(request.collectionNotes || request.collectionProofImage) && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Collection Notes &amp; Verification Proof
            </CardTitle>
          </CardHeader>
          <CardContent className="grid sm:grid-cols-2 gap-5 items-start">
            <div className="space-y-2 text-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Operator Notes
              </p>
              <p className="text-foreground">
                {request.collectionNotes || "No notes recorded."}
              </p>
              {request.collectedAt && (
                <p className="text-xs text-muted-foreground">
                  Collected on {formatDate(request.collectedAt)}
                </p>
              )}
            </div>
            {request.collectionProofImage && (
              <div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={request.collectionProofImage}
                  alt="Collection proof"
                  className="h-48 w-full rounded-2xl object-cover border border-border"
                />
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Recycling Summary */}
      {hasRecyclingData && (
        <Card className="border-emerald-200 bg-emerald-50/30">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Recycle className="h-5 w-5 text-[#16A34A]" />
              Recycling &amp; Sorting Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs uppercase tracking-wider text-muted-foreground border-b border-border">
                  <tr>
                    <th className="py-2.5 pr-3">Category</th>
                    <th className="py-2.5 px-3">Actual</th>
                    <th className="py-2.5 px-3">Recyclable</th>
                    <th className="py-2.5 px-3">Non-Recyclable</th>
                    <th className="py-2.5 px-3">Recycling Center</th>
                    <th className="py-2.5 pl-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {request.items.map((item) => (
                    <tr key={item.categoryId}>
                      <td className="py-3 pr-3 font-semibold text-[#0F3D2E]">
                        {item.categoryName}
                        {item.processingNotes && (
                          <p className="text-xs font-normal text-muted-foreground">
                            {item.processingNotes}
                          </p>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        {formatWeight(item.actualWeightKg)}
                      </td>
                      <td className="py-3 px-3 font-semibold text-[#16A34A]">
                        {formatWeight(item.recyclableWeightKg)}
                      </td>
                      <td className="py-3 px-3 text-muted-foreground">
                        {formatWeight(item.nonRecyclableWeightKg)}
                      </td>
                      <td className="py-3 px-3 text-xs">
                        {item.recyclingCenterName || "—"}
                      </td>
                      <td className="py-3 pl-3 text-right">
                        <ProcessingStatusBadge status={item.processingStatus} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      <ConfirmDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        title={`Cancel Request ${request.requestNumber}?`}
        description="Are you sure you want to cancel this waste pickup request? This action cannot be undone."
        confirmLabel="Yes, Cancel Request"
        loading={cancelling}
        onConfirm={handleCancel}
      />
    </div>
  );
}
