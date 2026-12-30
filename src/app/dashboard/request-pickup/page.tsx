"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  MapPin,
  Scale,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { fetchActiveAreas, fetchActiveCategories } from "@/lib/public-api";
import { cn, formatCurrency, formatDate } from "@/lib/utils";
import type {
  CollectionRequest,
  ServiceArea,
  SessionUser,
  WasteCategory,
} from "@/types";
import { ImageUpload } from "@/components/shared/ImageUpload";
import { Badge } from "@/components/ui/badge";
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

interface ItemDraft {
  categoryId: string;
  estimatedWeightKg: string;
  description: string;
  wasteImage: string;
}

const STEP_LABELS = [
  "Select Categories",
  "Estimated Weight",
  "Pickup Details",
  "Review & Submit",
];

export default function RequestPickupPage() {
  const [step, setStep] = useState(1);
  const [loadingData, setLoadingData] = useState(true);
  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [areas, setAreas] = useState<ServiceArea[]>([]);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [drafts, setDrafts] = useState<Record<string, ItemDraft>>({});

  const [pickupAddress, setPickupAddress] = useState("");
  const [serviceAreaId, setServiceAreaId] = useState("");
  const [preferredDate, setPreferredDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split("T")[0];
  });
  const [preferredTimeSlot, setPreferredTimeSlot] = useState(TIME_SLOTS[0]);
  const [instructions, setInstructions] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submittedRequest, setSubmittedRequest] =
    useState<CollectionRequest | null>(null);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      fetchActiveCategories(),
      fetchActiveAreas(),
      apiFetch<{ success: boolean; data: SessionUser }>("/api/profile"),
    ]).then(([catRes, areaRes, profRes]) => {
      if (!active) return;
      if (catRes.status === "fulfilled") setCategories(catRes.value);
      if (areaRes.status === "fulfilled") {
        setAreas(areaRes.value);
        if (areaRes.value.length > 0) setServiceAreaId(areaRes.value[0]._id);
      }
      if (profRes.status === "fulfilled" && profRes.value?.data?.address) {
        setPickupAddress(profRes.value.data.address);
      }
      setLoadingData(false);
    });

    return () => {
      active = false;
    };
  }, []);

  const toggleCategory = (catId: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(catId)) {
        return prev.filter((id) => id !== catId);
      }
      setDrafts((d) =>
        d[catId]
          ? d
          : {
              ...d,
              [catId]: {
                categoryId: catId,
                estimatedWeightKg: "5",
                description: "",
                wasteImage: "",
              },
            }
      );
      return [...prev, catId];
    });
  };

  const updateDraft = (catId: string, patch: Partial<ItemDraft>) => {
    setDrafts((prev) => ({
      ...prev,
      [catId]: {
        ...(prev[catId] || {
          categoryId: catId,
          estimatedWeightKg: "5",
          description: "",
          wasteImage: "",
        }),
        ...patch,
      },
    }));
  };

  const selectedCategories = useMemo(
    () => categories.filter((c) => selectedIds.includes(c._id)),
    [categories, selectedIds]
  );

  const selectedArea = useMemo(
    () => areas.find((a) => a._id === serviceAreaId) || null,
    [areas, serviceAreaId]
  );

  const estimatedTotalFee = useMemo(() => {
    return selectedCategories.reduce((sum, cat) => {
      const kg = Number(drafts[cat._id]?.estimatedWeightKg || 0);
      return sum + (Number.isNaN(kg) ? 0 : kg * cat.pricePerKg);
    }, 0);
  }, [selectedCategories, drafts]);

  const handleNextStep = () => {
    if (step === 1) {
      if (selectedIds.length === 0) {
        toast.error("Please select at least one waste category.");
        return;
      }
      setStep(2);
      return;
    }

    if (step === 2) {
      for (const cat of selectedCategories) {
        const kg = Number(drafts[cat._id]?.estimatedWeightKg);
        if (Number.isNaN(kg) || kg < 0.5) {
          toast.error(
            `Please enter an estimated weight of at least 0.5 kg for ${cat.name}.`
          );
          return;
        }
      }
      setStep(3);
      return;
    }

    if (step === 3) {
      if (pickupAddress.trim().length < 5) {
        toast.error("Please enter your full pickup address.");
        return;
      }
      if (!serviceAreaId) {
        toast.error("Please select an active service area.");
        return;
      }
      if (!preferredDate) {
        toast.error("Please choose a preferred pickup date.");
        return;
      }
      setStep(4);
    }
  };

  const handleSubmitRequest = async () => {
    setSubmitting(true);
    try {
      const payload = {
        items: selectedCategories.map((cat) => ({
          categoryId: cat._id,
          estimatedWeightKg: Number(drafts[cat._id]?.estimatedWeightKg || 1),
          description: drafts[cat._id]?.description?.trim() || "",
          wasteImage: drafts[cat._id]?.wasteImage || "",
        })),
        pickupAddress: pickupAddress.trim(),
        serviceAreaId,
        preferredDate,
        preferredTimeSlot,
        instructions: instructions.trim(),
      };

      const res = await apiFetch<{
        success: boolean;
        message: string;
        data: CollectionRequest;
      }>("/api/requests", {
        method: "POST",
        body: payload,
      });

      setSubmittedRequest(res.data);
      toast.success(res.message || "Collection request submitted!");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to submit collection request"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const todayISO = new Date().toISOString().split("T")[0];

  if (submittedRequest) {
    return (
      <div className="max-w-2xl mx-auto py-4 sm:py-6 min-w-0">
        <Card className="border-emerald-200 rounded-2xl sm:rounded-3xl">
          <CardContent className="p-5 sm:p-10 text-center space-y-5 sm:space-y-6">
            <div className="mx-auto flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-2xl bg-emerald-50 text-[#16A34A]">
              <CheckCircle2 className="h-8 w-8 sm:h-9 sm:w-9" />
            </div>
            <div className="space-y-2">
              <Badge variant="emerald">Request Submitted</Badge>
              <h1 className="text-xl sm:text-3xl font-bold text-[#0B261E]">
                Pickup Request Confirmed!
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto">
                Your request has been sent to our Admin dispatch team for
                approval and Operator assignment.
              </p>
            </div>

            <div className="rounded-2xl bg-secondary/45 border border-border p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 text-left">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">
                  Request Number
                </p>
                <p className="text-base font-bold text-[#0F3D2E] mt-0.5">
                  {submittedRequest.requestNumber}
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">
                  Estimated Fee
                </p>
                <p className="text-base font-bold text-[#16A34A] mt-0.5">
                  {formatCurrency(submittedRequest.estimatedFee)}
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">
                  Status
                </p>
                <p className="text-sm font-bold text-amber-700 mt-0.5">
                  REQUESTED · UNPAID
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <Button asChild variant="emerald">
                <Link href={`/dashboard/requests/${submittedRequest._id}`}>
                  View Request Details
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/dashboard/requests">My Collection Requests</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-4 sm:space-y-6 min-w-0">
      <div>
        <h1 className="text-xl sm:text-3xl font-bold text-[#0B261E]">
          Request Waste Collection
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1">
          Complete the steps below to schedule a doorstep waste pickup.
        </p>
      </div>

      {/* Stepper Indicator */}
      <div className="rounded-2xl border border-[#E2EAE5] bg-white p-3 sm:p-4">
        <ol className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
          {STEP_LABELS.map((label, idx) => {
            const num = idx + 1;
            const active = step === num;
            const done = step > num;
            return (
              <li
                key={label}
                className={cn(
                  "flex items-center gap-2 rounded-xl px-2.5 py-2 text-[11px] sm:text-xs font-semibold transition-colors min-w-0",
                  active
                    ? "bg-[#0B261E] text-white"
                    : done
                      ? "bg-emerald-50 text-[#0B261E]"
                      : "bg-muted/50 text-muted-foreground"
                )}
              >
                <span
                  className={cn(
                    "flex h-5 w-5 sm:h-6 sm:w-6 shrink-0 items-center justify-center rounded-full text-[11px] sm:text-xs font-bold",
                    active
                      ? "bg-[#15803D] text-white"
                      : done
                        ? "bg-[#15803D] text-white"
                        : "bg-white text-muted-foreground"
                  )}
                >
                  {done ? <Check className="h-3 w-3 sm:h-3.5 sm:w-3.5" /> : num}
                </span>
                <span className="truncate">{label}</span>
              </li>
            );
          })}
        </ol>
      </div>

      {loadingData ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-52 w-full rounded-2xl" />
          ))}
        </div>
      ) : (
        <>
          {/* STEP 1: Select Active Waste Categories */}
          {step === 1 && (
            <div className="space-y-4 sm:space-y-5">
              <div className="flex items-center justify-between">
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Select one or more waste categories for this pickup (
                  <strong className="text-[#0B261E]">
                    {selectedIds.length} selected
                  </strong>
                  ).
                </p>
              </div>

              {categories.length === 0 ? (
                <Card className="p-8 text-center text-sm text-muted-foreground">
                  No active waste categories are currently available.
                </Card>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
                  {categories.map((cat) => {
                    const checked = selectedIds.includes(cat._id);
                    return (
                      <button
                        key={cat._id}
                        type="button"
                        onClick={() => toggleCategory(cat._id)}
                        className={cn(
                          "group text-left rounded-2xl border bg-white overflow-hidden transition-all cursor-pointer flex flex-col",
                          checked
                            ? "border-[#16A34A] ring-2 ring-[#16A34A]/25 shadow-md"
                            : "border-border hover:border-[#16A34A]/50"
                        )}
                      >
                        <div className="relative h-36 w-full overflow-hidden bg-secondary">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={cat.image}
                            alt={cat.name}
                            className="h-full w-full object-cover"
                          />
                          <span
                            className={cn(
                              "absolute top-3 left-3 flex h-6 w-6 items-center justify-center rounded-full border-2 transition-colors",
                              checked
                                ? "border-[#16A34A] bg-[#16A34A] text-white"
                                : "border-white bg-black/35 text-transparent"
                            )}
                          >
                            <Check className="h-3.5 w-3.5" />
                          </span>
                          <span className="absolute top-3 right-3 rounded-full bg-[#0F3D2E]/90 px-2.5 py-0.5 text-xs font-bold text-white">
                            {formatCurrency(cat.pricePerKg)}/kg
                          </span>
                        </div>
                        <div className="p-4 space-y-1.5 flex-1">
                          <h3 className="font-bold text-sm text-[#0F3D2E]">
                            {cat.name}
                          </h3>
                          <p className="text-xs text-muted-foreground line-clamp-2">
                            {cat.description}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* STEP 2: Enter Estimated Quantities & Optional Photos */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-900">
                <strong>Note:</strong> Estimated weights are used for initial
                pricing and planning only. Your assigned Operator will record
                the verified actual collected weight during pickup.
              </div>

              {selectedCategories.map((cat) => {
                const draft = drafts[cat._id] || {
                  categoryId: cat._id,
                  estimatedWeightKg: "5",
                  description: "",
                  wasteImage: "",
                };
                const estLine =
                  Number(draft.estimatedWeightKg || 0) * cat.pricePerKg;

                return (
                  <Card key={cat._id} className="rounded-2xl border-[#E2EAE5]">
                    <CardContent className="p-4 sm:p-6 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border">
                        <div className="flex items-center gap-3 min-w-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={cat.image}
                            alt={cat.name}
                            className="h-10 w-10 sm:h-11 sm:w-11 shrink-0 rounded-xl object-cover border border-border"
                          />
                          <div className="min-w-0">
                            <h3 className="font-bold text-sm sm:text-base text-[#0B261E] truncate">
                              {cat.name}
                            </h3>
                            <p className="text-xs text-muted-foreground">
                              Rate: {formatCurrency(cat.pricePerKg)} / kg
                            </p>
                          </div>
                        </div>
                        <Badge variant="emerald">
                          Est. {formatCurrency(Number.isNaN(estLine) ? 0 : estLine)}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                        <div className="space-y-4">
                          <div className="space-y-1.5">
                            <Label htmlFor={`weight-${cat._id}`}>
                              Estimated Weight (kg) *
                            </Label>
                            <Input
                              id={`weight-${cat._id}`}
                              type="number"
                              step="0.5"
                              min="0.5"
                              value={draft.estimatedWeightKg}
                              onChange={(e) =>
                                updateDraft(cat._id, {
                                  estimatedWeightKg: e.target.value,
                                })
                              }
                            />
                          </div>

                          <div className="space-y-1.5">
                            <Label htmlFor={`desc-${cat._id}`}>
                              Item Description (Optional)
                            </Label>
                            <Textarea
                              id={`desc-${cat._id}`}
                              value={draft.description}
                              onChange={(e) =>
                                updateDraft(cat._id, {
                                  description: e.target.value,
                                })
                              }
                              placeholder="e.g. 2 bags of rinsed PET bottles and flat cardboard boxes"
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <Label>Waste Photo (Optional)</Label>
                          <ImageUpload
                            folder="waste"
                            label="Upload Waste Photo (Optional)"
                            value={draft.wasteImage}
                            onChange={(url) =>
                              updateDraft(cat._id, { wasteImage: url })
                            }
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}

          {/* STEP 3: Pickup Information */}
          {step === 3 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-[#16A34A]" />
                  Pickup Location &amp; Preferred Schedule
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-1.5">
                  <Label htmlFor="pickup-area">
                    Active Service Area / City *
                  </Label>
                  <select
                    id="pickup-area"
                    value={serviceAreaId}
                    onChange={(e) => setServiceAreaId(e.target.value)}
                    className="flex h-10 w-full rounded-xl border border-input bg-white px-3.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {areas.length === 0 && (
                      <option value="">No active service areas available</option>
                    )}
                    {areas.map((area) => (
                      <option key={area._id} value={area._id}>
                        {area.name} — {area.city}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="pickup-address">Street Pickup Address *</Label>
                  <Textarea
                    id="pickup-address"
                    value={pickupAddress}
                    onChange={(e) => setPickupAddress(e.target.value)}
                    placeholder="House / Building number, street name, apartment, landmarks..."
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="pickup-date">Preferred Pickup Date *</Label>
                    <Input
                      id="pickup-date"
                      type="date"
                      min={todayISO}
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="pickup-slot">Preferred Time Slot *</Label>
                    <select
                      id="pickup-slot"
                      value={preferredTimeSlot}
                      onChange={(e) => setPreferredTimeSlot(e.target.value)}
                      className="flex h-10 w-full rounded-xl border border-input bg-white px-3.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="pickup-notes">
                    Additional Instructions (Optional)
                  </Label>
                  <Textarea
                    id="pickup-notes"
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    placeholder="Gate code, call upon arrival, side driveway..."
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {/* STEP 4: Review & Submit */}
          {step === 4 && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
              <Card className="lg:col-span-8 min-w-0 rounded-2xl border-[#E2EAE5]">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ClipboardCheck className="h-5 w-5 text-[#16A34A]" />
                    Review Selected Waste Categories
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="text-xs uppercase tracking-wider text-muted-foreground border-b border-border">
                        <tr>
                          <th className="py-2.5 pr-3">Category</th>
                          <th className="py-2.5 px-3">Est. Weight</th>
                          <th className="py-2.5 px-3">Unit Price</th>
                          <th className="py-2.5 pl-3 text-right">Subtotal</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {selectedCategories.map((cat) => {
                          const kg = Number(
                            drafts[cat._id]?.estimatedWeightKg || 0
                          );
                          return (
                            <tr key={cat._id}>
                              <td className="py-3 pr-3 font-semibold text-[#0F3D2E]">
                                {cat.name}
                              </td>
                              <td className="py-3 px-3">{kg} kg</td>
                              <td className="py-3 px-3">
                                {formatCurrency(cat.pricePerKg)}/kg
                              </td>
                              <td className="py-3 pl-3 text-right font-semibold">
                                {formatCurrency(kg * cat.pricePerKg)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div className="rounded-2xl bg-secondary/45 border border-border p-4 space-y-2 text-sm">
                    <p className="flex items-start gap-2">
                      <MapPin className="h-4 w-4 text-[#16A34A] shrink-0 mt-0.5" />
                      <span>
                        <strong>Address:</strong> {pickupAddress} (
                        {selectedArea?.name}, {selectedArea?.city})
                      </span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-[#16A34A] shrink-0" />
                      <span>
                        <strong>Preferred Slot:</strong>{" "}
                        {formatDate(preferredDate)} · {preferredTimeSlot}
                      </span>
                    </p>
                    {instructions.trim() && (
                      <p className="text-xs text-muted-foreground pl-6">
                        Notes: {instructions.trim()}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card className="lg:col-span-4 bg-pine-mesh text-white border-white/10">
                <CardContent className="p-6 flex flex-col justify-between h-full space-y-6">
                  <div className="space-y-4">
                    <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-300">
                      <Scale className="h-4 w-4" />
                      Fee Summary
                    </div>
                    <div>
                      <p className="text-xs text-emerald-100/75">
                        Estimated Collection Fee
                      </p>
                      <p className="font-heading text-3xl font-extrabold mt-1">
                        {formatCurrency(estimatedTotalFee)}
                      </p>
                    </div>
                    <p className="text-xs text-emerald-100/80 leading-relaxed">
                      You will not be charged now. Payment is requested only
                      after your Operator collects and weighs the waste on-site.
                    </p>
                  </div>

                  <Button
                    type="button"
                    variant="emerald"
                    size="lg"
                    className="w-full"
                    disabled={submitting}
                    onClick={handleSubmitRequest}
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Submitting Request...
                      </>
                    ) : (
                      <>
                        Submit Pickup Request
                        <Check className="h-4 w-4" />
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Navigation Footer */}
          <div className="flex items-center justify-between pt-2">
            <Button
              type="button"
              variant="outline"
              disabled={step === 1 || submitting}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
            >
              <ArrowLeft className="h-4 w-4" />
              Previous
            </Button>

            {step < 4 && (
              <Button
                type="button"
                variant="default"
                onClick={handleNextStep}
                disabled={loadingData}
              >
                Continue
                <ArrowRight className="h-4 w-4" />
              </Button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
