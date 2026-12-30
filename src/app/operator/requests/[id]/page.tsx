"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Loader2,
  MapPin,
  Recycle,
  Scale,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate, formatWeight } from "@/lib/utils";
import type { CollectionRequest } from "@/types";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { ImageUpload } from "@/components/shared/ImageUpload";
import { RequestTimeline } from "@/components/shared/RequestTimeline";
import {
  PaymentStatusBadge,
  RequestStatusBadge,
} from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";

const TIME_SLOTS = [
  "09:00 AM - 12:00 PM",
  "12:00 PM - 03:00 PM",
  "03:00 PM - 06:00 PM",
];

export default function OperatorRequestManagePage() {
  const params = useParams<{ id: string }>();
  const requestId = params?.id;

  const [request, setRequest] = useState<CollectionRequest | null>(null);
  const [loading, setLoading] = useState(true);

  // Schedule state
  const [confirmedDate, setConfirmedDate] = useState("");
  const [confirmedSlot, setConfirmedSlot] = useState(TIME_SLOTS[0]);
  const [savingSchedule, setSavingSchedule] = useState(false);

  // Collection state
  const [actualWeights, setActualWeights] = useState<Record<string, string>>(
    {}
  );
  const [collectedDate, setCollectedDate] = useState(
    () => new Date().toISOString().split("T")[0]
  );
  const [proofImage, setProofImage] = useState("");
  const [collectionNotes, setCollectionNotes] = useState("");
  const [savingCollection, setSavingCollection] = useState(false);

  // Confirm final fee modal
  const [confirmFeeOpen, setConfirmFeeOpen] = useState(false);
  const [confirmingFee, setConfirmingFee] = useState(false);

  const hydrateFromRequest = useCallback((req: CollectionRequest) => {
    setRequest(req);
    const defaultDate = (req.confirmedPickupDate || req.preferredDate || "")
      .toString()
      .split("T")[0];
    setConfirmedDate(defaultDate);
    setConfirmedSlot(req.confirmedTimeSlot || req.preferredTimeSlot || TIME_SLOTS[0]);

    const weights: Record<string, string> = {};
    for (const item of req.items) {
      weights[item.categoryId] =
        item.actualWeightKg !== null && item.actualWeightKg !== undefined
          ? String(item.actualWeightKg)
          : String(item.estimatedWeightKg);
    }
    setActualWeights(weights);
    setCollectedDate(
      req.collectedAt
        ? new Date(req.collectedAt).toISOString().split("T")[0]
        : new Date().toISOString().split("T")[0]
    );
    setProofImage(req.collectionProofImage || "");
    setCollectionNotes(req.collectionNotes || "");
  }, []);

  const loadRequest = useCallback(async () => {
    if (!requestId) return;
    setLoading(true);
    try {
      const res = await apiFetch<{ success: boolean; data: CollectionRequest }>(
        `/api/requests/${requestId}`
      );
      hydrateFromRequest(res.data);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to load request"
      );
    } finally {
      setLoading(false);
    }
  }, [hydrateFromRequest, requestId]);

  useEffect(() => {
    loadRequest();
  }, [loadRequest]);

  const handleConfirmSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!request || !confirmedDate) return;

    setSavingSchedule(true);
    try {
      const res = await apiFetch<{
        success: boolean;
        message: string;
        data: CollectionRequest;
      }>(`/api/requests/${request._id}/schedule`, {
        method: "PATCH",
        body: {
          confirmedPickupDate: confirmedDate,
          confirmedTimeSlot: confirmedSlot,
        },
      });
      hydrateFromRequest(res.data);
      toast.success(res.message);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to save schedule"
      );
    } finally {
      setSavingSchedule(false);
    }
  };

  const handleRecordCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!request) return;

    const itemsPayload = [];
    for (const item of request.items) {
      const kg = Number(actualWeights[item.categoryId]);
      if (Number.isNaN(kg) || kg <= 0) {
        toast.error(
          `Enter a valid positive actual weight for ${item.categoryName}.`
        );
        return;
      }
      itemsPayload.push({
        categoryId: item.categoryId,
        actualWeightKg: kg,
      });
    }

    setSavingCollection(true);
    try {
      const res = await apiFetch<{
        success: boolean;
        message: string;
        data: CollectionRequest;
      }>(`/api/requests/${request._id}/collect`, {
        method: "PATCH",
        body: {
          items: itemsPayload,
          collectedAt: collectedDate,
          collectionProofImage: proofImage,
          collectionNotes: collectionNotes.trim(),
        },
      });
      hydrateFromRequest(res.data);
      toast.success(res.message);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to record collection"
      );
    } finally {
      setSavingCollection(false);
    }
  };

  const handleConfirmFinalFee = async () => {
    if (!request) return;
    setConfirmingFee(true);
    try {
      const res = await apiFetch<{
        success: boolean;
        message: string;
        data: CollectionRequest;
      }>(`/api/requests/${request._id}/confirm-fee`, {
        method: "PATCH",
      });
      hydrateFromRequest(res.data);
      setConfirmFeeOpen(false);
      toast.success(res.message);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to confirm final fee"
      );
    } finally {
      setConfirmingFee(false);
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
        <h2 className="text-lg font-bold text-[#0F3D2E]">
          Assigned request not found
        </h2>
        <Button asChild variant="outline">
          <Link href="/operator/requests">Back to Assigned Requests</Link>
        </Button>
      </Card>
    );
  }

  const canSchedule = ["APPROVED", "SCHEDULED"].includes(request.requestStatus);
  const canCollect = ["SCHEDULED", "COLLECTED"].includes(request.requestStatus);
  const canConfirmFee = request.requestStatus === "COLLECTED";

  // Read-only live preview of backend formula
  const previewFee = request.items.reduce((sum, item) => {
    const kg = Number(actualWeights[item.categoryId] || 0);
    return sum + (Number.isNaN(kg) ? 0 : kg * item.unitPricePerKg);
  }, 0);

  return (
    <div className="max-w-5xl mx-auto space-y-4 sm:space-y-6 min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <Link
            href="/operator/requests"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-[#0B261E]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Assigned Requests
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-3xl font-bold text-[#0B261E]">
              {request.requestNumber}
            </h1>
            <RequestStatusBadge status={request.requestStatus} />
            <PaymentStatusBadge status={request.paymentStatus} />
          </div>
        </div>

        {request.requestStatus === "PAID" && (
          <Button asChild variant="emerald" size="sm" className="rounded-full self-start sm:self-auto">
            <Link href="/operator/recycling">
              <Recycle className="h-4 w-4" />
              Proceed to Sorting &amp; Recycling
            </Link>
          </Button>
        )}
      </div>

      <Card className="rounded-2xl border-[#E2EAE5]">
        <CardContent className="p-4 sm:p-5">
          <RequestTimeline
            status={request.requestStatus}
            rejectionReason={request.rejectionReason}
          />
        </CardContent>
      </Card>

      {/* Step 1: Request Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <User className="h-4.5 w-4.5 text-[#16A34A]" />
              Customer Information
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm space-y-1.5">
            <p className="font-bold text-[#0F3D2E]">{request.customerName}</p>
            <p className="text-muted-foreground">{request.customerEmail}</p>
            {request.customerPhone && (
              <p className="text-muted-foreground">{request.customerPhone}</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <MapPin className="h-4.5 w-4.5 text-[#16A34A]" />
              Pickup Location &amp; Notes
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm space-y-1.5">
            <p className="font-semibold text-[#0F3D2E]">
              {request.pickupAddress}
            </p>
            <p className="text-xs text-muted-foreground">
              {request.serviceAreaName}, {request.city} · Preferred:{" "}
              {formatDate(request.preferredDate)} ({request.preferredTimeSlot})
            </p>
            {request.instructions && (
              <p className="text-xs bg-amber-50 border border-amber-200/70 rounded-xl px-3 py-2 text-amber-900">
                <strong>Customer Instructions:</strong> {request.instructions}
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Step 2: Confirm Pickup Schedule */}
      {canSchedule && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <CalendarClock className="h-5 w-5 text-[#16A34A]" />
              Step 2: Confirm Pickup Schedule
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleConfirmSchedule}
              className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4 items-end"
            >
              <div className="space-y-1.5">
                <Label htmlFor="op-sched-date">Confirmed Pickup Date</Label>
                <Input
                  id="op-sched-date"
                  type="date"
                  value={confirmedDate}
                  onChange={(e) => setConfirmedDate(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="op-sched-slot">Pickup Time Slot</Label>
                <select
                  id="op-sched-slot"
                  value={confirmedSlot}
                  onChange={(e) => setConfirmedSlot(e.target.value)}
                  className="flex h-10 w-full rounded-xl border border-input bg-white px-3.5 text-sm"
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>

              <Button type="submit" variant="default" disabled={savingSchedule}>
                {savingSchedule ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                {request.requestStatus === "SCHEDULED"
                  ? "Update Schedule"
                  : "Confirm Schedule"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Record Waste Collection (Actual Weights) */}
      {canCollect && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Scale className="h-5 w-5 text-[#16A34A]" />
              Step 3: Record Actual Collected Weights
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleRecordCollection} className="space-y-5">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs uppercase tracking-wider text-muted-foreground border-b border-border">
                    <tr>
                      <th className="py-2.5 pr-3">Category</th>
                      <th className="py-2.5 px-3">Est. Weight</th>
                      <th className="py-2.5 px-3">Locked Unit Price</th>
                      <th className="py-2.5 px-3">Actual Weight (kg) *</th>
                      <th className="py-2.5 pl-3 text-right">Line Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {request.items.map((item) => {
                      const val = Number(actualWeights[item.categoryId] || 0);
                      return (
                        <tr key={item.categoryId}>
                          <td className="py-3 pr-3 font-semibold text-[#0F3D2E]">
                            {item.categoryName}
                          </td>
                          <td className="py-3 px-3 text-muted-foreground">
                            {formatWeight(item.estimatedWeightKg)}
                          </td>
                          <td className="py-3 px-3 font-medium">
                            {formatCurrency(item.unitPricePerKg)}/kg
                          </td>
                          <td className="py-3 px-3 w-40">
                            <Input
                              type="number"
                              step="0.1"
                              min="0.1"
                              value={actualWeights[item.categoryId] || ""}
                              onChange={(e) =>
                                setActualWeights((prev) => ({
                                  ...prev,
                                  [item.categoryId]: e.target.value,
                                }))
                              }
                            />
                          </td>
                          <td className="py-3 pl-3 text-right font-semibold">
                            {formatCurrency(
                              Number.isNaN(val) ? 0 : val * item.unitPricePerKg
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 pt-2">
                <div className="space-y-1.5">
                  <Label htmlFor="op-collected-date">Collection Date *</Label>
                  <Input
                    id="op-collected-date"
                    type="date"
                    value={collectedDate}
                    onChange={(e) => setCollectedDate(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="op-notes">Collection Notes (Optional)</Label>
                  <Textarea
                    id="op-notes"
                    value={collectionNotes}
                    onChange={(e) => setCollectionNotes(e.target.value)}
                    placeholder="Bag count, condition of sorted waste, scale reading notes..."
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Collection Proof Photo (Optional)</Label>
                  <ImageUpload
                    folder="proofs"
                    label="Upload Collection Proof"
                    value={proofImage}
                    onChange={setProofImage}
                  />
                </div>
              </div>

              <div className="rounded-2xl bg-secondary/45 border border-border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Auto-Calculated Final Fee (Read-Only Unit Prices)
                  </p>
                  <p className="text-2xl font-extrabold text-[#0F3D2E]">
                    {formatCurrency(previewFee)}
                  </p>
                </div>
                <Button
                  type="submit"
                  variant="default"
                  disabled={savingCollection}
                >
                  {savingCollection && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  {request.requestStatus === "COLLECTED"
                    ? "Update Actual Weights"
                    : "Save Collected Weights"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Step 4: Confirm Final Amount -> AWAITING_PAYMENT */}
      {canConfirmFee && (
        <Card className="border-emerald-300 bg-emerald-50/40">
          <CardContent className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-[#16A34A]">
                Step 4: Backend-Calculated Final Fee Ready
              </p>
              <h3 className="text-xl font-bold text-[#0F3D2E]">
                Final Collection Fee: {formatCurrency(request.finalFee)}
              </h3>
              <p className="text-xs text-muted-foreground">
                Formula: Sum of (Actual Collected Weight × Saved Price per KG).
                Confirm to notify the Customer for payment.
              </p>
            </div>
            <Button
              type="button"
              variant="emerald"
              size="lg"
              onClick={() => setConfirmFeeOpen(true)}
            >
              Confirm Final Amount
            </Button>
          </CardContent>
        </Card>
      )}

      <ConfirmDialog
        open={confirmFeeOpen}
        onOpenChange={setConfirmFeeOpen}
        variant="default"
        title="Confirm Final Collection Fee?"
        description={`This locks the verified final amount of ${formatCurrency(request.finalFee)} and transitions request ${request.requestNumber} to AWAITING_PAYMENT so the Customer can pay via Stripe.`}
        confirmLabel="Confirm & Notify Customer"
        loading={confirmingFee}
        onConfirm={handleConfirmFinalFee}
      />
    </div>
  );
}
